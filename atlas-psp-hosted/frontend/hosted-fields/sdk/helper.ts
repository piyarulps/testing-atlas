import * as Logger from 'sdk/logger';
import * as Utilities from 'common/utilities';
import { ConfigurationMessage } from 'common/messages/configuration';
import { EventMessage } from 'common/messages/event';
import { HostedFieldElement } from 'sdk/hosted-field-element';
import { HostedFieldElementArray } from 'sdk/hosted-field-elements';
import { HostedFieldsOptionsWrapper } from 'sdk/options/setup-options-wrapper';
import { instanceContext } from 'common/instance-context';
import { instances } from 'sdk/instances';
import { InstanceState } from 'sdk/instance-state';
import { StorageManager } from 'sdk/card-validation-patterns-storage-manager';
import { TokenizationResultMessage } from 'common/messages/tokenization-result';
import { TokenizeOptions } from 'sdk/options/tokenize-options';
import { VERSION } from 'common/meta-info';
import {
  BasicValidation,
  CardValidationPatterns,
  FieldError,
  HostedError,
  HostedErrorEntity,
  LogMessage,
  LogMessageEntity,
  LogType,
} from 'hosted-utils';
import { Details, TokenizationHelper } from 'sdk/tokenization/tokenization-helper';
import { FieldType, FieldTypeUtils } from 'common/field-type';
import { InteractionEvent, InternalEvent } from 'common/event-type';
import { ManagedCommunication, MessageCallback } from 'common/managed-communication';
import { MessageParticipant, MessageParticipantUtils } from 'common/message-participant';

type SenderSubscriber = { field: FieldType; callback: MessageCallback }[];

export class HostedFieldsHelper {
  private callbacks: { [event: number]: SenderSubscriber } = {};

  hostedFieldsElements = new HostedFieldElementArray();

  instanceState = new InstanceState();

  errorTimeoutPassed = false;

  isTokenizeLocked = false;

  constructor(public id: string) {
    instances.push(this);
  }

  subscribe(event: InternalEvent | InteractionEvent, fn: MessageCallback, fieldType: FieldType): void {
    if (!this.callbacks[event]) {
      this.callbacks[event] = [];
    }
    this.callbacks[event].push({ field: fieldType, callback: fn });
  }

  createIframes(optionsWrapper: HostedFieldsOptionsWrapper, callback: (error?: HostedErrorEntity) => any): void {
    const fieldTypeToSelector = optionsWrapper.resolveSelectors();
    ManagedCommunication.add(this.id, MessageParticipant.SDK, window);

    for (const fieldType of FieldTypeUtils.all) {
      const selector = fieldTypeToSelector[fieldType];
      const iframeContainer = document.querySelector(selector);

      if (iframeContainer) {
        const accessibilityLabel = optionsWrapper.getIframeAccessibilityLabelForFieldType(fieldType);
        Logger.trace(
          `HostedFieldsHelper: Creating iframe with url: ${optionsWrapper.assetsUrl()}`
            + ` and accessibilityLabel: ${accessibilityLabel}...`,
          this.id,
        );
        const iframeTitle = optionsWrapper.getIframeTitleForFieldType(fieldType);
        const iframe = this.createIframeInContainer(iframeContainer, optionsWrapper.assetsUrl(), iframeTitle);
        ManagedCommunication.add(this.id, MessageParticipantUtils.fromFieldType(fieldType), iframe.contentWindow);
        const hostedField = new HostedFieldElement(fieldType, iframe);
        this.hostedFieldsElements.push(hostedField);
        this.listenForFrameReady(hostedField, optionsWrapper, callback);
        this.instanceState.addField(fieldType);
        this.subscribeForTokenizeUnlock(fieldType);
      }
    }

    Utilities.setTimeout(() => {
      if (!this.hostedFieldsElements.areAllReady()) {
        this.errorTimeoutPassed = true;
        Logger.log(LogMessage.createHostedFieldsInitializeTimeoutPassedError(), this.id);
        const message: LogMessageEntity = new LogMessageEntity(LogType.CONVERSION, Logger.getStacktrace(this.id));
        Logger.log(message, this.id);
        callback(HostedError.createFailedToInitializeIframesError());
        this.removeIframesFromContainers();
      }
    }, optionsWrapper.getInitializationTimeout());
  }

  tokenize(
    options: TokenizeOptions,
    invocationId: string,
    callback: (errorResponse: HostedErrorEntity, message: TokenizationResultMessage) => void,
  ): void {
    const invalidFields = this.getInvalidFields();
    if (invalidFields.length !== 0) {
      callback(HostedError.createTokenizeInvalidFieldsError(invalidFields), null);
    } else {
      const details: Details = {
        options,
        instanceId: this.id,
        invocationId,
      };

      TokenizationHelper.tokenize(details, (message: TokenizationResultMessage) => {
        if (message.errorResponse) {
          this.updateInstanceAndNotifyCallbacksOnInvalidFields(message.errorResponse);
        }
        callback(message.errorResponse, message);
      });
    }
  }

  parseAndValidateSelectors(selectors: string): FieldType[] {
    if (!BasicValidation.isString(selectors)) {
      throw HostedError.createSelectorsShouldBeStringError(this.id);
    }
    selectors = selectors.trim().replace(/\s\s+/g, ' ');
    const selectorsList = selectors.split(' ');
    if (selectors.length === 0 || selectorsList.length === 0) {
      throw HostedError.createNoFieldsSpecifiedError(this.id);
    }
    const fieldsTypes = new Array<FieldType>();
    for (const selector of selectorsList) {
      const fieldType = FieldTypeUtils.fromString(selector);
      if (!fieldType) {
        throw HostedError.createFieldNotSupportedError(selector, this.id);
      }
      if (!this.hostedFieldsElements.findByType(fieldType)) {
        throw HostedError.createFieldNotSupportedForInstanceError(selector, this.id);
      }
      if (fieldsTypes.indexOf(fieldType) === -1) {
        fieldsTypes.push(fieldType);
      }
    }
    return fieldsTypes;
  }

  getContainer(fieldType: FieldType): HTMLElement {
    return this.hostedFieldsElements.findByType(fieldType).element.parentElement;
  }

  removeIframesFromContainers(): void {
    this.hostedFieldsElements.forEach((hostedFieldElement) => {
      const iframe = hostedFieldElement.element;
      iframe.parentElement.removeChild(iframe);
    });
  }

  populateInstanceContext(
    apiKey: string,
    optionsWrapper: HostedFieldsOptionsWrapper,
    helper: HostedFieldsHelper,
  ): void {
    instanceContext.createNewContext(
      this.id,
      apiKey,
      optionsWrapper.environmentUrl(),
      optionsWrapper.assetsUrl(),
      helper.instanceState.isExpiryDateConfiguration(),
    );
  }

  /**
   * Listens for events from iframes notifying they are ready and replies them with configuration
   * @param hostedField field element for which FrameReady event is expected
   * @param optionsWrapper full set of options for the instance
   * @param callback Callback function for when all fields have loaded successfully
   */
  private listenForFrameReady(
    hostedField: HostedFieldElement,
    optionsWrapper: HostedFieldsOptionsWrapper,
    callback: () => any,
  ): void {
    const fieldType = hostedField.type;
    const participant = MessageParticipantUtils.fromFieldType(fieldType);
    Logger.trace(
      `HostedFieldsHelper: Waiting for iframe id: ${this.id} with MessageParticipant: ${MessageParticipant[participant]} to be ready...`,
      this.id,
    );
    ManagedCommunication.on(
      InternalEvent.FrameReady,
      this.id,
      participant,
      (message: any, frameReadyReply: MessageCallback) => {
        if (!this.errorTimeoutPassed) {
          Logger.trace(`HostedFieldsHelper: Register listeners for fieldType: ${FieldType[fieldType]} ...`, this.id);
          this.registerListeners(fieldType);
          Logger.trace(
            `HostedFieldsHelper: Preparing configuration message for fieldType: ${FieldType[fieldType]} ...`,
            this.id,
          );
          const configurationMessage = this.prepareConfigurationMessage(fieldType, optionsWrapper);
          frameReadyReply(configurationMessage, () => {
            Logger.trace(
              `HostedFieldsHelper: Iframe is ready for fieldType: ${FieldType[configurationMessage.fieldType]} ...`,
              this.id,
            );
            if (!this.errorTimeoutPassed) {
              hostedField.isReady = true;
              Logger.trace(
                `HostedFieldsHelper: Check if other fields except fieldType: ${
                  FieldType[configurationMessage.fieldType]
                } are ready...`,
                this.id,
              );
              if (this.hostedFieldsElements.areAllReady()) {
                Logger.trace('HostedFieldsHelper: Sending all iframes ready event...', this.id);
                this.sendAllFramesReadyEvent();
                this.sendCardValidationPatterns(this.id);
                callback();
              }
            }
          });
        }
      },
    );
  }

  private prepareConfigurationMessage(fieldType: FieldType, wrapper: HostedFieldsOptionsWrapper): ConfigurationMessage {
    const placeholder = (wrapper.fields && wrapper.fields[fieldType] && wrapper.fields[fieldType].placeholder) || '';
    const { style } = wrapper.options;
    return new ConfigurationMessage(
      this.id,
      fieldType,
      placeholder,
      wrapper.getIframeAccessibilityLabelForFieldType(fieldType),
      wrapper.getIframeAccessibilityErrorForFieldType(fieldType),
      wrapper.getCardNumberSeparator(),
      style,
      instanceContext.forInstanceId(this.id),
      wrapper.getOptionalCvv(),
      wrapper.getMaskCvv(),
    );
  }

  private sendAllFramesReadyEvent(): void {
    const msg = this.instanceState.isExpiryDateConfiguration() ? 'ExpiryDateConfiguration' : 'ExpiryMonthConfiguration';
    this.hostedFieldsElements.forEach((element: HostedFieldElement) => {
      Logger.trace(`HostedFieldsHelper: Send allFramesReady event for fieldType: ${FieldType[element.type]}`, this.id);
      const participant = MessageParticipantUtils.fromFieldType(element.type);
      ManagedCommunication.send(InternalEvent.AllFramesReady, this.id, participant, msg);
    });
  }

  private registerListeners(fieldType: FieldType): void {
    const source = MessageParticipantUtils.fromFieldType(fieldType);
    const eventTypes = [
      InteractionEvent.Focus,
      InteractionEvent.Blur,
      InteractionEvent.FieldValueChange,
      InteractionEvent.Valid,
      InteractionEvent.Invalid,
      InteractionEvent.InvalidCharacter,
      InteractionEvent.CardBrandRecognition,
      InteractionEvent.Submit,
    ];
    for (const eventType of eventTypes) {
      ManagedCommunication.subscribe(eventType, this.id, source, (message: EventMessage) => {
        this.populateFieldState(message, fieldType);
        this.invokeSubscribers(message, fieldType);
      });
    }
  }

  private populateFieldState(message: EventMessage, fieldType: FieldType): void {
    const fieldState = this.instanceState.forField(fieldType);
    if (fieldState.cardBrand !== message.cardBrand) {
      ManagedCommunication.send(InteractionEvent.CardBrandRecognition, this.id, MessageParticipant.Cvv, message);
    }
    fieldState.cardBrand = message.cardBrand;
    fieldState.isEmpty = message.isEmpty;
    if (message.type === InteractionEvent.Valid) {
      fieldState.isValid = true;
    }
    if (message.type === InteractionEvent.Invalid) {
      fieldState.isValid = false;
    }
  }

  private invokeSubscribers(message: EventMessage, fieldType: FieldType): void {
    const eventSubscribers = this.callbacks[message.type];
    if (eventSubscribers) {
      for (const subscriber of eventSubscribers) {
        if (fieldType === subscriber.field) {
          subscriber.callback.call(null, message);
        }
      }
    }
  }

  private sendCardValidationPatterns(instanceId: string): void {
    StorageManager.instance(instanceId).obtain((patterns: CardValidationPatterns) => {
      ManagedCommunication.send(InternalEvent.CardPatternsLoaded, instanceId, MessageParticipant.CardNumber, patterns);
      ManagedCommunication.send(InternalEvent.CardPatternsLoaded, instanceId, MessageParticipant.Cvv, patterns);
    });
  }

  /**
   * Creates iframe in the first container found by document.querySelector for given
   * container selector. If no container is found then no iframe will be created
   */
  private createIframeInContainer(container: Element, assetsUrl: string, iframeTitle: string): HTMLIFrameElement {
    const iframeElement: HTMLIFrameElement = document.createElement('iframe');
    iframeElement.src = `${assetsUrl}js/${VERSION}/internal/index.html`;

    iframeElement.title = iframeTitle || 'secured';
    iframeElement.setAttribute('allowTransparency', 'true');

    iframeElement.style.width = '100%';
    iframeElement.style.height = '100%';
    iframeElement.style.borderWidth = '0px';
    // IE 8
    iframeElement.setAttribute('frameBorder', '0');
    iframeElement.setAttribute('scrolling', 'no');

    container.appendChild(iframeElement);
    return iframeElement;
  }

  private getInvalidFields(): Array<FieldError> {
    const invalidFields = new Array<FieldError>();
    this.hostedFieldsElements.forEach((element) => {
      if (!this.instanceState.forField(element.type).isValid) {
        invalidFields.push({ field: FieldTypeUtils.humanize(element.type), message: 'invalid value' });
      }
    });
    return invalidFields;
  }

  private updateInstanceAndNotifyCallbacksOnInvalidFields(errorResponse: HostedErrorEntity): void {
    if (errorResponse.code === '9003') {
      const fields = this.parseFieldsFromErrorMessage(errorResponse.detailedMessage);
      for (const field of fields) {
        const cardBrand = field === FieldType.CardNumber ? this.instanceState.getCardBrand() : undefined;
        this.instanceState.forField(field).isValid = false;
        const event: EventMessage = {
          type: InteractionEvent.Invalid,
          cardBrand,
          isEmpty: this.instanceState.forField(field).isEmpty,
        };
        this.invokeSubscribers(event, field);
        ManagedCommunication.send(
          InternalEvent.UpdateInvalidFieldState,
          this.id,
          MessageParticipantUtils.fromFieldType(field),
          null,
        );
      }
    }
  }

  private parseFieldsFromErrorMessage(message: string): FieldType[] {
    const fieldsStrings = message.replace(/Invalid fields: | |\./g, '').split(',');
    const fieldsTypes = new Array<FieldType>();
    for (const fieldString of fieldsStrings) {
      const fieldType = FieldTypeUtils.fromString(fieldString);
      fieldsTypes.push(fieldType);
    }
    return fieldsTypes;
  }

  private subscribeForTokenizeUnlock(fieldType: FieldType): void {
    const participant = MessageParticipantUtils.fromFieldType(fieldType);
    ManagedCommunication.subscribe(InternalEvent.UnlockTokenizeFunction, this.id, participant, () => {
      this.isTokenizeLocked = false;
    });
  }
}

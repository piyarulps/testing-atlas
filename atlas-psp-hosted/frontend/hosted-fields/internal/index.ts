import * as CssSanitizer from 'internal/css-sanitizer';
import { accessibilityHelper } from 'internal/accessibility-helper';
import { autofillHandler } from 'internal/autofill-handler';
import { collectFrameReferences } from 'internal/frame-reference-collector';
import { ConfigurationMessage } from 'common/messages/configuration';
import { constructLogDetails } from 'common/utilities';
import { DeviceFingerprinting } from 'internal/threat-metrix/device-fingerprinting-setup';
import { eventHelper } from 'internal/event-helper';
import { fieldInfo } from 'internal/field-info';
import { instanceContext } from 'common/instance-context';
import { InternalEvent } from 'common/event-type';
import { PaymentInstrumentTokenization } from 'internal/tokenization/payment-instrument-tokenization';
import { SDKCommunication } from 'internal/sdk-communication';
import { ThreeDSAuthentication } from 'internal/tokenization/threeds-authentication';
import { ThreeDSv2Helper } from 'internal/tokenization/threeds-v2-helper';
import {
  CardValidation,
  CardValidationPatterns,
  catchUnexpectedError,
  InputField,
  Logger,
  LogMessage,
  LogMessageEntity,
  MessageCallback,
  Style,
  StyleHelper,
  UnhandledError,
} from 'hosted-utils';
import { FieldType, FieldTypeUtils } from 'common/field-type';

class HostedFieldsInternal {
  applyConfiguration(configuration: ConfigurationMessage): void {
    trace('Populating field info', configuration.fieldType, configuration.instanceId);
    this.populateFieldInfo(configuration);
    trace('Applying styles');
    this.applyStyle(configuration.style);
    trace('Setting placeholder and accessibility label');
    this.setPlaceholder(configuration.placeholder);
    this.initAccessibilityHelper(configuration);
    trace('Populating instance context');
    this.populateInstanceContext(configuration);
    trace('Initializing event helper');
    this.initEventHelper(configuration.fieldType, configuration.separator, configuration.optionalCvv);
    this.setMaskCvv(configuration.fieldType, configuration.maskCvv);
    trace('Device fingerpringing');
    DeviceFingerprinting.setup();
  }

  private populateFieldInfo(configuration: ConfigurationMessage): void {
    fieldInfo.instanceId = configuration.instanceId;
    fieldInfo.type = configuration.fieldType;
    (document as any).fieldInfo = fieldInfo;
    this.addIdToInputField(fieldInfo.type);
  }

  private setPlaceholder(placeholder: string): void {
    InputField.getFirstInputElement().placeholder = placeholder;
  }

  private applyStyle(style: Style): void {
    CssSanitizer.sanitize(style);
    StyleHelper.applyStyle(style);
  }

  private populateInstanceContext(configuration: ConfigurationMessage): void {
    instanceContext.createNewContext(
      configuration.instanceId,
      configuration.instanceConfiguration.apiKey,
      configuration.instanceConfiguration.environmentUrl,
      configuration.instanceConfiguration.assetUrl,
      configuration.instanceConfiguration.hasExpiryDate,
    );
  }

  private initEventHelper(fieldType: FieldType, separator: string, optionalCvv: boolean): void {
    eventHelper.init(fieldType, separator, optionalCvv);
  }

  private initAccessibilityHelper(config: ConfigurationMessage): void {
    accessibilityHelper.init(config.accessibilityLabel, config.accessibilityErrorMessage);
    if (config.accessibilityErrorMessage) {
      trace('Setting accessibility error message');
    }
  }

  private addIdToInputField(fieldType: FieldType): void {
    const fieldTypeId = FieldTypeUtils.fromTypeToString(fieldType);
    InputField.getFirstInputElement().setAttribute('id', fieldTypeId);
  }

  private setMaskCvv(fieldType: FieldType, maskCvv: boolean): void {
    if (fieldType === FieldType.Cvv && maskCvv) {
      InputField.getFirstInputElement().setAttribute('type', 'password');
    }
  }
}

const internal = new HostedFieldsInternal();

window.onload = (): void => {
  trace('Subscribing for events');
  catchUnexpectedError(
    'index',
    (error: UnhandledError) => {
      SDKCommunication.send(InternalEvent.UnlockTokenizeFunction);
      Logger.log(LogMessage.createUnhandledJsError(error), constructLogDetails(fieldInfo.instanceId));
    },
    window,
  );
  SDKCommunication.on(InternalEvent.AllFramesReady, (message) => {
    collectFrameReferences(message, (window.parent as any).frames);
    autofillHandler.enableAutofill();
  });
  SDKCommunication.subscribe(InternalEvent.UpdateInvalidFieldState, () => {
    eventHelper.updateInvalidState();
  });
  SDKCommunication.subscribe(InternalEvent.TokenizationRequest, PaymentInstrumentTokenization.tokenize);
  SDKCommunication.subscribe(InternalEvent.ThreeDSAuthenticationRequest, ThreeDSAuthentication.authenticate);
  SDKCommunication.subscribe(InternalEvent.TokenizationRequestThreeDsV2, ThreeDSv2Helper.tokenize);
  SDKCommunication.subscribe(InternalEvent.ThreeDSv2AuthenticationRequest, ThreeDSv2Helper.authenticate);
  SDKCommunication.send(
    InternalEvent.FrameReady,
    undefined,
    (message: ConfigurationMessage, configurationReply: MessageCallback) => {
      trace('Applying configuration', message.fieldType, message.instanceId);
      internal.applyConfiguration(message);
      if (message.fieldType === FieldType.CardNumber || message.fieldType === FieldType.Cvv) {
        SDKCommunication.on(InternalEvent.CardPatternsLoaded, (cardValidationPatters: CardValidationPatterns) => {
          CardValidation.setPatterns(cardValidationPatters);
        });
      }

      configurationReply(undefined);
      SDKCommunication.subscribe(InternalEvent.Log, (logMessage: LogMessageEntity) => {
        Logger.log(logMessage, constructLogDetails(fieldInfo.instanceId));
      });
    },
  );
};

function trace(message: string, fieldType?: FieldType, instanceId?: string): void {
  const type: FieldType = fieldInfo.type || fieldType;
  SDKCommunication.send(InternalEvent.LoadingLog, {
    message: `HostedFieldsInternal: ${message} for fieldType: ${FieldType[type]}.`,
    instanceId: fieldInfo.instanceId || instanceId,
  });
}

export { internal };

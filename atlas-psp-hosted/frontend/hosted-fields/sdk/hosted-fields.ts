import * as Logger from 'sdk/logger';
import { FieldsCollection } from 'sdk/fields';
import { HostedFieldsHelper } from 'sdk/helper';
import { HostedFieldsOptionsWrapper } from 'sdk/options/setup-options-wrapper';
import { InteractionEvent } from 'common/event-type';
import { SetupCallbackFn } from 'sdk/options/setup-options';
import { ThreeDSv2Helper } from 'sdk/tokenization/three-d-secure-v2';
import { TokenizationResultMessage } from 'common/messages/tokenization-result';
import { validateTokenizeOptions } from 'sdk/options/tokenize-options-validation';
import {
  BasicValidation,
  generateGUID,
  HostedError,
  HostedErrorEntity,
  iosHelper,
  loadJsFile,
  LogMessage,
} from 'hosted-utils';
import { Details, ThreeDSHelper } from './tokenization/three-d-secure';
import { EventCallback, EventSubscriber, EventSubscriberConfigurator } from './event/event-listener-configuration';
import { Field, FieldImpl } from './field';
import { FieldType, FieldTypeUtils } from '../common/field-type';
import {
  TokenizationCallback, TokenizationResult, TokenizeOptions, VaultOptions,
} from './options/tokenize-options';

const SUPPORTED_EVENTS = [InteractionEvent.CardBrandRecognition, InteractionEvent.Submit];

declare let paysafe: any;

export class HostedFields implements EventSubscriber {
  on: (events: string, callback: EventCallback) => HostedFields;

  fields: (selectors: string) => Field;

  areAllFieldsValid: () => boolean;

  getCardBrand: () => string;

  tokenize: (options: TokenizeOptions, callback: TokenizationCallback) => void;
}

export function createHostedFieldsInstance(
  apiKey: string,
  hostedFieldsInstanceId: string,
  optionsWrapper: HostedFieldsOptionsWrapper,
  setupCallbackFn: SetupCallbackFn,
): HostedFields {
  const hostedFieldsInstance = new HostedFields();
  const helper = new HostedFieldsHelper(hostedFieldsInstanceId);

  helper.createIframes(optionsWrapper, (error: HostedErrorEntity) => {
    if (error) {
      setupCallbackFn(null, error);
    } else {
      if (iosHelper.isDeviceIos()) {
        iosHelper.registerForTouchStartEvent();
      }
      setupCallbackFn(hostedFieldsInstance, null);
    }
  });

  helper.populateInstanceContext(apiKey, optionsWrapper, helper);
  load3DSv2Sdk(optionsWrapper.environmentUrl());
  return prepareHostedFieldsInstance(hostedFieldsInstance, helper);
}

function prepareHostedFieldsInstance(hostedFieldsInstance: HostedFields, helper: HostedFieldsHelper): HostedFields {
  hostedFieldsInstance.fields = (selectors: string): Field => {
    const fieldTypes = helper.parseAndValidateSelectors(selectors);
    return fieldTypes.length === 1
      ? new FieldImpl(fieldTypes[0], helper, hostedFieldsInstance)
      : new FieldsCollection(fieldTypes, helper, hostedFieldsInstance);
  };

  const supportedFieldTypes = new Array<FieldType>();
  helper.hostedFieldsElements.forEach((element) => {
    supportedFieldTypes.push(element.type);
    const typeName = FieldTypeUtils.toPropertyName(element.type);
    (hostedFieldsInstance.fields as any)[typeName] = new FieldImpl(element.type, helper, hostedFieldsInstance);
  });

  hostedFieldsInstance.areAllFieldsValid = (): boolean =>
    helper.instanceState.areAllFieldsValid();
  hostedFieldsInstance.getCardBrand = (): string =>
    helper.instanceState.getCardBrand();

  hostedFieldsInstance.tokenize = (options: TokenizeOptions, callback: TokenizationCallback): void => {
    if (callback === undefined) {
      callback = options as any;
      options = {};
    }
    if (!BasicValidation.isFunction(callback)) {
      throw HostedError.createInvalidCallbackError(helper.id);
    }
    if (helper.isTokenizeLocked) {
      Logger.log(LogMessage.createMultipleTokenizeFunctionInvokationMessage(), helper.id);
      return;
    }
    helper.isTokenizeLocked = true;
    const tokenizationCallbackWrapper: TokenizationCallback = (
      instance: HostedFields,
      errorResponse: HostedErrorEntity,
      result: TokenizationResult,
    ) => {
      helper.isTokenizeLocked = false;
      if (errorResponse) {
        errorResponse.correlationId = helper.id;
      }
      callback(instance, errorResponse, result);
    };
    if (areOptionsInvalid(hostedFieldsInstance, tokenizationCallbackWrapper, helper.id, options)) {
      return;
    }

    const invocationId = generateGUID();
    helper.tokenize(options, invocationId, (errorResponse, message) => {
      if (errorResponse) {
        tokenizationCallbackWrapper(hostedFieldsInstance, errorResponse, null);
      } else if (message.threeDS) {
        if (options.threeDS.useThreeDSecureVersion2) {
          ThreeDSv2Helper.handleThreeDSv2(helper.id, invocationId, message.threeDS.cardBin, options)
            .then((token: string) => {
              tokenizationCallbackWrapper(hostedFieldsInstance, null, { token });
            })
            .catch((error: HostedErrorEntity) => {
              tokenizationCallbackWrapper(hostedFieldsInstance, error, null);
            });
        } else {
          handleThreeDS(
            hostedFieldsInstance,
            helper.id,
            tokenizationCallbackWrapper,
            message,
            options.threeDS.accountId,
            invocationId,
            options.vault,
          );
        }
      } else {
        Logger.log(LogMessage.createReceivedTokenMessage(), helper.id);
        tokenizationCallbackWrapper(hostedFieldsInstance, null, { token: message.token });
      }
    });
  };
  EventSubscriberConfigurator.apply(
    hostedFieldsInstance,
    supportedFieldTypes,
    SUPPORTED_EVENTS,
    hostedFieldsInstance,
    helper,
  );

  return hostedFieldsInstance;
}

function areOptionsInvalid(
  hostedFieldsInstance: HostedFields,
  callback: TokenizationCallback,
  hostedFieldsInstanceId: string,
  options: TokenizeOptions,
): boolean {
  try {
    validateTokenizeOptions(options);
  } catch (error) {
    if (error instanceof HostedErrorEntity) {
      callback(hostedFieldsInstance, error, undefined);
    } else {
      Logger.log(LogMessage.createUnhandledErrorMessage(error), hostedFieldsInstanceId);
      callback(hostedFieldsInstance, HostedError.createUnhandledErrorError(), undefined);
    }
    return true;
  }
  return false;
}

function handleThreeDS(
  hostedFieldsInstance: HostedFields,
  hostedFieldsInstanceId: string,
  callback: TokenizationCallback,
  message: TokenizationResultMessage,
  accountId: number,
  invocationId: string,
  vaultOptions: VaultOptions,
): void {
  const details: Details = {
    acsUrl: message.threeDS.acsURL,
    accountId,
    instanceId: hostedFieldsInstanceId,
    enrollmentId: message.threeDS.id,
    paReq: message.threeDS.paReq,
    invocationId,
    vault: vaultOptions,
  };
  ThreeDSHelper.redirectToBankUrl(details, (result) => {
    if (result.token) {
      Logger.log(LogMessage.createReceivedTokenMessage(), hostedFieldsInstanceId);
    }
    callback(hostedFieldsInstance, result.error, { token: result.token });
  });
}

function load3DSv2Sdk(environmentUrl: string): void {
  loadJsFile(`${environmentUrl}threedsecure/js/latest/paysafe.threedsecure.min.js`, () =>
    paysafe.threedsecure).catch(
    () => {
      Logger.log(LogMessage.createThreeDSecureSdkLoadingFailed(), undefined, environmentUrl);
    },
  );
}

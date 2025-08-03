import * as Logger from 'sdk/logger';
import { HostedFieldsOptionsWrapper } from 'sdk/options/setup-options-wrapper';
import { instances } from 'sdk/instances';
import { VERSION } from 'common/meta-info';
import {
  BasicValidation,
  catchUnexpectedError,
  generateGUID,
  HostedError,
  HostedErrorEntity,
  LogMessage,
  UnhandledError,
} from 'hosted-utils';
import { createHostedFieldsInstance, HostedFields } from './hosted-fields';
import { HostedFieldsOptions, SetupCallbackFn } from './options/setup-options';

function setup(apiKey: string, options: HostedFieldsOptions, callback: SetupCallbackFn): void {
  const hostedFieldsInstanceId = generateGUID();

  if (arguments.length < 2 || arguments.length > 3) {
    throw HostedError.createInvalidNumberOfArgumentsError(hostedFieldsInstanceId);
  }

  let setupCallbackFn: any = callback;

  if (arguments.length === 2) {
    setupCallbackFn = options;
    options = {};
  }

  const optionsWrapper = new HostedFieldsOptionsWrapper(options);
  if (!BasicValidation.isFunction(setupCallbackFn)) {
    throw HostedError.createInvalidCallbackError(hostedFieldsInstanceId);
  }

  addUnexpectedErrorHandling(hostedFieldsInstanceId, optionsWrapper);

  const setupCallbackWrapper: SetupCallbackFn = (hostedFieldsInstance: HostedFields, error: HostedErrorEntity) => {
    if (error) {
      error.correlationId = hostedFieldsInstanceId;
    }
    setupCallbackFn(hostedFieldsInstance, error);
  };

  if (!BasicValidation.isApiKey(apiKey)) {
    setupCallbackWrapper(null, HostedError.createInvalidApiKeyError());
    return;
  }

  try {
    optionsWrapper.validate();
    Logger.log(
      LogMessage.createSetupFunctionInvokationMessage(hostedFieldsInstanceId, VERSION),
      hostedFieldsInstanceId,
      optionsWrapper.environmentUrl(),
    );
    createHostedFieldsInstance(apiKey, hostedFieldsInstanceId, optionsWrapper, setupCallbackWrapper);
  } catch (error) {
    if (error instanceof HostedErrorEntity) {
      setupCallbackWrapper(null, error);
    } else {
      Logger.log(
        LogMessage.createUnhandledErrorMessage(error),
        hostedFieldsInstanceId,
        optionsWrapper.environmentUrl(),
      );
      setupCallbackWrapper(null, HostedError.createUnhandledErrorError());
    }
  }
}

function addUnexpectedErrorHandling(instanceId: string, options: HostedFieldsOptionsWrapper): void {
  try {
    const environmentUrl = options.environmentUrl();
    catchUnexpectedError('paysafe.min.js', (error: UnhandledError) => {
      const instance = instances.findById(instanceId);
      if (instance) {
        instance.isTokenizeLocked = false;
      }
      const logMessageEntity = LogMessage.createUnhandledJsError(error);
      logMessageEntity.message.correlationId = instanceId;
      Logger.log(logMessageEntity, undefined, environmentUrl);
    });
  } catch (e) {
    console.error('Could not create error logging.');
  }
}

export { setup };

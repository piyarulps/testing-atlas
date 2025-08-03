import { CallbackWrapper } from 'internal/src/app/shared/models/callback-wrapper';
import { constructLogDetails } from 'common/utilities';
import { handleLifecycle } from 'sdk/checkout-instance';
import { IFrameElement } from 'sdk/iframe-element';
import { VERSION } from 'sdk/meta-info';
import {
  BasicValidation,
  catchUnexpectedError,
  Environment,
  generateGUID,
  HostedError,
  HostedErrorEntity,
  Logger,
  LogMessage,
  LogMessageEntity,
  UnhandledError,
} from 'hosted-utils';
import {
  Checkout, CloseCallback, ModifySavedCardCallback, ResultCallback, SetupFn, SetupOptions,
} from 'sdk/public-api';
import { validateCallbacks, validateSetup } from 'sdk/validation';

// eslint-disable-next-line
const setup: SetupFn = function (
  apiKey: string,
  setupOptions: SetupOptions,
  resultCallback: ResultCallback,
  closeCallback?: CloseCallback,
  modifySavedCardCallback?: ModifySavedCardCallback,
): void {
  const instanceId: string = generateGUID();
  addUnexpectedErrorHandling(instanceId, apiKey, setupOptions);
  if (arguments.length < 3 || arguments.length > 5) {
    throw HostedError.createInvalidNumberOfArgumentsError(instanceId);
  }

  if (!BasicValidation.isFunction(resultCallback)) {
    throw HostedError.createInvalidCallbackError(instanceId);
  }

  const resultCallbackWrapper: ResultCallback = createFunctionWrapper(instanceId, resultCallback) as ResultCallback;

  try {
    validateSetup(apiKey, setupOptions);
    validateCallbacks(instanceId, {
      resultCallback,
      closeCallback,
      modifySavedCardCallback,
    });

    log(LogMessage.createCheckoutFunctionInvocationMessage(), instanceId, apiKey, setupOptions.environment);
    const iframe: IFrameElement = IFrameElement.create(Environment.resolveAssetsUrl(setupOptions.environment));
    log(LogMessage.createCheckoutIframeInitializedMessage(), instanceId, apiKey, setupOptions.environment);

    const callbackWrapper = createCallbackWrapper(instanceId,
      modifySavedCardCallback, resultCallbackWrapper, closeCallback);
    handleLifecycle(iframe, instanceId, apiKey, setupOptions, callbackWrapper);
  } catch (error) {
    if (error instanceof HostedErrorEntity) {
      resultCallbackWrapper(null, error, null);
    } else {
      log(LogMessage.createUnhandledErrorMessage(error), instanceId, apiKey, setupOptions.environment);
      resultCallbackWrapper(null, HostedError.createUnhandledErrorError(), null);
    }
  }
};

function createFunctionWrapper(instanceId: string, resultCallback: Function): Function {
  return (
    instance: Checkout,
    errorResponse: HostedErrorEntity,
    result: any,
  ): void => {
    if (errorResponse) {
      errorResponse.correlationId = instanceId;
    }
    resultCallback(instance, errorResponse, result);
  };
}

function createCallbackWrapper(instanceId: string, modifySavedCardCallback: ModifySavedCardCallback,
  resultCallbackWrapper: ResultCallback, closeCallback: CloseCallback): CallbackWrapper {
  const callbackWrapper: CallbackWrapper = {
    resultCallback: resultCallbackWrapper,
    closeCallback,
  };

  if (modifySavedCardCallback) {
    callbackWrapper.modifySavedCardCallback
      = createFunctionWrapper(instanceId, modifySavedCardCallback) as ModifySavedCardCallback;
  }
  return callbackWrapper;
}

function log(
  logMessage: LogMessageEntity,
  instanceId: string,
  apiKey: string,
  environment: Environment.ResourceUrls | string,
): void {
  Logger.log(
    logMessage,
    constructLogDetails(instanceId, Environment.resolveEnvironmentUrl(environment), apiKey, VERSION),
  );
}

const preloadEnvironmentUrl: string
  = (window as any).paysafeCheckoutPreloadEnvironmentUrl || Environment.resolveAssetsUrl('LIVE');
if (document.readyState === 'complete') {
  IFrameElement.create(preloadEnvironmentUrl);
} else {
  window.addEventListener('DOMContentLoaded', () => {
    IFrameElement.create(preloadEnvironmentUrl);
  });
}

export { setup };

function addUnexpectedErrorHandling(instanceId: string, apiKey: string, setupOptions: SetupOptions): void {
  catchUnexpectedError('paysafe.checkout.min.js', (error: UnhandledError) => {
    log(LogMessage.createUnhandledJsError(error), instanceId, apiKey, setupOptions.environment);
  });
}

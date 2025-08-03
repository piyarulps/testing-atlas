import { constructLogDetails } from "../common/utilities";
import {
  BasicValidation,
  Environment,
  generateGUID,
  HostedError,
  HostedErrorEntity,
  Logger,
  LogMessage,
  LogMessageEntity
  } from "../utils";
import { handleLifecycle } from "./checkout-instance";
import { IFrameElement } from "./iframe-element";
import { VERSION } from "./meta-info";
import {
  Checkout,
  CloseCallback,
  ResultCallback,
  SetupFn,
  SetupOptions,
  TokenizationResult
  } from "./public-api";
import { validateSetup } from "./validation";

declare let window: any;

let setup: SetupFn = function(apiKey: string,
                              setupOptions: SetupOptions,
                              resultCallback: ResultCallback,
                              closeCallback?: CloseCallback): void {
  let instanceId = generateGUID();
  if (arguments.length !== 3 && arguments.length !== 4) {
    throw HostedError.createInvalidNumberOfArgumentsError(instanceId);
  }
  if (!BasicValidation.isFunction(resultCallback)) {
    throw HostedError.createInvalidCallbackError(instanceId);
  }
  let resultCallbackWrapper = (instance: Checkout, errorResponse: HostedErrorEntity, result: TokenizationResult) => {
    if (errorResponse) {
      errorResponse.correlationId = instanceId;
    }
    resultCallback(instance, errorResponse, result);
  };
  try {
    validateSetup(apiKey, setupOptions, closeCallback);
    log(LogMessage.createCheckoutFunctionInvocationMessage(), instanceId, apiKey, setupOptions.environment);
    const iframe = IFrameElement.create(
      (window.atlasCheckoutPreloadEnvironmentUrl || Environment.resolveAssetsUrl(setupOptions.environment)),
      setupOptions.skin
    );
    log(LogMessage.createCheckoutIframeInitializedMessage(), instanceId, apiKey, setupOptions.environment);
    handleLifecycle(iframe, instanceId, apiKey, setupOptions, resultCallbackWrapper, closeCallback);
  } catch (error) {
    if (error instanceof HostedErrorEntity) {
      resultCallbackWrapper(null, error, null);
    } else {
      log(LogMessage.createUnhandledErrorMessage(error, {}), instanceId, apiKey, setupOptions.environment);
      resultCallbackWrapper(null, HostedError.createUnhandledErrorError(), null);
    }
  }
};

function log(logMessage: LogMessageEntity, instanceId: string, apiKey: string,
             environment: Environment.ResourceUrls | string): void {
  Logger.log(logMessage, constructLogDetails(instanceId,
                                             Environment.resolveEnvironmentUrl(environment),
                                             apiKey,
                                             VERSION));
}

let preloadEnvironmentUrl = (<any>window).atlasCheckoutPreloadEnvironmentUrl || Environment.resolveAssetsUrl("LIVE");
if (document.readyState === "complete") {
  IFrameElement.create(preloadEnvironmentUrl);
} else {
  window.addEventListener("DOMContentLoaded", () => {
    IFrameElement.create(preloadEnvironmentUrl);
  });
}

export { setup };

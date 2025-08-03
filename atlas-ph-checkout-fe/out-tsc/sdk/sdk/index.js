import { constructLogDetails } from "../common/utilities";
import { BasicValidation, Environment, generateGUID, HostedError, HostedErrorEntity, Logger, LogMessage } from "../utils";
import { handleLifecycle } from "./checkout-instance";
import { IFrameElement } from "./iframe-element";
import { VERSION } from "./meta-info";
import { validateSetup } from "./validation";
let setup = function (apiKey, setupOptions, resultCallback, closeCallback) {
    let instanceId = generateGUID();
    if (arguments.length !== 3 && arguments.length !== 4) {
        throw HostedError.createInvalidNumberOfArgumentsError(instanceId);
    }
    if (!BasicValidation.isFunction(resultCallback)) {
        throw HostedError.createInvalidCallbackError(instanceId);
    }
    let resultCallbackWrapper = (instance, errorResponse, result) => {
        if (errorResponse) {
            errorResponse.correlationId = instanceId;
        }
        resultCallback(instance, errorResponse, result);
    };
    try {
        validateSetup(apiKey, setupOptions, closeCallback);
        log(LogMessage.createCheckoutFunctionInvocationMessage(), instanceId, apiKey, setupOptions.environment);
        const iframe = IFrameElement.create((window.atlasCheckoutPreloadEnvironmentUrl || Environment.resolveAssetsUrl(setupOptions.environment)), setupOptions.skin);
        log(LogMessage.createCheckoutIframeInitializedMessage(), instanceId, apiKey, setupOptions.environment);
        handleLifecycle(iframe, instanceId, apiKey, setupOptions, resultCallbackWrapper, closeCallback);
    }
    catch (error) {
        if (error instanceof HostedErrorEntity) {
            resultCallbackWrapper(null, error, null);
        }
        else {
            log(LogMessage.createUnhandledErrorMessage(error, {}), instanceId, apiKey, setupOptions.environment);
            resultCallbackWrapper(null, HostedError.createUnhandledErrorError(), null);
        }
    }
};
function log(logMessage, instanceId, apiKey, environment) {
    Logger.log(logMessage, constructLogDetails(instanceId, Environment.resolveEnvironmentUrl(environment), apiKey, VERSION));
}
let preloadEnvironmentUrl = window.atlasCheckoutPreloadEnvironmentUrl || Environment.resolveAssetsUrl("LIVE");
if (document.readyState === "complete") {
    IFrameElement.create(preloadEnvironmentUrl);
}
else {
    window.addEventListener("DOMContentLoaded", () => {
        IFrameElement.create(preloadEnvironmentUrl);
    });
}
export { setup };
//# sourceMappingURL=index.js.map
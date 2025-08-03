import { BasicValidation } from "../basic-validation";
import { HostedError } from "../error";
export var Environment;
(function (Environment) {
    Environment.LIVE = "https://hosted.atlas.com/";
    const TEST = "https://hosted.test.atlas.com/";
    function validate(environment) {
        if (BasicValidation.isProvided(environment)) {
            validateEnvironment(environment);
            if (BasicValidation.isObject(environment)) {
                let resourceUrls = environment;
                if (!BasicValidation.isString(resourceUrls.url) || resourceUrls.url.length === 0) {
                    throw HostedError.createEnvironmentUrlShouldNotBeEmptyStringError();
                }
                if (!BasicValidation.isString(resourceUrls.assetsUrl) || resourceUrls.assetsUrl.length === 0) {
                    throw HostedError.createEnvironmentAssetsUrlShouldNotBeEmptyStringError();
                }
            }
        }
    }
    Environment.validate = validate;
    function validateRequest(environment) {
        if (BasicValidation.isProvided(environment)) {
            validateEnvironment(environment);
            if (BasicValidation.isObject(environment)) {
                let resourceUrls = environment;
                if (!BasicValidation.isString(resourceUrls.url) || resourceUrls.url.length === 0) {
                    throw HostedError.createEnvironmentUrlShouldNotBeEmptyStringError();
                }
            }
        }
    }
    Environment.validateRequest = validateRequest;
    function resolveEnvironmentUrl(environment) {
        return resolveResourceUrl(environment, (resourceUrls) => resourceUrls.url);
    }
    Environment.resolveEnvironmentUrl = resolveEnvironmentUrl;
    function resolveAssetsUrl(environment) {
        return resolveResourceUrl(environment, (resourceUrls) => resourceUrls.assetsUrl);
    }
    Environment.resolveAssetsUrl = resolveAssetsUrl;
    function validateEnvironment(environment) {
        if (!BasicValidation.isString(environment) && !BasicValidation.isObject(environment)) {
            throw HostedError.createInvalidEnvironmentOptionsError();
        }
        if (BasicValidation.isString(environment)) {
            if (environment !== "TEST" && environment !== "LIVE") {
                throw HostedError.createEnvironmentDoesntMatchError(environment);
            }
        }
    }
    function resolveResourceUrl(environment, extractor) {
        let communicationEnvironment = Environment.LIVE;
        if (environment === "TEST") {
            communicationEnvironment = TEST;
        }
        else if (BasicValidation.isObject(environment)) {
            communicationEnvironment = extractor(environment);
            if (communicationEnvironment.charAt(communicationEnvironment.length - 1) !== "/") {
                communicationEnvironment += "/";
            }
        }
        return communicationEnvironment;
    }
})(Environment || (Environment = {}));
//# sourceMappingURL=environment.js.map
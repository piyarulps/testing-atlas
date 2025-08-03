import { BasicValidation } from "../basic-validation";
import { HostedError } from "../error";

export namespace Environment {

  export const LIVE = "https://hosted.atlas.com/";
  const TEST = "https://hosted.test.atlas.com/";

  export type ResourceUrls = {
    url?: string
    assetsUrl?: string
  };

  export function validate(environment?: string | ResourceUrls): void {
    if (BasicValidation.isProvided(environment)) {
      validateEnvironment(environment);
      if (BasicValidation.isObject(environment)) {
        let resourceUrls = environment as ResourceUrls;
        if (!BasicValidation.isString(resourceUrls.url) || resourceUrls.url.length === 0) {
          throw HostedError.createEnvironmentUrlShouldNotBeEmptyStringError();
        }
        if (!BasicValidation.isString(resourceUrls.assetsUrl) || resourceUrls.assetsUrl.length === 0) {
          throw HostedError.createEnvironmentAssetsUrlShouldNotBeEmptyStringError();
        }
      }
    }
  }

  export function validateRequest(environment?: string | ResourceUrls): void {
    if (BasicValidation.isProvided(environment)) {
      validateEnvironment(environment);
      if (BasicValidation.isObject(environment)) {
        let resourceUrls = environment as ResourceUrls;
        if (!BasicValidation.isString(resourceUrls.url) || resourceUrls.url.length === 0) {
          throw HostedError.createEnvironmentUrlShouldNotBeEmptyStringError();
        }
      }
    }
  }

  export function resolveEnvironmentUrl(environment?: string | ResourceUrls): string {
    return resolveResourceUrl(environment, (resourceUrls: ResourceUrls) => resourceUrls.url);
  }

  export function resolveAssetsUrl(environment?: string | ResourceUrls): string {
    return resolveResourceUrl(environment, (resourceUrls: ResourceUrls) => resourceUrls.assetsUrl);
  }

  function validateEnvironment(environment?: string | ResourceUrls): void {
    if (!BasicValidation.isString(environment) && !BasicValidation.isObject(environment)) {
      throw HostedError.createInvalidEnvironmentOptionsError();
    }
    if (BasicValidation.isString(environment)) {
      if (environment !== "TEST" && environment !== "LIVE") {
        throw HostedError.createEnvironmentDoesntMatchError(environment as string);
      }
    }
  }

  function resolveResourceUrl(environment: string | ResourceUrls,
                              extractor: (resourceUrls: ResourceUrls) => string): string {
    let communicationEnvironment = LIVE;
    if (environment === "TEST") {
      communicationEnvironment = TEST;
    } else if (BasicValidation.isObject(environment)) {
      communicationEnvironment = extractor(environment as ResourceUrls);
      if (communicationEnvironment.charAt(communicationEnvironment.length - 1) !== "/") {
        communicationEnvironment += "/";
      }
    }
    return communicationEnvironment;
  }
}

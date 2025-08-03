import { CardValidation } from '../card-validation-patterns';
import { Environment } from '../api/environment';
import { HostedError } from '../errors/error';
import { HostedErrorEntity } from '../errors/hosted-error-entity';
import { loadJsFile } from '../utilities';
import { LogMessage } from '../log-message';
import { AuthenticationHandler, AuthenticationV2Details } from './authentication-handler';
import { LogDetails, Logger } from '../logger';
import {
  SavedCardTokenizeRequest,
  ThreeDsV2Details,
  ThreeDSv2SdkChallengeOptions,
  ThreeDSv2SdkInvocationOptions,
} from '../exchange-models';
import { TokenizationHandler, TokenizeV2Response } from './tokenization-handler';

declare let paysafe: any;
export class ThreeDSecureUtil {
  private static readonly ERROR_CODES_MAPPING: {
    [field: string]: (...args: any[]) => HostedErrorEntity;
  } = {
    9501: HostedError.createThreeDSecureMerchantConfigurationError,
  };

  public static handleThreeDsV2Lifecycle(details: ThreeDsV2Details): Promise<string> {
    return ThreeDSecureUtil.handleInternalThreeDsV2Lifecycle(
      details,
      ThreeDSecureUtil.proceedWithThreeDs,
      TokenizationHandler.tokenizeWithoutThreeDS,
    );
  }

  public static handleThreeDsV2SavedCardLifecycle(details: ThreeDsV2Details): Promise<string> {
    return ThreeDSecureUtil.handleInternalThreeDsV2Lifecycle(
      details,
      ThreeDSecureUtil.proceedWithSavedCardThreeDs,
      TokenizationHandler.tokenizeSavedCardWithoutThreeDS,
    );
  }

  /**
   * Invokes start function from 3DS SDK.
   * If 3DS SDK is not already loaded, it will handle the loading
   */
  public static start(apiKey: string, options: ThreeDSv2SdkInvocationOptions, logDetails: LogDetails): Promise<any> {
    const sdkUrl = `${options.environment}threedsecure/js/latest/paysafe.threedsecure.min.js`;
    ThreeDSecureUtil.normalizeOptions(options);
    return loadJsFile(sdkUrl, ThreeDSecureUtil.isThreeDSecureLoaded)
      .then(() =>
        ThreeDSecureUtil.invokeStart(apiKey, options, logDetails))
      .catch((error) => {
        if (error.target) {
          throw { hostedError: HostedError.createThreeDSecureLoadingError() };
        }
        if (error.code === '9014') {
          throw { hostedError: HostedError.createThreeDSecureLoadingError() };
        }
        throw { hostedError: ThreeDSecureUtil.createError(error) };
      });
  }

  /**
   * Invokes challenge from 3DS SDK.
   * 3DS SDK must be loaded
   */
  public static challenge(
    apiKey: string,
    options: ThreeDSv2SdkChallengeOptions,
    logDetails: LogDetails,
  ): Promise<string> {
    ThreeDSecureUtil.normalizeOptions(options);
    return new Promise((resolve, reject) => {
      paysafe.threedsecure.challenge(apiKey, options, (authenticationsId: string, error: any) => {
        if (error) {
          Logger.log(LogMessage.createThreeDSecureSdkChallengeError(error.code, error.detailedMessage), logDetails);
          return reject({ hostedError: HostedError.createThreeDSecureChallengeError() });
        }
        resolve(authenticationsId);
      });
    });
  }

  private static handleInternalThreeDsV2Lifecycle(
    details: ThreeDsV2Details,
    withThreeDs: (details: ThreeDsV2Details) => Promise<string>,
    withoutTheeDs: (details: ThreeDsV2Details) => Promise<string>,
  ): Promise<string> {
    return CardValidation.isCardBrandSupportedByMerchant(details.cardBin, details.brandsToDeviceFingerprint)
      ? withThreeDs(details)
      : withoutTheeDs(details);
  }

  private static proceedWithThreeDs(details: ThreeDsV2Details): Promise<string> {
    return ThreeDSecureUtil.proceedWithInternalThreeDs(
      details,
      TokenizationHandler.tokenizeWithThreeDS,
      AuthenticationHandler.authenticate,
    );
  }

  private static proceedWithSavedCardThreeDs(details: ThreeDsV2Details): Promise<string> {
    return ThreeDSecureUtil.proceedWithInternalThreeDs(
      details,
      TokenizationHandler.tokenizeSavedCardWithThreeDS,
      AuthenticationHandler.authenticateSavedCard,
    );
  }

  private static proceedWithInternalThreeDs(
    details: ThreeDsV2Details,
    tokenizeWithThreeDs: Function,
    authenticate: Function,
  ): Promise<string> {
    const logDetails = ThreeDSecureUtil.prepareLogDetails(details);
    const startOptions = ThreeDSecureUtil.prepareThreeDsInvocationOptions(details);
    return ThreeDSecureUtil.start(details.apiKey, startOptions, logDetails)
      .then((deviceFingerprintingId: string) =>
        tokenizeWithThreeDs(details, deviceFingerprintingId))
      .then((response: TokenizeV2Response) => {
        if (response.paymentToken) {
          return response.paymentToken;
        }
        const challengeOptions = ThreeDSecureUtil.prepareThreeDsChallengeOptions(
          details,
          response.threeDSecure.sdkChallengePayload,
        );
        return ThreeDSecureUtil.challenge(details.apiKey, challengeOptions, logDetails).then(
          (authenticationId: string) => {
            const authenticationDetails = ThreeDSecureUtil.prepareAuthenticationDetails(details, authenticationId);
            return authenticate(authenticationDetails);
          },
        );
      });
  }

  private static normalizeOptions(options: any): void {
    // Remove backslashes
    options.environment = Environment.unresolveEnvironmentUrl(options.environment);
    options.environment = options.environment ? options.environment.replace(/\/+$/, '') : options.environment;
  }

  private static invokeStart(
    apiKey: string,
    options: ThreeDSv2SdkInvocationOptions,
    logDetails: LogDetails,
  ): Promise<any> {
    return new Promise((resolve, reject) => {
      paysafe.threedsecure.start(apiKey, options, (deviceFingerprintingId: string, error: any) => {
        if (error) {
          Logger.log(LogMessage.createThreeDSecureSdkLoadingFailed(error.code, error.detailedMessage), logDetails);
          return reject(error);
        }

        resolve(deviceFingerprintingId);
      });
    });
  }

  private static isThreeDSecureLoaded(): Function {
    return paysafe.threedsecure;
  }

  private static createError(error: any): HostedErrorEntity {
    if (error && ThreeDSecureUtil.ERROR_CODES_MAPPING[error.code]) {
      const func: Function = ThreeDSecureUtil.ERROR_CODES_MAPPING[error.code];
      return func(error);
    }
    return error;
  }

  private static prepareAuthenticationDetails(
    details: ThreeDsV2Details,
    authenticationId: string,
  ): AuthenticationV2Details {
    const authDetails: AuthenticationV2Details = {
      environmentUrl: details.environment,
      apiKey: details.apiKey,
      clientInfo: details.clientInfo,
      authenticationRequest: {
        card: details.tokenizeRequest.card,
        billingAddress: details.tokenizeRequest.billingAddress,
        threeDSecureAuthentication: {
          accountId: details.tokenizeRequest.threeDSecure.accountId,
          authenticationId,
        },
      },
    };

    const token = (details.tokenizeRequest as SavedCardTokenizeRequest).singleUseProfileToken;
    Object.assign(authDetails.authenticationRequest, token && { singleUseProfileToken: token });

    return authDetails;
  }

  private static prepareLogDetails(details: ThreeDsV2Details): LogDetails {
    return {
      environmentUrl: details.environment,
      clientInfo: details.clientInfo,
    };
  }

  private static prepareThreeDsInvocationOptions(details: ThreeDsV2Details): ThreeDSv2SdkInvocationOptions {
    return {
      environment: details.environment,
      accountId: details.tokenizeRequest.threeDSecure.accountId,
      card: {
        cardBin: details.cardBin,
      },
    };
  }

  private static prepareThreeDsChallengeOptions(
    details: ThreeDsV2Details,
    sdkChallengePayload: string,
  ): ThreeDSv2SdkChallengeOptions {
    return {
      environment: details.environment,
      sdkChallengePayload,
    };
  }
}

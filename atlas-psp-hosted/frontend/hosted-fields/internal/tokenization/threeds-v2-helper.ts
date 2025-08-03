import { AjaxHandler } from 'common/ajax-handler';
import { AuthenticationResultMessage } from 'common/messages/authentication-result';
import { DetailsHelper } from 'internal/tokenization/details-helper';
import { fieldInfo } from 'internal/field-info';
import { instanceContext } from 'common/instance-context';
import { MessageCallback } from 'common/managed-communication';
import { RequestFactory } from 'internal/internal-handlers';
import { ThreeDSv2AuthenticationRequestMessage } from 'common/messages/threeds-v2-authentication-request';
import { ThreeDSv2TokenizationRequestMessage } from 'common/messages/threeds-v2-tokenization-request';
import { ThreeDSv2TokenizationResultMessage } from 'common/messages/threeds-v2-tokenization-result';
import { TokenizationRequestMessage } from 'common/messages/tokenization-request';
import { TokenizationResultMessage } from 'common/messages/tokenization-result';
import {
  AuthenticationHandler,
  AuthenticationV2Details,
  CardValidation,
  ErrorResponse,
  HostedError,
  HostedErrorEntity,
  ThreeDsV2Config,
  ThreeDsV2Details,
  TokenizationHandler,
  TokenizeRequest,
  TokenizeV2Response,
} from 'hosted-utils';

export class ThreeDSv2Helper {
  public static handleTokenization(message: TokenizationRequestMessage, reply: MessageCallback): void {
    DetailsHelper.getAccountDetails(message.accountId, message.invocationId)
      .then((loadedConfig: ThreeDsV2Config) => {
        ThreeDSv2Helper.validateMerchantEnabledForThreeDsV2(
          message.useThreeDSecureVersion2,
          loadedConfig.merchantEnabled,
        );
        return CardValidation.isCardBrandSupportedByMerchant(
          RequestFactory.getCardBin(),
          loadedConfig.brandsToDeviceFingerprint,
        );
      })
      .then((threeDsRequired: boolean) => {
        if (threeDsRequired) {
          return new TokenizationResultMessage(null, null, {
            cardBin: RequestFactory.getCardBin(),
          });
        }
        const details = ThreeDSv2Helper.prepareDetails(message);
        return TokenizationHandler.tokenizeWithoutThreeDS(details).then(
          (paymentToken: string) =>
            new TokenizationResultMessage(null, paymentToken),
        );
      })
      .then((resultMessage: TokenizationResultMessage) => {
        reply(resultMessage);
      })
      .catch((errorResponse: ErrorResponse) => {
        const error = ThreeDSv2Helper.handleError(errorResponse);
        reply(new ThreeDSv2TokenizationResultMessage(error, null));
      });
  }

  public static tokenize(message: ThreeDSv2TokenizationRequestMessage, reply: MessageCallback): void {
    const details = ThreeDSv2Helper.prepareDetails(message);
    TokenizationHandler.tokenizeWithThreeDS(details, message.deviceFingerprintingId)
      .then((response: TokenizeV2Response) => {
        const replyMessage = response.paymentToken
          ? new ThreeDSv2TokenizationResultMessage(null, response.paymentToken)
          : new ThreeDSv2TokenizationResultMessage(null, null, response.threeDSecure.sdkChallengePayload);
        reply(replyMessage);
      })
      .catch((errorResponse: ErrorResponse) => {
        const error = ThreeDSv2Helper.handleError(errorResponse);
        reply(new ThreeDSv2TokenizationResultMessage(error, null));
      });
  }

  public static authenticate(message: ThreeDSv2AuthenticationRequestMessage, reply: MessageCallback): void {
    const details = ThreeDSv2Helper.prepareAuthenticationDetails(message);
    AuthenticationHandler.authenticate(details)
      .then((paymentToken: string) => {
        reply(new AuthenticationResultMessage(null, paymentToken));
      })
      .catch((errorResponse: ErrorResponse) => {
        const error = ThreeDSv2Helper.handleError(errorResponse);
        reply(new AuthenticationResultMessage(error, null));
      });
  }

  private static prepareDetails(message: TokenizationRequestMessage): ThreeDsV2Details {
    const context = instanceContext.forInstanceId();
    return {
      tokenizeRequest: ThreeDSv2Helper.prepareRequestBody(message),
      brandsToDeviceFingerprint: undefined,
      clientInfo: RequestFactory.constructClientInfo(message.invocationId),
      apiKey: context.apiKey,
      environment: context.environmentUrl,
    };
  }

  private static prepareRequestBody(message: TokenizationRequestMessage): TokenizeRequest {
    const request: TokenizeRequest = RequestFactory.buildRequestFrom(message);
    request.threeDSecure = {
      amount: message.amount,
      currency: message.currency,
      accountId: message.accountId,
      merchantUrl: message.merchantUrl,
      authenticationPurpose: message.authenticationPurpose,
      maxAuthorizationsForInstalmentPayment: message.maxAuthorizationsForInstalmentPayment,
      billingCycle: message.billingCycle,
      electronicDelivery: message.electronicDelivery,
      profile: message.profile,
      messageCategory: message.messageCategory,
      requestorChallengePreference: message.requestorChallengePreference,
      transactionIntent: message.transactionIntent,
      initialPurchaseTime: message.initialPurchaseTime,
      orderItemDetails: message.orderItemDetails,
      purchasedGiftCardDetails: message.purchasedGiftCardDetails,
      userAccountDetails: message.userAccountDetails,
      force3DS1: message.force3DS1,
    };
    if (request.billingAddress) {
      request.billingAddress.useAsShippingAddress = message.useAsShippingAddress;
    }
    request.shippingAddress = message.shippingAddress;
    return request;
  }

  private static prepareAuthenticationDetails(message: ThreeDSv2AuthenticationRequestMessage): AuthenticationV2Details {
    const request: TokenizeRequest = RequestFactory.buildRequestFrom(message);
    const context = instanceContext.forInstanceId();
    return {
      environmentUrl: context.environmentUrl,
      apiKey: context.apiKey,
      clientInfo: RequestFactory.constructClientInfo(message.invocationId),
      authenticationRequest: {
        card: request.card,
        billingAddress: request.billingAddress,
        threeDSecureAuthentication: {
          accountId: message.accountId,
          authenticationId: message.authenticationId,
        },
      },
    };
  }

  private static handleError(errorResponse: ErrorResponse): HostedErrorEntity {
    return (
      errorResponse.hostedError
      || AjaxHandler.handleError(
        errorResponse.customerVaultError,
        errorResponse.originalData,
        errorResponse.status,
        fieldInfo.instanceId,
      )
    );
  }

  private static validateMerchantEnabledForThreeDsV2(useThreeDSecureVersion2: boolean, merchantEnabled: boolean): void {
    if (useThreeDSecureVersion2 && !merchantEnabled) {
      const error = { hostedError: HostedError.createThreeDSecureVersion2NotEnabled() };
      throw error;
    }
  }
}

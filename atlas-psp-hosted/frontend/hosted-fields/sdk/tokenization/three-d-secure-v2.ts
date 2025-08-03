import { AuthenticationResultMessage } from 'common/messages/authentication-result';
import { constructLogDetails } from 'common/utilities';
import { instanceContext } from 'common/instance-context';
import { InternalEvent } from 'common/event-type';
import { ManagedCommunication } from 'common/managed-communication';
import { MessageParticipant } from 'common/message-participant';
import { ThreeDSv2AuthenticationRequestMessage } from 'common/messages/threeds-v2-authentication-request';
import { ThreeDSv2TokenizationResultMessage } from 'common/messages/threeds-v2-tokenization-result';
import { Details, TokenizationHelper } from 'sdk/tokenization/tokenization-helper';
import {
  ErrorResponse,
  HostedError,
  PaymentInstrumentValidation,
  ThreeDSecureUtil,
  ThreeDSv2SdkChallengeOptions,
  ThreeDSv2SdkInvocationOptions,
} from 'hosted-utils';
import { TokenizeOptions, VaultOptions } from 'sdk/options/tokenize-options';

export class ThreeDSv2Helper {
  public static handleThreeDSv2(
    hostedFieldsInstanceId: string,
    invocationId: string,
    cardBin: string,
    options: TokenizeOptions,
  ): Promise<string | void> {
    try {
      ThreeDSv2Helper.validateHolderName(options.vault);
    } catch (error) {
      return Promise.reject(error);
    }
    const details: Details = {
      options,
      instanceId: hostedFieldsInstanceId,
      invocationId,
    };
    return ThreeDSv2Helper.deviceFingerprint(hostedFieldsInstanceId, cardBin, options)
      .then((deviceFingerprintingId: string) =>
        TokenizationHelper.tokenizeThreeDSv2(details, deviceFingerprintingId))
      .then(
        (result: ThreeDSv2TokenizationResultMessage) =>
          result.token
          || ThreeDSv2Helper.challenge(
            hostedFieldsInstanceId,
            result.sdkChallengePayload,
          ).then((authenticationId: string) =>
            ThreeDSv2Helper.authenticate(authenticationId, details)),
      )
      .catch((errorResponse: ErrorResponse) => {
        throw errorResponse.hostedError;
      });
  }

  private static deviceFingerprint(
    hostedFieldsInstanceId: string,
    cardBin: string,
    options: TokenizeOptions,
  ): Promise<string> {
    const context = instanceContext.forInstanceId(hostedFieldsInstanceId);
    const startOptions: ThreeDSv2SdkInvocationOptions = {
      environment: context.environmentUrl,
      accountId: options.threeDS.accountId,
      card: {
        cardBin,
      },
    };
    const logDetails = constructLogDetails(hostedFieldsInstanceId);
    return ThreeDSecureUtil.start(context.apiKey, startOptions, logDetails);
  }

  private static challenge(hostedFieldsInstanceId: string, sdkChallengePayload: string): Promise<string> {
    const context = instanceContext.forInstanceId(hostedFieldsInstanceId);
    const challengeOptions: ThreeDSv2SdkChallengeOptions = {
      environment: context.environmentUrl,
      sdkChallengePayload,
    };
    const logDetails = constructLogDetails(hostedFieldsInstanceId);
    return ThreeDSecureUtil.challenge(context.apiKey, challengeOptions, logDetails);
  }

  private static authenticate(authenticationId: string, details: Details): Promise<string> {
    return new Promise((resolve, reject) => {
      ManagedCommunication.send(
        InternalEvent.ThreeDSv2AuthenticationRequest,
        details.instanceId,
        MessageParticipant.CardNumber,
        ThreeDSv2Helper.createAuthenticationMessage(authenticationId, details),
        (message: AuthenticationResultMessage) => {
          if (message.token) {
            resolve(message.token);
          } else {
            const error = { hostedError: message.error };
            reject(error);
          }
        },
      );
    });
  }

  private static createAuthenticationMessage(
    authenticationId: string,
    details: Details,
  ): ThreeDSv2AuthenticationRequestMessage {
    const message = new ThreeDSv2AuthenticationRequestMessage(
      authenticationId,
      details.options.threeDS.accountId,
      details.invocationId,
    );
    const { vault } = details.options;
    if (vault) {
      message.holderName = vault.holderName;
      const { billingAddress } = vault;
      if (billingAddress) {
        message.country = billingAddress.country;
        message.zip = billingAddress.zip;
        message.state = billingAddress.state;
        message.city = billingAddress.city;
        message.street = billingAddress.street;
        message.street2 = billingAddress.street2;
      }
    }
    return message;
  }

  private static validateHolderName(vault: VaultOptions): void {
    if (!vault || !PaymentInstrumentValidation.validateCardHolderName(vault.holderName)) {
      throw HostedError.createInvalidHolderNameError();
    }
  }
}

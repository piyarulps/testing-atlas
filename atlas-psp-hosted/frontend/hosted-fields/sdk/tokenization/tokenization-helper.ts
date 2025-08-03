import * as Logger from 'sdk/logger';
import { InternalEvent } from 'common/event-type';
import { LogMessage } from 'hosted-utils';
import { ManagedCommunication } from 'common/managed-communication';
import { MessageParticipant } from 'common/message-participant';
import { ThreeDSv2TokenizationRequestMessage } from 'common/messages/threeds-v2-tokenization-request';
import { ThreeDSv2TokenizationResultMessage } from 'common/messages/threeds-v2-tokenization-result';
import { TokenizationRequestMessage } from 'common/messages/tokenization-request';
import { TokenizationResultMessage } from 'common/messages/tokenization-result';
import { TokenizeOptions } from 'sdk/options/tokenize-options';

export type Details = {
  options: TokenizeOptions;
  instanceId: string;
  invocationId: string;
};

export class TokenizationHelper {
  public static tokenize(details: Details, callback: (message: TokenizationResultMessage) => void): void {
    TokenizationHelper.conversionLogOnTokenize(details);
    ManagedCommunication.send(
      InternalEvent.TokenizationRequest,
      details.instanceId,
      MessageParticipant.CardNumber,
      TokenizationHelper.createTokenizationMessage(details.options, details.invocationId),
      (message: TokenizationResultMessage) => {
        callback(message);
      },
    );
  }

  public static tokenizeThreeDSv2(
    details: Details,
    deviceFingerprintingId: string,
  ): Promise<ThreeDSv2TokenizationResultMessage> {
    return new Promise((resolve: Function, reject: Function) => {
      const tokenizationMessage = TokenizationHelper.createTokenizationMessage(
        details.options,
        details.invocationId,
      ) as ThreeDSv2TokenizationRequestMessage;
      tokenizationMessage.deviceFingerprintingId = deviceFingerprintingId;
      ManagedCommunication.send(
        InternalEvent.TokenizationRequestThreeDsV2,
        details.instanceId,
        MessageParticipant.CardNumber,
        tokenizationMessage,
        (message: ThreeDSv2TokenizationResultMessage) => {
          if (message.errorResponse) {
            const error = { hostedError: message.errorResponse };
            reject(error);
          } else {
            resolve(message);
          }
        },
      );
    });
  }

  private static conversionLogOnTokenize(details: Details): void {
    const msg
      = details.options && details.options.threeDS
        ? LogMessage.createTokenizeWith3dsFunctionCallMessage
        : LogMessage.createTokenizeFunctionCallMessage;
    Logger.log(msg(), details.instanceId);
  }

  private static createTokenizationMessage(options: TokenizeOptions, invocationId: string): TokenizationRequestMessage {
    const message = new TokenizationRequestMessage(invocationId);
    const vault = options ? options.vault : undefined;
    if (options && options.threeDS) {
      const { threeDS } = options;
      message.amount = threeDS.amount;
      message.currency = threeDS.currency;
      message.accountId = threeDS.accountId;
      message.merchantUrl = window.location.href;
      message.useThreeDSecureVersion2 = threeDS.useThreeDSecureVersion2 || false;
      if (message.useThreeDSecureVersion2) {
        message.authenticationPurpose = threeDS.authenticationPurpose;
        message.maxAuthorizationsForInstalmentPayment = threeDS.maxAuthorizationsForInstalmentPayment;
        message.billingCycle = threeDS.billingCycle && {
          frequency: threeDS.billingCycle.frequency,
          endDate: threeDS.billingCycle.endDate,
        };
        message.electronicDelivery = threeDS.electronicDelivery;
        message.profile = threeDS.profile;
        message.messageCategory = threeDS.messageCategory;
        message.requestorChallengePreference = threeDS.requestorChallengePreference;
        message.transactionIntent = threeDS.transactionIntent;
        message.initialPurchaseTime = threeDS.initialPurchaseTime;
        message.orderItemDetails = threeDS.orderItemDetails;
        message.purchasedGiftCardDetails = threeDS.purchasedGiftCardDetails;
        message.userAccountDetails = threeDS.userAccountDetails;
        message.force3DS1 = threeDS.force3DS1;
      }
    }
    if (vault) {
      message.holderName = vault.holderName;
      if (vault.billingAddress) {
        message.country = vault.billingAddress.country;
        message.zip = vault.billingAddress.zip;
        message.state = vault.billingAddress.state;
        message.city = vault.billingAddress.city;
        message.street = vault.billingAddress.street;
        message.street2 = vault.billingAddress.street2;
        if (message.useThreeDSecureVersion2) {
          message.useAsShippingAddress = vault.billingAddress.useAsShippingAddress;
        }
      }
      if (message.useThreeDSecureVersion2) {
        message.shippingAddress = vault.shippingAddress;
      }
    }
    return message;
  }
}

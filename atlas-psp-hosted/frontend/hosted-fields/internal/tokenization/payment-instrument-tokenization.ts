import { AjaxHandler } from 'common/ajax-handler';
import { fieldInfo } from 'internal/field-info';
import { instanceContext } from 'common/instance-context';
import { MessageCallback } from 'common/managed-communication';
import { RequestFactory } from 'internal/internal-handlers';
import { ThreeDSv2Helper } from 'internal/tokenization/threeds-v2-helper';
import { TokenizationRequestMessage } from 'common/messages/tokenization-request';
import { TokenizationResultMessage } from 'common/messages/tokenization-result';
import {
  AjaxRequest,
  BasicValidation,
  CustomerVaultError,
  HostedErrorEntity,
  RequestData,
  TokenizeRequest,
  TokenizeResponse,
} from 'hosted-utils';

const TOKENIZE_URI = 'js/api/v1/tokenize';

export class PaymentInstrumentTokenization {
  public static tokenize(message: TokenizationRequestMessage, reply: MessageCallback): void {
    if (message.useThreeDSecureVersion2) {
      ThreeDSv2Helper.handleTokenization(message, reply);
    } else {
      PaymentInstrumentTokenization.handleThreeDsV1Tokenization(message, reply);
    }
  }

  private static handleThreeDsV1Tokenization(message: TokenizationRequestMessage, reply: MessageCallback): void {
    const url = instanceContext.forInstanceId().environmentUrl + TOKENIZE_URI;
    const requestData = {
      apiKey: instanceContext.forInstanceId().apiKey,
      clientInfo: RequestFactory.constructClientInfo(message.invocationId),
      body: PaymentInstrumentTokenization.prepareRequestBody(message),
    };
    PaymentInstrumentTokenization.invokeTokenizeEndpoint(url, requestData, reply);
  }

  private static invokeTokenizeEndpoint(url: string, requestData: RequestData, reply: MessageCallback): void {
    AjaxRequest.send(
      url,
      requestData,
      (errorResponse: CustomerVaultError, data: string, status: number) => {
        const error: HostedErrorEntity = AjaxHandler.handleError(errorResponse, data, status, fieldInfo.instanceId);
        reply(new TokenizationResultMessage(error, null));
      },
      (response: TokenizeResponse) => {
        reply(new TokenizationResultMessage(null, response.paymentToken, response.threeDSecure));
      },
    );
  }

  private static prepareRequestBody(message: TokenizationRequestMessage): TokenizeRequest {
    const request: TokenizeRequest = RequestFactory.buildRequestFrom(message);
    if (
      BasicValidation.isProvided(message.amount)
      && BasicValidation.isProvided(message.currency)
      && BasicValidation.isProvided(message.accountId)
      && BasicValidation.isProvided(message.merchantUrl)
    ) {
      request.threeDSecure = {
        amount: message.amount,
        currency: message.currency,
        accountId: message.accountId,
        merchantUrl: message.merchantUrl,
      };
    }
    return request;
  }
}

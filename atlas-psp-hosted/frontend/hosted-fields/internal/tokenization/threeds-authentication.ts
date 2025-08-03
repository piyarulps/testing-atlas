import { AjaxHandler } from 'common/ajax-handler';
import { AuthenticationRequestMessage } from 'common/messages/authentication-request';
import { AuthenticationResultMessage } from 'common/messages/authentication-result';
import { fieldInfo } from 'internal/field-info';
import { instanceContext } from 'common/instance-context';
import { MessageCallback } from 'common/managed-communication';
import { RequestFactory } from 'internal/internal-handlers';
import {
  AjaxRequest,
  AuthenticationRequest,
  BasicResponse,
  CustomerVaultError,
  HostedErrorEntity,
  RequestData,
} from 'hosted-utils';

export class ThreeDSAuthentication {
  private static readonly AUTHENTICATE_URI = 'js/api/v1/three-d-secure/authentications/';

  public static authenticate(message: AuthenticationRequestMessage, reply: MessageCallback): void {
    const request = ThreeDSAuthentication.prepareRequestBody(message);
    const url = instanceContext.forInstanceId().environmentUrl + ThreeDSAuthentication.AUTHENTICATE_URI
      + message.enrollmentId;
    const requestData: RequestData = {
      apiKey: instanceContext.forInstanceId().apiKey,
      clientInfo: RequestFactory.constructClientInfo(message.invocationId),
      body: request,
    };
    AjaxRequest.send(
      url,
      requestData,
      (errorResponse: CustomerVaultError, data: string, status: number) => {
        const error: HostedErrorEntity = AjaxHandler.handleError(errorResponse, data, status, fieldInfo.instanceId);
        reply(new AuthenticationResultMessage(error, null));
      },
      (response: BasicResponse) => {
        reply(new AuthenticationResultMessage(null, response.paymentToken));
      },
    );
  }

  private static prepareRequestBody(message: AuthenticationRequestMessage): AuthenticationRequest {
    const request: AuthenticationRequest = RequestFactory.buildRequestFrom(message) as any;
    request.threeDSecureAuthentication = {
      paRes: message.paRes,
      accountId: message.accountId,
    };
    return request;
  }
}

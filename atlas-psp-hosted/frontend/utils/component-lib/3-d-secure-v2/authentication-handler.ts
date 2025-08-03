import { ErrorHandler } from './error-handler';
import { AjaxRequest, RequestData } from '../ajax-requests';
import {
  BasicRequest, BasicResponse, ClientInfo, CustomerVaultError,
} from '../exchange-models';

export type AuthenticationV2Details = {
  environmentUrl: string;
  apiKey: string;
  clientInfo: ClientInfo;
  authenticationRequest: AuthenticationV2Request;
};

export type AuthenticationV2Request = BasicRequest & {
  threeDSecureAuthentication: {
    accountId: number;
    authenticationId: string;
  };
  singleUseProfileToken?: string;
};

export class AuthenticationHandler {
  private static readonly PREFIX_MAPPING: { [appName: string]: string } = {
    'paysafe.js': 'js/',
    'paysafe.checkout': 'checkout/',
  };

  private static readonly AUTHENTICATE_3DS_V2_URI = 'api/v1/three-d-secure/authentications';

  private static readonly AUTHENTICATE_SAVE_CARD_3DS_V2_URI = 'api/v1/card/three-d-secure/authentications';

  public static authenticate(details: AuthenticationV2Details): Promise<string> {
    return AuthenticationHandler.sendAuthentication(details, AuthenticationHandler.AUTHENTICATE_3DS_V2_URI);
  }

  public static authenticateSavedCard(details: AuthenticationV2Details): Promise<string> {
    return AuthenticationHandler.sendAuthentication(details, AuthenticationHandler.AUTHENTICATE_SAVE_CARD_3DS_V2_URI);
  }

  private static sendAuthentication(details: AuthenticationV2Details, authenticateUri: string): Promise<string> {
    const url
      = details.environmentUrl + AuthenticationHandler.PREFIX_MAPPING[details.clientInfo.appName] + authenticateUri;
    const requestData: RequestData = {
      apiKey: details.apiKey,
      clientInfo: details.clientInfo,
      body: details.authenticationRequest,
    };

    return new Promise<string>((resolve, reject) => {
      AjaxRequest.send(
        url,
        requestData,
        (errorResponse: CustomerVaultError, data: string, status: number) => {
          reject(ErrorHandler.handleBackendError(errorResponse, data, status));
        },
        (response: BasicResponse) => {
          resolve(response.paymentToken);
        },
      );
    });
  }
}

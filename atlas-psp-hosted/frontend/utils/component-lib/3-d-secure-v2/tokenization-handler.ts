import { ErrorHandler } from './error-handler';
import { AjaxRequest, RequestData } from '../ajax-requests';
import {
  BasicResponse,
  CustomerVaultError,
  ThreeDSecureV2,
  ThreeDsV2Details,
  TokenizeResponse,
} from '../exchange-models';

export type TokenizeV2Response = BasicResponse & {
  threeDSecure?: {
    sdkChallengePayload: string;
  };
};

export class TokenizationHandler {
  private static readonly PREFIX_MAPPING: { [appName: string]: string } = {
    'paysafe.js': 'js/',
    'paysafe.checkout': 'checkout/',
  };

  private static readonly TOKENIZE_3DS_V2_URI = 'api/v1/three-d-secure/tokenize';

  private static readonly TOKENIZE_SAVED_CARD_3DS_V2_URI = 'api/v1/card/three-d-secure/tokenize';

  private static readonly TOKENIZE_URI = 'api/v1/tokenize';

  private static readonly TOKENIZE_SAVED_CARD_URI = 'api/v1/card/tokenize';

  public static tokenizeWithoutThreeDS(details: ThreeDsV2Details): Promise<string> {
    return TokenizationHandler.tokenize(details, TokenizationHandler.TOKENIZE_URI);
  }

  public static tokenizeSavedCardWithoutThreeDS(details: ThreeDsV2Details): Promise<string> {
    return TokenizationHandler.tokenize(details, TokenizationHandler.TOKENIZE_SAVED_CARD_URI);
  }

  public static tokenizeWithThreeDS(
    details: ThreeDsV2Details,
    deviceFingerprintingId: string,
  ): Promise<TokenizeV2Response> {
    return TokenizationHandler.tokenizeThreeDS(
      details,
      deviceFingerprintingId,
      TokenizationHandler.TOKENIZE_3DS_V2_URI,
    );
  }

  public static tokenizeSavedCardWithThreeDS(
    details: ThreeDsV2Details,
    deviceFingerprintingId: string,
  ): Promise<TokenizeV2Response> {
    return TokenizationHandler.tokenizeThreeDS(
      details,
      deviceFingerprintingId,
      TokenizationHandler.TOKENIZE_SAVED_CARD_3DS_V2_URI,
    );
  }

  private static createRequestData(details: ThreeDsV2Details): RequestData {
    const requestData: RequestData = {
      apiKey: details.apiKey,
      clientInfo: details.clientInfo,
      body: details.tokenizeRequest,
    };
    return requestData;
  }

  private static tokenize(details: ThreeDsV2Details, tokenizationUri: string): Promise<string> {
    delete details.tokenizeRequest.threeDSecure;
    details.tokenizeRequest.useThreeDSecureVersion2 = true;
    const url = details.environment + TokenizationHandler.PREFIX_MAPPING[details.clientInfo.appName] + tokenizationUri;
    const requestData = TokenizationHandler.createRequestData(details);

    return new Promise<string>((resolve, reject) => {
      AjaxRequest.send(
        url,
        requestData,
        (errorResponse: CustomerVaultError, data: string, status: number) => {
          reject({
            customerVaultError: errorResponse,
            originalData: data,
            status,
          });
        },
        (response: TokenizeResponse) => {
          resolve(response.paymentToken);
        },
      );
    });
  }

  private static tokenizeThreeDS(
    details: ThreeDsV2Details,
    deviceFingerprintingId: string,
    tokenizationUri: string,
  ): Promise<TokenizeV2Response> {
    (details.tokenizeRequest.threeDSecure as ThreeDSecureV2).deviceFingerprintingId = deviceFingerprintingId;
    const url = details.environment + TokenizationHandler.PREFIX_MAPPING[details.clientInfo.appName] + tokenizationUri;
    const requestData = TokenizationHandler.createRequestData(details);

    return new Promise<TokenizeV2Response>((resolve, reject) => {
      AjaxRequest.send(
        url,
        requestData,
        (errorResponse: CustomerVaultError, data: string, status: number) => {
          reject(ErrorHandler.handleBackendError(errorResponse, data, status));
        },
        (response: TokenizeV2Response) => {
          resolve(response);
        },
      );
    });
  }
}

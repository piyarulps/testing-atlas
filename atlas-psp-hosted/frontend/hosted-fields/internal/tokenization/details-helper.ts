import { instanceContext } from 'common/instance-context';
import { RequestFactory } from 'internal/internal-handlers';
import {
  AjaxRequest, CustomerVaultError, RequestData, ThreeDsV2Config,
} from 'hosted-utils';

type DetailsResponse = {
  threeDSecureV2Details: ThreeDsV2Config;
};

type DetailsRequest = {
  accountId: number;
};

const DETAILS_URI = 'js/api/v1/details';

export class DetailsHelper {
  public static getAccountDetails(accountId: number, invocationId: string): Promise<ThreeDsV2Config> {
    return new Promise<ThreeDsV2Config>((resolve, reject) => {
      const requestBody = DetailsHelper.prepareDetailsRequestBody(accountId);
      const url = instanceContext.forInstanceId().environmentUrl + DETAILS_URI;
      const requestData: RequestData = {
        apiKey: instanceContext.forInstanceId().apiKey,
        clientInfo: RequestFactory.constructClientInfo(invocationId),
        body: requestBody,
      };

      AjaxRequest.send(
        url,
        requestData,
        (errorResponse: CustomerVaultError, data: string, status: number) => {
          const error = {
            customerVaultError: errorResponse,
            originalData: data,
            status,
          };
          reject(error);
        },
        (response: DetailsResponse) => {
          resolve(response.threeDSecureV2Details);
        },
        DetailsHelper.isResponseValid,
      );
    });
  }

  private static isResponseValid(response: DetailsResponse): boolean {
    return !!(response && response.threeDSecureV2Details);
  }

  private static prepareDetailsRequestBody(accountId: number): DetailsRequest {
    return {
      accountId,
    };
  }
}

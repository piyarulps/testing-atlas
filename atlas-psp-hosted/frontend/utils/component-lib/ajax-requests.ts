import { Ajax } from './ajax';
import { ClientInfo, CustomerVaultError } from './exchange-models';

export const TOKENIZE_URI = 'hosted/api/v1/tokenize';

export const AUTHENTICATE_URI = 'hosted/api/v1/three-d-secure/authentications/';

export type RequestData = {
  apiKey: string;
  clientInfo: ClientInfo;
  body?: any;
};

export interface ErrorListener {
  (error: CustomerVaultError, originalData: string, status: number): void;
}

export interface SuccessListener {
  (data: any, status: number): void;
}

export const HTTP_SUCCESS_CODES: number[] = [
  200, // OK
  201, // Created
  202, // Accepted
  203, // Non-Authoritative Information
  204, // No Content
  205, // Reset Content
  206, // Partial Content
  207, // Multi-Status (WebDAV)
  208, // Already Reported (WebDAV)
  226, // IM Used
];

interface IsResponseValidFn {
  (response: any): boolean;
}

export class AjaxRequest {
  public static send(
    url: string,
    requestData: RequestData,
    onError: ErrorListener,
    onSuccess: SuccessListener,
    isResponseValid: IsResponseValidFn = AjaxRequest.isCardsResponseValid,
  ): void {
    const headers = AjaxRequest.prepareHeaders(requestData);
    headers['Content-Type'] = 'application/json';
    requestData.body.clientInfo = requestData.clientInfo;

    Ajax.post(url, JSON.stringify(requestData.body), headers, (status, response) =>
      AjaxRequest.handleResponse(status, response, onError, onSuccess, isResponseValid));
  }

  public static get(
    url: string,
    requestData: RequestData,
    onError: ErrorListener,
    onSuccess: SuccessListener,
    isResponseValid?: IsResponseValidFn,
  ): void {
    const headers = AjaxRequest.prepareHeaders(requestData);
    headers['X-App-Version'] = requestData.clientInfo.version;
    headers.invocationId = requestData.clientInfo.invocationId;

    Ajax.get(url, headers, (status, response) =>
      AjaxRequest.handleResponse(status, response, onError, onSuccess, isResponseValid));
  }

  private static handleResponse(
    status: number,
    data: string,
    onError: ErrorListener,
    onSuccess: SuccessListener,
    isResponseValid: IsResponseValidFn = (): boolean =>
      true,
  ): void {
    if (status === 0 && !data) {
      onError(undefined, undefined, status);
    } else {
      let response: any;
      try {
        response = JSON.parse(data);
      } catch (e) {
        // Error should be logged from the onError callback
      }

      if (AjaxRequest.isStatusNoContent(status) && !response && isResponseValid(response)) {
        onSuccess(response, status);
      } else if (AjaxRequest.isStatusSuccessful(status) && response && isResponseValid(response)) {
        onSuccess(response, status);
      } else if (response && response.error && response.error.code && response.error.message) {
        onError(response.error, undefined, status);
      } else {
        onError(undefined, data, status);
      }
    }
  }

  private static prepareHeaders(requestData: RequestData): Ajax.Headers {
    const headers: Ajax.Headers = {
      correlationId: requestData.clientInfo.correlationId,
      'X-Paysafe-Credentials': `Basic ${requestData.apiKey}`,
    };
    AjaxRequest.preparePaymentMethodHeaders(requestData, headers);

    return headers;
  }

  private static preparePaymentMethodHeaders(requestData: RequestData, headers: Ajax.Headers): void {
    if (requestData.clientInfo && requestData.clientInfo.paymentMethodHeaders) {
      headers['Payment-Method-Headers'] = JSON.stringify(requestData.clientInfo.paymentMethodHeaders);
    }
  }

  private static isStatusSuccessful(status: number): boolean {
    return HTTP_SUCCESS_CODES.indexOf(status) >= 0;
  }

  private static isStatusNoContent(status: number): boolean {
    return status === 204;
  }

  private static isCardsResponseValid(response: any): boolean {
    return response.threeDSecure || response.paymentToken;
  }
}

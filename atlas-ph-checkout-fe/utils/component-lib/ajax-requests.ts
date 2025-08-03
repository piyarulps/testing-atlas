import { Ajax } from "./ajax";
import { ClientInfo, CustomerVaultError } from "./exchange-models";

export const TOKENIZE_URI = "hosted/api/v1/tokenize";

export const AUTHENTICATE_URI = "hosted/api/v1/three-d-secure/authentications/";

export type RequestData = {
  apiKey: string
  clientInfo: ClientInfo
  body?: any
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
  226  // IM Used
];

interface IsResponseValidFn {
  (response: any): boolean;
}

export namespace AjaxRequest {
  export function send(url: string, requestData: RequestData, onError: ErrorListener, onSuccess: SuccessListener,
                       isResponseValid: IsResponseValidFn = isCardsResponseValid): void {
    let headers = prepareHeaders(requestData);
    headers["Content-Type"] = "application/json";
    requestData.body["clientInfo"] = requestData.clientInfo;

    Ajax.post(url, JSON.stringify(requestData.body), headers, (status, response) =>
        handleResponse(status, response, onError, onSuccess, isResponseValid));
  }

  export function get(url: string, requestData: RequestData, onError: ErrorListener, onSuccess: SuccessListener,
                      isResponseValid?: IsResponseValidFn): void {
    let headers = prepareHeaders(requestData);
    headers["X-App-Version"] = requestData.clientInfo.version;
    headers["invocationId"] = requestData.clientInfo.invocationId;

    Ajax.get(url, headers, (status, response) =>
        handleResponse(status, response, onError, onSuccess, isResponseValid));
  }

  function handleResponse(status: number, data: string, onError: ErrorListener, onSuccess: SuccessListener,
                          isResponseValid: IsResponseValidFn = () => { return true; } ): void {
    if (status === 0 && !data) {
      onError(undefined, undefined, status);
    } else {
      let response: any;
      try {
        response = JSON.parse(data);
      } catch (e) {
        // Error should be logged from the onError callback
      }

      if (isStatusSuccessful(status) && response && isResponseValid(response)) {
        onSuccess(response, status);
      } else if (response && response.error && response.error.code && response.error.message) {
        onError(response.error, undefined, status);
      } else {
        onError(undefined, data, status);
      }
    }
  }

  function prepareHeaders(requestData: RequestData): Ajax.Headers {
    let headers: Ajax.Headers = {
      "correlationId": requestData.clientInfo.correlationId,
      "X-Paysafe-Credentials": "Basic " + requestData.apiKey
    };
    preparePaymentMethodHeaders(requestData, headers);

    return headers;
  }

  function preparePaymentMethodHeaders(requestData: RequestData, headers: Ajax.Headers) {
    if (requestData.clientInfo && requestData.clientInfo.paymentMethodHeaders) {
      headers["Payment-Method-Headers"] = requestData.clientInfo.paymentMethodHeaders;
    }
  }

  function isStatusSuccessful(status: number): boolean {
    return HTTP_SUCCESS_CODES.indexOf(status) >= 0;
  }

  function isCardsResponseValid(response: any): boolean {
    return response.threeDSecure || response.paymentToken;
  }
}

import { context } from 'sdk/context';
import { VERSION } from 'common/meta-info';
import {
  AjaxRequest, CustomerVaultError, PAYSAFE_REQUEST, RequestData,
} from 'hosted-utils';

export type ErrorResponse = {
  error: CustomerVaultError;
  statusCode: number;
};

export namespace Http {
  export const BAD_REQUEST = 400;
  export const UNAUTHORIZED = 401;

  export function get(uri: string): Promise<any> {
    const url = context.environmentUrl + uri;
    const requestData = prepareRequestData();

    return new Promise<any>((resolve, reject) => {
      AjaxRequest.get(url, requestData, (error: CustomerVaultError, originalData: string, statusCode: number) => {
        const errorResponse: ErrorResponse = { error, statusCode };
        reject(errorResponse);
      }, (data: any) => {
        resolve(data);
      });
    });
  }

  export function post(uri: string, request: any): Promise<any> {
    const url = context.environmentUrl + uri;
    const requestData = prepareRequestData(request);

    return new Promise<any>((resolve, reject) => {
      AjaxRequest.send(url, requestData, (error: CustomerVaultError, originalData: string, statusCode: number) => {
        const errorResponse: ErrorResponse = { error, statusCode };
        reject(errorResponse);
      }, (data: any) => {
        resolve(data);
      }, () =>
        true);
    });
  }

  function prepareRequestData(requestBody?: any): RequestData {
    return {
      apiKey: context.apiKey,
      clientInfo: {
        correlationId: context.correlationId,
        invocationId: context.invocationId,
        version: VERSION,
        appName: PAYSAFE_REQUEST,
      },
      body: requestBody,
    };
  }
}

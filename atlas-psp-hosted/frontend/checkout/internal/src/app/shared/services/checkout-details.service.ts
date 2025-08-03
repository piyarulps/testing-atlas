import { AccountInformation } from 'common/communication-contract';
import { CheckoutDetailsResponse } from 'internal/src/app/shared/models/checkout-details-response';
import { constructLogDetails } from 'common/utilities';
import { Injectable } from '@angular/core';
import { PaymentMethod } from 'internal/src/app/shared/models/payment-method';
import {
  AjaxRequest,
  CustomerVaultError,
  LogDetails,
  Logger,
  LogMessage,
  PAYSAFE_CHECKOUT,
  RequestData,
} from 'hosted-utils';

const CHECKOUT_DETAILS_URI = 'checkout/api/v1/details';

@Injectable()
export class CheckoutDetailsService {
  private readonly HTTP_NOT_FOUND: number = 404;

  private FAILSAFE_PAYMENT_METHOD: PaymentMethod = { paymentMethod: 'cards' };

  public getCheckoutDetails(
    instanceId: string,
    apiKey: string,
    environment: string,
    currency: string,
    version: string,
    singleUseProfileToken: string,
    accounts: AccountInformation,
  ): Promise<CheckoutDetailsResponse> {
    const requestData: RequestData = this.getCheckoutRequestData(
      instanceId,
      apiKey,
      currency,
      version,
      singleUseProfileToken,
      accounts ? accounts.CC : undefined,
    );

    const timeBeforeSendingRequest: number = Date.now();
    const logDetails: LogDetails = constructLogDetails(instanceId, environment, apiKey, version);

    return new Promise<CheckoutDetailsResponse>(
      (
        resolve: (value?: CheckoutDetailsResponse | PromiseLike<CheckoutDetailsResponse>) => void,
        reject: (reason?: any) => void,
      ): void => {
        AjaxRequest.send(
          environment + CHECKOUT_DETAILS_URI,
          requestData,
          (errorResponse: CustomerVaultError, data: string, status: number) => {
            this.handleError(timeBeforeSendingRequest, status, logDetails, resolve, reject, errorResponse);
          },
          (response: CheckoutDetailsResponse) => {
            this.handleSuccess(timeBeforeSendingRequest, logDetails, resolve, response);
          },
          (response: any): boolean =>
            this.isResponseValid(response),
        );
      },
    );
  }

  private isResponseValid = (response: any): boolean => {
    const isValidResponse: boolean = response && response.paymentMethods;
    return isValidResponse;
  };

  private handleSuccess = (
    timeBeforeSendingRequest: number,
    logDetails: LogDetails,
    resolve: any,
    response: CheckoutDetailsResponse,
  ): void => {
    const timeElapsed: number = Date.now() - timeBeforeSendingRequest;
    Logger.log(LogMessage.createSuccessfulReceivingOfDetailsConfiguration(timeElapsed), logDetails);

    resolve(this.processSuccessfulDetailsResponse(response));
  };

  private handleError(
    timeBeforeSendingRequest: number,
    status: number,
    logDetails: LogDetails,
    resolve: any,
    reject: any,
    errorResponse: CustomerVaultError,
  ): void {
    if (status === this.HTTP_NOT_FOUND) {
      return this.handleSuccess(timeBeforeSendingRequest, logDetails, resolve, {
        paymentMethods: [],
        savedCards: [],
        threeDSecureV2Details: undefined,
      });
    }

    const timeElapsed: number = Date.now() - timeBeforeSendingRequest;

    Logger.log(LogMessage.createFailToReceiveDetails(timeElapsed), logDetails);
    reject(errorResponse);
  }

  private processSuccessfulDetailsResponse = (
    checkoutDetailsResponse: CheckoutDetailsResponse,
  ): CheckoutDetailsResponse => {
    if (!checkoutDetailsResponse) checkoutDetailsResponse = new CheckoutDetailsResponse();

    if (!checkoutDetailsResponse.paymentMethods || checkoutDetailsResponse.paymentMethods.length === 0) {
      checkoutDetailsResponse.paymentMethods = [this.FAILSAFE_PAYMENT_METHOD];
      return checkoutDetailsResponse;
    }

    checkoutDetailsResponse.paymentMethods = checkoutDetailsResponse.paymentMethods.map((method: PaymentMethod) => {
      method.paymentMethod = method.paymentMethod.toLocaleLowerCase();
      return method;
    });

    return checkoutDetailsResponse;
  };

  private getCheckoutRequestData = (
    instanceId: string,
    apiKey: string,
    currency: string,
    version: string,
    singleUseProfileToken: string,
    accountId: number,
  ): RequestData =>
    ({
      apiKey,
      clientInfo: {
        correlationId: instanceId,
        version,
        appName: PAYSAFE_CHECKOUT,
      },
      body: {
        currency,
        accountId,
        ...(singleUseProfileToken && { singleUseProfileToken }),
      },
    });
}

import { context } from 'sdk/context';
import { handleMerchantError } from 'sdk/merchant-error-handler';
import { log } from 'common/logger';
import { APPLEPAY, CanMakePaymentFunctionCallback } from 'sdk/public-api';
import {
  CustomerVaultError, HostedError, HostedErrorEntity, LogMessage,
} from 'hosted-utils';
import { ErrorResponse, Http } from 'sdk/http';

type ApplePaymentMethod = {
  merchantId: string;
  supportedCurrencies: string[];
};

type PaymentMethods = {
  applePay: ApplePaymentMethod;
};

type PaymentMethodsResponse = {
  error: CustomerVaultError;
  paymentMethods: PaymentMethods;
};

const PAYMENT_METHODS_URI = 'request/api/v1/paymentmethods';

class PaymentMethodsHandler {
  private paymentMethods: Promise<PaymentMethods> = null;

  loadPaymentMethods(): void {
    const timeBeforeSendingRequest = Date.now();
    this.paymentMethods = Http.get(PAYMENT_METHODS_URI)
      .then((body: PaymentMethodsResponse) => {
        log(LogMessage.createSuccessfulReceivingOfPaymentMethodConfiguration(Date.now() - timeBeforeSendingRequest));
        return body.paymentMethods;
      })
      .catch((error: ErrorResponse) => {
        log(LogMessage.createFailedToReceivePaymentMethodConfiguration(Date.now() - timeBeforeSendingRequest));
        if (error.statusCode === Http.BAD_REQUEST || error.statusCode === Http.UNAUTHORIZED) {
          return Promise.reject(HostedError.createInvalidApiKeyError());
        }
        return Promise.reject(HostedError.createFailedToLoadAvailablePaymentMethods());
      });
  }

  canMakePayment(callback: CanMakePaymentFunctionCallback): void {
    this.paymentMethods
      .then((methods: PaymentMethods) =>
        this.resolveApplePay(methods))
      .then((methods: string[]) => {
        callback(methods, null);
      })
      .catch((error) => {
        handleMerchantError(error);
        callback(null, error);
      });
  }

  private resolveApplePay(methods: PaymentMethods): Promise<string[]> {
    const { applePay } = methods;
    if (!applePay) {
      return Promise.reject(HostedError.createNoAvailablePaymentMethodsError());
    }

    if (applePay.supportedCurrencies.indexOf(context.options.currency) < 0) {
      return Promise.reject(
        HostedError.createCurrencyNotSupportedError(context.options.currency, applePay.supportedCurrencies),
      );
    }

    if ((window as any).ApplePaySession) {
      return ApplePaySession.canMakePaymentsWithActiveCard(applePay.merchantId)
        .then((available: boolean) =>
          (available
            ? Promise.resolve([APPLEPAY])
            : Promise.reject(HostedError.createNoBrowserSupportOrNoActiveCardError())))
        .catch((error) => {
          if (error instanceof HostedErrorEntity) {
            return Promise.reject(error);
          }
          return Promise.reject(HostedError.createInsecurePageError());
        });
    }
    return Promise.reject(HostedError.createNoBrowserSupportOrNoActiveCardError());
  }
}

const paymentMethodsHandler = new PaymentMethodsHandler();

export { paymentMethodsHandler };

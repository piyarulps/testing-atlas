import * as Logger from 'common/logger';
import * as MerchantErrorHandler from 'sdk/merchant-error-handler';
import * as Util from 'hosted-utils';
import { context } from 'sdk/context';
import { Http } from 'sdk/http';
import { matchError } from 'common/test-util';
import { Options } from 'sdk/public-api';
import { paymentMethodsHandler } from 'sdk/payment-methods-handler';

const PAYMENT_METHODS_RESPONSE = {
  paymentMethods: {
    applePay: {
      merchantId: '123',
      supportedCurrencies: ['USD', 'CAD'],
    },
  },
};

let ERROR_RESPONSE_INVALID_CREDENTIALS = {
  error: {
    code: '5279',
    message: 'Invalid credentials',
  },
  statusCode: 400,
};

const CONFIGURATION_SUCCESS_MESSAGE = 'Payment method configuration was successfully loaded for 50 ms';
const CONFIGURATION_FAILED_MESSAGE = 'Payment method configuration failed to load for 50 ms';

describe('Payment methods handler', () => {
  let httpGetSpy: jasmine.Spy;
  let dateNowSpy: jasmine.Spy;
  let loggerLogSpy: jasmine.Spy;
  let promiseRejectSpy: jasmine.Spy;
  let handleMerchantErrorSpy: jasmine.Spy;
  let options: Options;

  beforeEach(() => {
    httpGetSpy = spyOn(Http, 'get').and.returnValue(Promise.resolve(PAYMENT_METHODS_RESPONSE));
    dateNowSpy = spyOn(Date, 'now').and.returnValues(50, 100);
    loggerLogSpy = spyOn(Logger, 'log');
    promiseRejectSpy = spyOn(Promise, 'reject').and.callThrough();
    handleMerchantErrorSpy = spyOn(MerchantErrorHandler, 'handleMerchantError').and.stub();

    ERROR_RESPONSE_INVALID_CREDENTIALS = {
      error: {
        code: '5279',
        message: 'Invalid credentials',
      },
      statusCode: 400,
    };

    options = {
      amount: 1232,
      currency: 'USD',
      country: 'US',
      label: 'Label',
    };

    context.options = JSON.parse(JSON.stringify(options));
  });

  afterEach(() => {
    delete (window as any).ApplePaySession;
  });

  it('should log conversion message for successful loading of payment methods', (done: DoneFn) => {
    paymentMethodsHandler.loadPaymentMethods();

    loggerLogSpy.and.callFake((message: Util.LogMessageEntity) => {
      expect(httpGetSpy).toHaveBeenCalledWith('request/api/v1/paymentmethods');
      expect(message.type).toEqual(Util.LogType.CONVERSION);
      expect(message.message).toEqual(CONFIGURATION_SUCCESS_MESSAGE);
      done();
    });
  });

  [400, 401].forEach((statusCode) => {
    it('should result in error and log conversion message for failing to load payment methods', (done: DoneFn) => {
      ERROR_RESPONSE_INVALID_CREDENTIALS.statusCode = statusCode;
      httpGetSpy.and.returnValue(Promise.reject(ERROR_RESPONSE_INVALID_CREDENTIALS));

      paymentMethodsHandler.loadPaymentMethods();

      promiseRejectSpy.and.callFake((hostedError: Util.HostedErrorEntity) => {
        expect(dateNowSpy).toHaveBeenCalledTimes(2);
        expect(loggerLogSpy).toHaveBeenCalledWith(
          new Util.LogMessageEntity(Util.LogType.CONVERSION, CONFIGURATION_FAILED_MESSAGE),
        );
        matchError(hostedError, Util.HostedError.createInvalidApiKeyError());
        done();
      });
    });
  });

  it(
    'should result in FailedToLoadAvailablePaymentMethods error when status code is different from BAD_REQUEST'
      + 'and UNAUTHORIZED',
    (done: DoneFn) => {
      ERROR_RESPONSE_INVALID_CREDENTIALS.statusCode = 500;
      httpGetSpy.and.returnValue(Promise.reject(ERROR_RESPONSE_INVALID_CREDENTIALS));

      paymentMethodsHandler.loadPaymentMethods();

      promiseRejectSpy.and.callFake((hostedError: Util.HostedErrorEntity) => {
        expect(dateNowSpy).toHaveBeenCalledTimes(2);
        expect(loggerLogSpy).toHaveBeenCalledWith(
          new Util.LogMessageEntity(Util.LogType.CONVERSION, CONFIGURATION_FAILED_MESSAGE),
        );
        matchError(hostedError, Util.HostedError.createFailedToLoadAvailablePaymentMethods());
        done();
      });
    },
  );

  it('should invoke callback with error when there is no available payment methods', (done: DoneFn) => {
    const emptyPaymentMethodsResponse = JSON.parse(JSON.stringify(PAYMENT_METHODS_RESPONSE));
    emptyPaymentMethodsResponse.paymentMethods = [];
    httpGetSpy.and.returnValue(Promise.resolve(emptyPaymentMethodsResponse));
    paymentMethodsHandler.loadPaymentMethods();

    paymentMethodsHandler.canMakePayment((availablePaymentMethods, error) => {
      expect(availablePaymentMethods).toBeNull('Payment methods should be null');
      matchError(error, Util.HostedError.createNoAvailablePaymentMethodsError());
      done();
    });
  });

  it('should invoke callback with error when canMakePaymentsWithActiveCard return false', (done: DoneFn) => {
    paymentMethodsHandler.loadPaymentMethods();
    (window as any).ApplePaySession = {
      canMakePaymentsWithActiveCard: (): Promise<boolean> =>
        Promise.resolve(false),
    };

    paymentMethodsHandler.canMakePayment((availablePaymentMethods, error) => {
      expect(availablePaymentMethods).toBeNull('Payment methods should be null');
      matchError(error, Util.HostedError.createNoBrowserSupportOrNoActiveCardError());
      done();
    });
  });

  it('should invoke callback with available payment methods', (done: DoneFn) => {
    paymentMethodsHandler.loadPaymentMethods();
    (window as any).ApplePaySession = {
      canMakePaymentsWithActiveCard: (): Promise<boolean> =>
        Promise.resolve(true),
    };

    paymentMethodsHandler.canMakePayment((availablePaymentMethods, error) => {
      expect(handleMerchantErrorSpy).not.toHaveBeenCalled();
      expect(availablePaymentMethods).toEqual(['APPLEPAY']);
      expect(error).toBeNull('Error should be null');
      done();
    });
  });

  it('should invoke callback with error when ApplePaySession is not found in browser', (done: DoneFn) => {
    paymentMethodsHandler.loadPaymentMethods();

    paymentMethodsHandler.canMakePayment((availablePaymentMethods, error) => {
      expect(handleMerchantErrorSpy).toHaveBeenCalled();
      expect(availablePaymentMethods).toBeNull('Payment methods should be null');
      matchError(error, Util.HostedError.createNoBrowserSupportOrNoActiveCardError());
      done();
    });
  });

  it('should invoke callback with error when requested currency is not supported.', (done: DoneFn) => {
    const supportedCurrencies: string[] = ['CAD', 'JPN', 'EUR', 'GBP'];
    const paymentMethodsResponse = {
      paymentMethods: {
        applePay: {
          merchantId: '123',
          supportedCurrencies,
        },
      },
    };

    httpGetSpy.and.returnValue(Promise.resolve(paymentMethodsResponse));
    paymentMethodsHandler.loadPaymentMethods();

    paymentMethodsHandler.canMakePayment((availablePaymentMethods, error) => {
      expect(availablePaymentMethods).toBeNull('Payment methods should be null');
      matchError(error, Util.HostedError.createCurrencyNotSupportedError('USD', supportedCurrencies));
      done();
    });
  });

  it('should invoke callback with error when canMakePaymentsWithActiveCard throws error', (done: DoneFn) => {
    paymentMethodsHandler.loadPaymentMethods();
    (window as any).ApplePaySession = {
      canMakePaymentsWithActiveCard: (): Promise<void> =>
        Promise.reject('Trying to call an ApplePaySession API from an insecure document.'),
    };

    paymentMethodsHandler.canMakePayment((availablePaymentMethods, error) => {
      expect(availablePaymentMethods).toBeNull('Payment methods should be null');
      matchError(error, Util.HostedError.createInsecurePageError());
      done();
    });
  });
});

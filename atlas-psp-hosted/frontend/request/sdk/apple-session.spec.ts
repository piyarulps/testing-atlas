import * as Logger from 'common/logger';
import { ApplePayHelper } from 'sdk/apple-pay-helper';
import { appleSession } from 'sdk/apple-session';
import { Http } from 'sdk/http';
import { tokenizationHandler } from 'sdk/tokenization-handler';
import {
  HostedError, HostedErrorEntity, LogMessageEntity, LogType,
} from 'hosted-utils';

const VALIDATE_URI = 'request/api/v1/validate';
const DISPLAY_NAME = 'localhost';
const TOKEN = 'd23d2e';
const AUTHORIZED_EVENT: any = {
  payment: {
    token: TOKEN,
  },
};
const VALIDATION_URL = 'http://fake.com';
const VALIDATION_EVENT = {
  validationURL: VALIDATION_URL,
  stopPropagation: (): void => { /* empty function */ },
} as ApplePayJS.ApplePayValidateMerchantEvent;
const VALIDATION_REQUEST_BODY = {
  displayName: DISPLAY_NAME,
  domainName: 'localhost',
  validationUrl: VALIDATION_URL,
};
const GATEWAY_ERROR = {
  code: '1007',
  message: 'Gateway Error',
};
const INVALID_DOMAIN_NAME_ERROR_CODE = '9072';
const INVALID_DOMAIN_NAME_ERROR_MESSAGE = 'The domain name is not verified';
const INVALID_DOMAIN_NAME_ERROR = {
  code: INVALID_DOMAIN_NAME_ERROR_CODE,
  message: INVALID_DOMAIN_NAME_ERROR_MESSAGE,
};
const MERCHANT_SESSION = {
  epochTimestamp: 1520347502423,
  expiresAt: 1520354702423,
  merchantSessionIdentifier: 'SSH874CF9104C5490C8DB',
  nonce: '876fc64d',
  merchantIdentifier: '015275ABF03B19002B6CD35E69E6E9E3334BBA4A',
  domainName: 'd0bfffb1.ngrok.io',
  displayName: 'My Store',
  signature: '308006092a864886f70d01070',
};
const COMPLETED_VALIDATION_MESSAGE = 'Completed merchant session validation.';
const FAILED_VALIDATION_MESSAGE = 'Failed to complete merchant session validation.';

describe('Apple Session', () => {
  let applePaySession: any;

  let createApplePaySessionSpy: jasmine.Spy;
  let createApplePayPaymentRequestSpy: jasmine.Spy;
  let tokenizationHandlerTokenizeSpy: jasmine.Spy;
  let tokenizationHandlerTokenizationFailedSpy: jasmine.Spy;
  let httpPostSpy: jasmine.Spy;
  let loggerLogSpy: jasmine.Spy;

  beforeEach(() => {
    applePaySession = jasmine.createSpyObj('ApplePaySession', [
      'onvalidatemerchant',
      'onpaymentauthorized',
      'begin',
      'completePayment',
      'completeMerchantValidation',
    ]);
    createApplePaySessionSpy = spyOn(ApplePayHelper, 'createApplePaySession').and.returnValue(applePaySession);
    createApplePayPaymentRequestSpy = spyOn(ApplePayHelper, 'createApplePayPaymentRequest').and.stub();
    tokenizationHandlerTokenizeSpy = spyOn(tokenizationHandler, 'tokenize').and.stub();
    tokenizationHandlerTokenizationFailedSpy = spyOn(tokenizationHandler, 'tokenizationFailed').and.stub();
    httpPostSpy = spyOn(Http, 'post').and.stub();
    loggerLogSpy = spyOn(Logger, 'log').and.stub();
  });

  it('should invoke tokenize on paymentauthorized event', (done: DoneFn) => {
    applePaySession.begin.and.callFake(() => {
      expect(createApplePaySessionSpy).toHaveBeenCalled();
      applePaySession.onpaymentauthorized(AUTHORIZED_EVENT);
    });
    tokenizationHandlerTokenizeSpy.and.callFake((token: any) => {
      expect(token).toEqual({ token: TOKEN });
      done();
    });

    appleSession.handleSessionLifecycle(undefined);
  });

  it('should complete merchant validation when server returned merchant session', (done: DoneFn) => {
    httpPostSpy.and.returnValue(Promise.resolve(MERCHANT_SESSION));
    applePaySession.begin.and.callFake(() => {
      expect(createApplePaySessionSpy).toHaveBeenCalled();
      applePaySession.onvalidatemerchant(VALIDATION_EVENT);
    });
    applePaySession.completeMerchantValidation.and.callFake((merchantSession: any) => {
      expect(httpPostSpy).toHaveBeenCalledWith(VALIDATE_URI, VALIDATION_REQUEST_BODY);
      expect(merchantSession).toEqual(MERCHANT_SESSION);
      done();
    });

    appleSession.handleSessionLifecycle(undefined);
  });

  it('should invoke tokenizationFailed when server validation fails', (done: DoneFn) => {
    httpPostSpy.and.returnValue(Promise.reject({ error: GATEWAY_ERROR, statusCode: 400 }));
    applePaySession.begin.and.callFake(() => {
      expect(createApplePaySessionSpy).toHaveBeenCalled();
      applePaySession.onvalidatemerchant(VALIDATION_EVENT);
    });
    applePaySession.completeMerchantValidation.and.callFake((merchantSession: any) => {
      expect(httpPostSpy).toHaveBeenCalledWith(VALIDATE_URI, VALIDATION_REQUEST_BODY);
      expect(merchantSession).toEqual({});
    });
    tokenizationHandlerTokenizationFailedSpy.and.callFake((error: HostedErrorEntity) => {
      expect(httpPostSpy).toHaveBeenCalledWith(VALIDATE_URI, VALIDATION_REQUEST_BODY);
      expect(error).toEqual(HostedError.createAppleMerchantValidationError());
      done();
    });

    appleSession.handleSessionLifecycle(undefined);
  });

  it('should invoke tokenizationFailed with invalid domain error', (done: DoneFn) => {
    httpPostSpy.and.returnValue(Promise.reject({ error: INVALID_DOMAIN_NAME_ERROR, statusCode: 400 }));
    applePaySession.begin.and.callFake(() => {
      expect(createApplePaySessionSpy).toHaveBeenCalled();
      applePaySession.onvalidatemerchant(VALIDATION_EVENT);
    });
    applePaySession.completeMerchantValidation.and.callFake((merchantSession: any) => {
      expect(httpPostSpy).toHaveBeenCalledWith(VALIDATE_URI, VALIDATION_REQUEST_BODY);
      expect(merchantSession).toEqual({});
    });
    tokenizationHandlerTokenizationFailedSpy.and.callFake((error: HostedErrorEntity) => {
      expect(httpPostSpy).toHaveBeenCalledWith(VALIDATE_URI, VALIDATION_REQUEST_BODY);
      expect(error).toEqual(new HostedErrorEntity(INVALID_DOMAIN_NAME_ERROR_CODE, INVALID_DOMAIN_NAME_ERROR_MESSAGE));
      done();
    });

    appleSession.handleSessionLifecycle(undefined);
  });

  it('should complete payment with correct status', (done: DoneFn) => {
    (window as any).ApplePaySession = {
      STATUS_SUCCESS: 0,
    };
    applePaySession.completePayment.and.callFake((status: number) => {
      expect(status).toEqual(ApplePaySession.STATUS_SUCCESS);
      done();
    });
    applePaySession.begin.and.callFake(() => {
      appleSession.completePayment(ApplePaySession.STATUS_SUCCESS);
    });

    appleSession.handleSessionLifecycle(undefined);
  });

  it('should log conversion message for completed merchant validation', (done: DoneFn) => {
    httpPostSpy.and.returnValue(Promise.resolve(MERCHANT_SESSION));
    loggerLogSpy.and.callFake((message: LogMessageEntity) => {
      expect(message.type).toEqual(LogType.CONVERSION);
      expect(message.message).toEqual(COMPLETED_VALIDATION_MESSAGE);
      done();
    });
    applePaySession.begin.and.callFake(() => {
      expect(createApplePaySessionSpy).toHaveBeenCalled();
      applePaySession.onvalidatemerchant(VALIDATION_EVENT);
    });

    appleSession.handleSessionLifecycle(undefined);
  });

  it('should log conversion message for failed merchant validation', (done: DoneFn) => {
    httpPostSpy.and.returnValue(Promise.reject({ error: GATEWAY_ERROR, statusCode: 400 }));
    loggerLogSpy.and.callFake((message: LogMessageEntity) => {
      expect(message.type).toEqual(LogType.CONVERSION);
      expect(message.message).toEqual(FAILED_VALIDATION_MESSAGE);
      done();
    });
    applePaySession.begin.and.callFake(() => {
      expect(createApplePaySessionSpy).toHaveBeenCalled();
      applePaySession.onvalidatemerchant(VALIDATION_EVENT);
    });

    appleSession.handleSessionLifecycle(undefined);
  });

  it('should invoke createApplePayPaymentRequest with supportedNetworks', () => {
    const SUPPORTED_NETWORKS = ['VISA', 'MASTERCARD'];
    appleSession.handleSessionLifecycle(SUPPORTED_NETWORKS);
    expect(createApplePayPaymentRequestSpy).toHaveBeenCalledWith(SUPPORTED_NETWORKS);
  });
});

import * as Logger from 'common/logger';
import * as MerchantErrorHandler from 'sdk/merchant-error-handler';
import { appleSession } from 'sdk/apple-session';
import { Http } from 'sdk/http';
import { matchError } from 'common/test-util';
import { tokenizationHandler } from 'sdk/tokenization-handler';
import {
  APPLEPAY,
  ContactAddress,
  OnTokenizationFunctionCallback,
  TokenizationEvent,
  TokenizationResult,
} from 'sdk/public-api';
import {
  BasicValidation, HostedError, HostedErrorEntity, LogMessage,
} from 'hosted-utils';

const PAYMENT_TOKEN = '1234567890';
const LAST_CARD_DIGITS = '1234';
const INVALID_TOKEN_ERROR = {
  code: '9083',
  message: 'Apple Pay card data tokenization failed.',
  description: 'There was a problem while decrypting Apple Pay card data.',
};
const CUSTOMER_VAULT_ERROR = {
  code: '5275',
  message: 'The authentication credentials provided with the request have expired.',
};

const APPLE_PAY_PAYMENT_METHOD = {
  displayName: `Visa ${LAST_CARD_DIGITS}`,
  network: 'Visa',
  type: 'debit',
  paymentPass: null as any,
};

const APPLE_PAY_CONTACT_ADDRESS = {
  emailAddress: 'asda@asd.com',
  familyName: 'Ivanov',
  givenName: 'Vancho',
  phoneNumber: '123456789',
  addressLines: ['Poduyane', '123'],
  locality: 'Sofia',
  administrativeArea: 'Sofia',
  postalCode: '1234',
  country: 'Bulgaria',
  countryCode: 'BG',
};

const PAYSAFE_CONTACT_ADDRESS: ContactAddress = {
  administrativeArea: APPLE_PAY_CONTACT_ADDRESS.administrativeArea,
  addressLines: APPLE_PAY_CONTACT_ADDRESS.addressLines,
  postalCode: APPLE_PAY_CONTACT_ADDRESS.postalCode,
  phoneNumber: APPLE_PAY_CONTACT_ADDRESS.phoneNumber,
  name: `${APPLE_PAY_CONTACT_ADDRESS.givenName} ${APPLE_PAY_CONTACT_ADDRESS.familyName}`,
  locality: APPLE_PAY_CONTACT_ADDRESS.locality,
  email: APPLE_PAY_CONTACT_ADDRESS.emailAddress,
  countryCode: APPLE_PAY_CONTACT_ADDRESS.countryCode,
};

const APPLE_PAY_PAYMENT_DATA = {
  version: 'EC_v1',
  data: 'DATA HASH',
  signature: 'SIGNATURE HASH',
  header: {
    ephemeralPublicKey: 'EPHEMERAL PUBLIC KEY',
    publicKeyHash: 'PUBLIC KEY HASH',
    transactionId: 'TRANSACTION ID',
  },
};

let APPLE_PAY_PAYMENT = {
  token: {
    paymentData: APPLE_PAY_PAYMENT_DATA,
    paymentMethod: APPLE_PAY_PAYMENT_METHOD,
    transactionIdentifier: null as any,
  },
  billingContact: APPLE_PAY_CONTACT_ADDRESS,
  shippingContact: APPLE_PAY_CONTACT_ADDRESS,
};

const EXPECTED_TOKENIZATION_RESULT: TokenizationResult = {
  paymentMethod: APPLEPAY,
  token: PAYMENT_TOKEN,
  billingContact: PAYSAFE_CONTACT_ADDRESS,
  shippingContact: PAYSAFE_CONTACT_ADDRESS,
  card: {
    type: APPLE_PAY_PAYMENT_METHOD.type,
    network: APPLE_PAY_PAYMENT_METHOD.network,
    lastDigits: LAST_CARD_DIGITS,
  },
};

describe('TokenizationHandler onTokenization', () => {
  let httpPostSpy: jasmine.Spy;
  let logSpy: jasmine.Spy;
  let appleSessionCompletePaymentSpy: jasmine.Spy;
  let handleMerchantErrorSpy: jasmine.Spy;

  beforeEach(() => {
    APPLE_PAY_PAYMENT = {
      token: {
        paymentData: APPLE_PAY_PAYMENT_DATA,
        paymentMethod: APPLE_PAY_PAYMENT_METHOD,
        transactionIdentifier: null as any,
      },
      billingContact: APPLE_PAY_CONTACT_ADDRESS,
      shippingContact: APPLE_PAY_CONTACT_ADDRESS,
    };
    (window as any).ApplePaySession = {
      STATUS_SUCCESS: 0,
      STATUS_FAILURE: 1,
    };
    httpPostSpy = spyOn(Http, 'post').and.stub();
    logSpy = spyOn(Logger, 'log').and.stub();
    appleSessionCompletePaymentSpy = spyOn(appleSession, 'completePayment').and.stub();
    handleMerchantErrorSpy = spyOn(MerchantErrorHandler, 'handleMerchantError').and.stub();
  });

  it('should invoke callback with a tokenization event containing full payment data', (done: DoneFn) => {
    httpPostSpy.and.returnValue(Promise.resolve({ paymentToken: PAYMENT_TOKEN }));
    tokenizationHandler.setOnTokenizationCallback((tokenizationEvent: TokenizationEvent, error: HostedErrorEntity) => {
      expect(handleMerchantErrorSpy).not.toHaveBeenCalled();
      expect(tokenizationEvent.showFailure).toEqual(jasmine.any(Function));
      expect(tokenizationEvent.showSuccess).toEqual(jasmine.any(Function));
      expect(tokenizationEvent.result).toEqual(EXPECTED_TOKENIZATION_RESULT);
      expect(logSpy).toHaveBeenCalledTimes(2);
      expect(logSpy).toHaveBeenCalledWith(LogMessage.createTokenizeFunctionCallMessage());
      expect(logSpy).toHaveBeenCalledWith(LogMessage.createReceivedTokenMessage());
      expect(error).toBeNull();
      expect(appleSessionCompletePaymentSpy).not.toHaveBeenCalled();
      done();
    });
    tokenizationHandler.tokenize(APPLE_PAY_PAYMENT);
  });

  it('should invoke callback with a tokenization event containing only present payment data', () => {
    httpPostSpy.and.returnValue(Promise.resolve({ paymentToken: PAYMENT_TOKEN }));

    delete EXPECTED_TOKENIZATION_RESULT.billingContact;
    tokenizationHandler.setOnTokenizationCallback((tokenizationEvent: TokenizationEvent, error: HostedErrorEntity) => {
      expect(tokenizationEvent.showFailure).toEqual(jasmine.any(Function));
      expect(tokenizationEvent.showSuccess).toEqual(jasmine.any(Function));
      expect(tokenizationEvent.result).toEqual(EXPECTED_TOKENIZATION_RESULT);
      expect(error).toBeNull();
    });
    delete APPLE_PAY_PAYMENT.billingContact;
    tokenizationHandler.tokenize(APPLE_PAY_PAYMENT);

    delete EXPECTED_TOKENIZATION_RESULT.shippingContact;
    tokenizationHandler.setOnTokenizationCallback((tokenizationEvent: TokenizationEvent, error: HostedErrorEntity) => {
      expect(tokenizationEvent.showFailure).toEqual(jasmine.any(Function));
      expect(tokenizationEvent.showSuccess).toEqual(jasmine.any(Function));
      expect(tokenizationEvent.result).toEqual(EXPECTED_TOKENIZATION_RESULT);
      expect(error).toBeNull();
    });
    delete APPLE_PAY_PAYMENT.shippingContact;
    tokenizationHandler.tokenize(APPLE_PAY_PAYMENT);
  });

  it('should return no response from server error', (done: DoneFn) => {
    httpPostSpy.and.returnValue(Promise.reject({ error: null, statusCode: 0 }));
    tokenizationHandler.setOnTokenizationCallback((tokenizationEvent: TokenizationEvent, error: HostedErrorEntity) => {
      expect(handleMerchantErrorSpy).toHaveBeenCalled();
      expect(tokenizationEvent).toBeNull();
      matchError(error, HostedError.createNoResponseFromServerError());
      expect(appleSessionCompletePaymentSpy).toHaveBeenCalledWith(ApplePaySession.STATUS_FAILURE);
      done();
    });
    tokenizationHandler.tokenize(APPLE_PAY_PAYMENT);
  });

  it('should return unparseable payment data error', (done: DoneFn) => {
    httpPostSpy.and.returnValue(Promise.reject({ error: INVALID_TOKEN_ERROR, statusCode: 400 }));
    tokenizationHandler.setOnTokenizationCallback((tokenizationEvent: TokenizationEvent, error: HostedErrorEntity) => {
      expect(tokenizationEvent).toBeNull();
      matchError(error, HostedError.createUnparseablePaymentDataError());
      expect(appleSessionCompletePaymentSpy).toHaveBeenCalledWith(ApplePaySession.STATUS_FAILURE);
      done();
    });
    tokenizationHandler.tokenize(APPLE_PAY_PAYMENT);
  });

  it('should return customer vault error', (done: DoneFn) => {
    httpPostSpy.and.returnValue(Promise.reject({ error: CUSTOMER_VAULT_ERROR, statusCode: 400 }));
    tokenizationHandler.setOnTokenizationCallback((tokenizationEvent: TokenizationEvent, error: HostedErrorEntity) => {
      expect(tokenizationEvent).toBeNull();
      matchError(error, HostedError.createCustomerVaultError(CUSTOMER_VAULT_ERROR.code, CUSTOMER_VAULT_ERROR.message));
      expect(appleSessionCompletePaymentSpy).toHaveBeenCalledWith(ApplePaySession.STATUS_FAILURE);
      done();
    });
    tokenizationHandler.tokenize(APPLE_PAY_PAYMENT);
  });

  it('should invoke callback when tokenizationFailed is invoked', (done: DoneFn) => {
    tokenizationHandler.setOnTokenizationCallback((tokenizationEvent: TokenizationEvent, error: HostedErrorEntity) => {
      expect(tokenizationEvent).toBeNull();
      matchError(error, HostedError.createInvalidCloseCallbackError());
      done();
    });
    tokenizationHandler.tokenizationFailed(HostedError.createInvalidCloseCallbackError());
  });

  it('should invoke completePayment with success status when showSuccess is invoked', (done: DoneFn) => {
    httpPostSpy.and.returnValue(Promise.resolve({ paymentToken: PAYMENT_TOKEN }));
    appleSessionCompletePaymentSpy.and.callFake((status: number) => {
      expect(status).toEqual(ApplePaySession.STATUS_SUCCESS);
      done();
    });
    tokenizationHandler.setOnTokenizationCallback((tokenizationEvent: TokenizationEvent) => {
      tokenizationEvent.showSuccess();
    });
    tokenizationHandler.tokenize(APPLE_PAY_PAYMENT);
  });

  it('should invoke completePayment with failure status when showFailure is invoked', (done: DoneFn) => {
    httpPostSpy.and.returnValue(Promise.resolve({ paymentToken: PAYMENT_TOKEN }));
    appleSessionCompletePaymentSpy.and.callFake((status: number) => {
      expect(status).toEqual(ApplePaySession.STATUS_FAILURE);
      done();
    });
    tokenizationHandler.setOnTokenizationCallback((tokenizationEvent: TokenizationEvent) => {
      tokenizationEvent.showFailure();
    });
    tokenizationHandler.tokenize(APPLE_PAY_PAYMENT);
  });

  it('should add all Apple Pay Token properties on tokenization', () => {
    httpPostSpy.and.returnValue(Promise.resolve({ paymentToken: PAYMENT_TOKEN }));

    tokenizationHandler.tokenize(APPLE_PAY_PAYMENT);

    const request = httpPostSpy.calls.argsFor(0)[1];
    expect(request.applePayPaymentToken).toEqual(jasmine.objectContaining({
      paymentData: APPLE_PAY_PAYMENT_DATA,
      paymentMethod: APPLE_PAY_PAYMENT_METHOD,
      transactionIdentifier: null as any,
    }));
  });
});

describe('TokenizationHandler isTokenizationCallbackSet', () => {
  let isProvidedSpy: jasmine.Spy;

  beforeEach(() => {
    isProvidedSpy = spyOn(BasicValidation, 'isProvided').and.callThrough();
  });

  it('should return false if tokenization callback was not set', () => {
    tokenizationHandler.setOnTokenizationCallback(undefined);
    expect(tokenizationHandler.isTokenizationCallbackSet()).toBeFalsy();
    expect(isProvidedSpy).toHaveBeenCalledWith(undefined);
  });

  it('should return true if tokenization callback was set', () => {
    const tokenizationCallback = {};
    tokenizationHandler.setOnTokenizationCallback(tokenizationCallback as OnTokenizationFunctionCallback);
    expect(tokenizationHandler.isTokenizationCallbackSet()).toBeTruthy();
    expect(isProvidedSpy).toHaveBeenCalledWith(tokenizationCallback);
  });
});

/* eslint-disable no-loop-func */
import { ErrorHandler } from 'component-lib/3-d-secure-v2/error-handler';
import { ThreeDsV2Details } from 'component-lib/exchange-models';
import { TokenizationHandler } from 'component-lib/3-d-secure-v2/tokenization-handler';
import { AjaxRequest, RequestData } from 'component-lib/ajax-requests';

describe('Tokenization handler', () => {
  const API_KEY = 'apiKeyTest';
  const ENVIRONMENT_URL = 'http://example.com/';
  const DEVICE_FINGERPRINTING_ID = '49def67a-ed34-41bd-a665-304d316ae04a';
  const CLIENT_INFO = {
    correlationId: 'abb23442-4782-11e7-a919-92ebcb67fe33',
    version: '1.9.9',
    invocationId: 'invocationId123',
    appName: 'paysafe.checkout',
  };
  const TOKENIZE_REQUEST = {
    card: {
      cardNum: '11111111111111',
      cardExpiry: {
        month: '10',
        year: '2020',
      },
      cvv: '123',
      holderName: 'john smith',
    },
    threeDSecure: {
      amount: 100,
      currency: 'USD',
      accountId: 123456,
      merchantUrl: 'http://test.com',
    },
  };

  let details: ThreeDsV2Details;

  let ajaxRequestSendSpy: jasmine.Spy;
  let errorHandlerHandleBackendError: jasmine.Spy;

  beforeEach(() => {
    ajaxRequestSendSpy = spyOn(AjaxRequest, 'send').and.stub();
    errorHandlerHandleBackendError = spyOn(ErrorHandler, 'handleBackendError').and.callFake((error: any) =>
      error);
    details = JSON.parse(
      JSON.stringify({
        tokenizeRequest: TOKENIZE_REQUEST,
        threeDsV2Config: null,
        apiKey: API_KEY,
        environment: ENVIRONMENT_URL,
        clientInfo: CLIENT_INFO,
      }),
    );
  });

  it('should invoke ajax handler with correct request body when tokenize without threeDS', () => {
    const expectedTokenizeRequest = JSON.parse(JSON.stringify(TOKENIZE_REQUEST));
    delete expectedTokenizeRequest.threeDSecure;
    expectedTokenizeRequest.useThreeDSecureVersion2 = true;
    const expectedData: RequestData = {
      apiKey: API_KEY,
      clientInfo: CLIENT_INFO,
      body: expectedTokenizeRequest,
    };

    TokenizationHandler.tokenizeWithoutThreeDS(details);

    expect(ajaxRequestSendSpy).toHaveBeenCalledWith(
      jasmine.any(String),
      expectedData,
      jasmine.any(Function),
      jasmine.any(Function),
    );
  });

  it('should invoke ajax handler with correct request body when tokenizing saved card without threeDS', () => {
    const expectedTokenizeRequest = JSON.parse(JSON.stringify(TOKENIZE_REQUEST));
    delete expectedTokenizeRequest.threeDSecure;
    expectedTokenizeRequest.useThreeDSecureVersion2 = true;
    const expectedData: RequestData = {
      apiKey: API_KEY,
      clientInfo: CLIENT_INFO,
      body: expectedTokenizeRequest,
    };

    TokenizationHandler.tokenizeSavedCardWithoutThreeDS(details);

    expect(ajaxRequestSendSpy).toHaveBeenCalledWith(
      `${ENVIRONMENT_URL}checkout/api/v1/card/tokenize`,
      expectedData,
      jasmine.any(Function),
      jasmine.any(Function),
    );
  });

  it('should invoke ajax handler with correct request body when tokenize with threeDS', () => {
    const expectedTokenizeRequest = JSON.parse(JSON.stringify(TOKENIZE_REQUEST));
    expectedTokenizeRequest.threeDSecure.deviceFingerprintingId = DEVICE_FINGERPRINTING_ID;
    const expectedData: RequestData = {
      apiKey: API_KEY,
      clientInfo: CLIENT_INFO,
      body: expectedTokenizeRequest,
    };

    TokenizationHandler.tokenizeWithThreeDS(details, DEVICE_FINGERPRINTING_ID);

    expect(ajaxRequestSendSpy).toHaveBeenCalledWith(
      jasmine.any(String),
      expectedData,
      jasmine.any(Function),
      jasmine.any(Function),
    );
  });

  it('should invoke ajax handler with correct request body when tokenizing saved card with threeDS', () => {
    const expectedTokenizeRequest = JSON.parse(JSON.stringify(TOKENIZE_REQUEST));
    expectedTokenizeRequest.threeDSecure.deviceFingerprintingId = DEVICE_FINGERPRINTING_ID;
    const expectedData: RequestData = {
      apiKey: API_KEY,
      clientInfo: CLIENT_INFO,
      body: expectedTokenizeRequest,
    };

    TokenizationHandler.tokenizeSavedCardWithThreeDS(details, DEVICE_FINGERPRINTING_ID);

    expect(ajaxRequestSendSpy).toHaveBeenCalledWith(
      `${ENVIRONMENT_URL}checkout/api/v1/card/three-d-secure/tokenize`,
      expectedData,
      jasmine.any(Function),
      jasmine.any(Function),
    );
  });

  for (const context of [
    { appName: 'paysafe.checkout', path: 'checkout/' },
    { appName: 'paysafe.js', path: 'js/' },
  ]) {
    it(`should invoke ajax handler with correct url for ${context.appName} without threeDS`, () => {
      details.clientInfo.appName = context.appName;
      const expectedUrl = `${ENVIRONMENT_URL + context.path}api/v1/tokenize`;

      TokenizationHandler.tokenizeWithoutThreeDS(details);

      expect(ajaxRequestSendSpy).toHaveBeenCalledWith(
        expectedUrl,
        jasmine.any(Object),
        jasmine.any(Function),
        jasmine.any(Function),
      );
    });
  }

  for (const context of [
    { appName: 'paysafe.checkout', path: 'checkout/' },
    { appName: 'paysafe.js', path: 'js/' },
  ]) {
    it(`should invoke ajax handler with correct url for ${context.appName} saved cards without threeDS`, () => {
      details.clientInfo.appName = context.appName;
      const expectedUrl = `${ENVIRONMENT_URL + context.path}api/v1/card/tokenize`;

      TokenizationHandler.tokenizeSavedCardWithoutThreeDS(details);

      expect(ajaxRequestSendSpy).toHaveBeenCalledWith(
        expectedUrl,
        jasmine.any(Object),
        jasmine.any(Function),
        jasmine.any(Function),
      );
    });
  }

  for (const context of [
    { appName: 'paysafe.checkout', path: 'checkout/' },
    { appName: 'paysafe.js', path: 'js/' },
  ]) {
    it(`should invoke ajax handler with correct url for ${context.appName} with threeDS`, () => {
      details.clientInfo.appName = context.appName;
      const expectedUrl = `${ENVIRONMENT_URL + context.path}api/v1/three-d-secure/tokenize`;

      TokenizationHandler.tokenizeWithThreeDS(details, DEVICE_FINGERPRINTING_ID);

      expect(ajaxRequestSendSpy).toHaveBeenCalledWith(
        expectedUrl,
        jasmine.any(Object),
        jasmine.any(Function),
        jasmine.any(Function),
      );
    });
  }

  for (const context of [
    { appName: 'paysafe.checkout', path: 'checkout/' },
    { appName: 'paysafe.js', path: 'js/' },
  ]) {
    it(`should invoke ajax handler with correct url for ${context.appName} with threeDS`, () => {
      details.clientInfo.appName = context.appName;
      const expectedUrl = `${ENVIRONMENT_URL + context.path}api/v1/card/three-d-secure/tokenize`;

      TokenizationHandler.tokenizeSavedCardWithThreeDS(details, DEVICE_FINGERPRINTING_ID);

      expect(ajaxRequestSendSpy).toHaveBeenCalledWith(
        expectedUrl,
        jasmine.any(Object),
        jasmine.any(Function),
        jasmine.any(Function),
      );
    });
  }

  it('should result in success with token when tokenize without threeDS', (done: DoneFn) => {
    const expectedResponse = {
      paymentToken: 'dasf432erfw',
    };
    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function, onSuccess: Function) => {
      onSuccess(expectedResponse);
    });

    TokenizationHandler.tokenizeWithoutThreeDS(details)
      .then((paymentToken) => {
        expect(paymentToken).toEqual(expectedResponse.paymentToken);
        done();
      })
      .catch(() => {
        done.fail('Payment token should be returned.');
      });
  });

  it('should result in success with tokenizeReponse when tokenize with threeDS', (done: DoneFn) => {
    const expectedResponse = {
      paymentToken: 'dasf432erfw',
    };
    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function, onSuccess: Function) => {
      onSuccess(expectedResponse);
    });

    TokenizationHandler.tokenizeWithThreeDS(details, DEVICE_FINGERPRINTING_ID)
      .then((tokenizeReponse) => {
        expect(tokenizeReponse).toEqual(expectedResponse);
        done();
      })
      .catch(() => {
        done.fail('TokenizeResponse should be returned.');
      });
  });

  it('should result in failure with error when tokenize without threeDS', (done: DoneFn) => {
    const expectedError = {
      customerVaultError: {
        code: '5068',
        message: 'Invalid expiry month',
      },
      originalData: 'Test Data',
      status: 400,
    };
    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function) => {
      onError(expectedError.customerVaultError, expectedError.originalData, expectedError.status);
    });

    TokenizationHandler.tokenizeWithoutThreeDS(details)
      .then(() => {
        done.fail('Error should be thrown.');
      })
      .catch((errorResponse) => {
        expect(errorHandlerHandleBackendError).not.toHaveBeenCalled();
        expect(errorResponse).toEqual(expectedError);
        done();
      });
  });

  it('should result in failure with error when tokenize with threeDS', (done: DoneFn) => {
    const expectedError = {
      code: '5068',
      message: 'Invalid expiry month',
    };
    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function) => {
      onError(expectedError, JSON.stringify(expectedError), 400);
    });

    TokenizationHandler.tokenizeWithThreeDS(details, DEVICE_FINGERPRINTING_ID)
      .then(() => {
        done.fail('Error should be thrown.');
      })
      .catch((errorResponse) => {
        expect(errorHandlerHandleBackendError).toHaveBeenCalled();
        expect(errorResponse).toEqual(expectedError);
        done();
      });
  });
});

/* eslint-disable no-loop-func */
import { ErrorHandler } from 'component-lib/3-d-secure-v2/error-handler';
import { AjaxRequest, RequestData } from 'component-lib/ajax-requests';
import { AuthenticationHandler, AuthenticationV2Details } from 'component-lib/3-d-secure-v2/authentication-handler';

describe('Authentication handler', () => {
  const API_KEY = 'apiKeyTest';
  const ENVIRONMENT_URL = 'http://example.com/';
  const CLIENT_INFO = {
    correlationId: 'abb23442-4782-11e7-a919-92ebcb67fe33',
    version: '1.9.9',
    invocationId: 'invocationId123',
    appName: 'paysafe.checkout',
  };

  const AUTHENTICATION_V2 = {
    card: {
      cardNum: '4111111111111111',
      cardExpiry: {
        month: '10',
        year: '2020',
      },
      cvv: '123',
      holderName: 'Jack Sparrow',
    },
    threeDSecureAuthentication: {
      accountId: 12345,
      authenticationId: 'acc23442-1786-11e7-b919-92ebcb67fe33',
    },
  };

  let details: AuthenticationV2Details;

  let ajaxRequestSendSpy: jasmine.Spy;
  let errorHandlerHandleBackendError: jasmine.Spy;

  beforeEach(() => {
    ajaxRequestSendSpy = spyOn(AjaxRequest, 'send').and.stub();
    errorHandlerHandleBackendError = spyOn(ErrorHandler, 'handleBackendError').and.callFake((error: any) =>
      error);
    details = JSON.parse(
      JSON.stringify({
        apiKey: API_KEY,
        environmentUrl: ENVIRONMENT_URL,
        clientInfo: CLIENT_INFO,
        authenticationRequest: AUTHENTICATION_V2,
      }),
    );
  });

  it('should invoke ajax handler with correct request body', () => {
    const expectedData: RequestData = {
      apiKey: API_KEY,
      clientInfo: CLIENT_INFO,
      body: AUTHENTICATION_V2,
    };

    AuthenticationHandler.authenticate(details);

    expect(ajaxRequestSendSpy).toHaveBeenCalledWith(
      jasmine.any(String),
      expectedData,
      jasmine.any(Function),
      jasmine.any(Function),
    );
  });

  for (const context of [
    { appName: 'paysafe.checkout', path: 'checkout/' },
    { appName: 'paysafe.js', path: 'js/' },
  ]) {
    it(`should invoke ajax handler with correct url for ${context.appName}`, () => {
      details.clientInfo.appName = context.appName;
      const expectedUrl = `${ENVIRONMENT_URL + context.path}api/v1/three-d-secure/authentications`;

      AuthenticationHandler.authenticate(details);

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
    it(`should invoke ajax handler with correct url for ${context.appName}`, () => {
      details.clientInfo.appName = context.appName;
      const expectedUrl = `${ENVIRONMENT_URL + context.path}api/v1/card/three-d-secure/authentications`;

      AuthenticationHandler.authenticateSavedCard(details);

      expect(ajaxRequestSendSpy).toHaveBeenCalledWith(
        expectedUrl,
        jasmine.any(Object),
        jasmine.any(Function),
        jasmine.any(Function),
      );
    });
  }

  it('should result in success with token', (done: DoneFn) => {
    const expectedResult = {
      paymentToken: 'dasf432erfw',
    };
    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function, onSuccess: Function) => {
      onSuccess(expectedResult);
    });

    AuthenticationHandler.authenticate(details)
      .then((paymentToken) => {
        expect(paymentToken).toEqual(expectedResult.paymentToken);
        done();
      })
      .catch(() => {
        done.fail('Payment token should be returned.');
      });
  });

  it('should result in failure with error', (done: DoneFn) => {
    const expectedError = {
      code: '5068',
      message: 'Invalid expiry month',
    };
    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function) => {
      onError(expectedError, JSON.stringify(expectedError), 400);
    });

    AuthenticationHandler.authenticate(details)
      .then(() => {
        done.fail('Error should be thrown.');
      })
      .catch((error) => {
        expect(errorHandlerHandleBackendError).toHaveBeenCalled();
        expect(error).toEqual(expectedError);
        done();
      });
  });
});

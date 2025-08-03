import { AjaxHandler } from 'common/ajax-handler';
import { AuthenticationRequestMessage } from 'common/messages/authentication-request';
import { AuthenticationResultMessage } from 'common/messages/authentication-result';
import { fieldInfo } from 'internal/field-info';
import { instanceContext } from 'common/instance-context';
import { RequestFactory } from 'internal/internal-handlers';
import { ThreeDSAuthentication } from 'internal/tokenization/threeds-authentication';
import {
  AjaxRequest, BasicRequest, HostedErrorEntity, RequestData,
} from 'hosted-utils';

describe('[UNIT TEST] Three DS authentication.', () => {
  const CORRELATION_ID = 'correlationId12345';
  const INVOCATION_ID = 'invocationId12345';

  const CLIENT_INFO = {
    correlationId: CORRELATION_ID,
    version: '$VERSION$',
    invocationId: INVOCATION_ID,
    appName: 'paysafe.js',
  };

  const REQUEST: BasicRequest = {
    card: {
      cardNum: '4100111122223333',
      cardExpiry: {
        month: '12',
        year: '2020',
      },
      cvv: '123',
    },
  };

  const INSTANCE_CONTEXT = {
    environmentUrl: 'https://three-ds-authentication.com/',
    assetUrl: 'asset-url',
    apiKey: 'three-ds-apiKey',
    hasExpiryDate: false,
  };

  const AUTHENTICATION_MESSAGE: AuthenticationRequestMessage = {
    paRes: 'three-ds-paRes',
    enrollmentId: 'three-ds-enrollmentId',
    accountId: 975432455,
    invocationId: INVOCATION_ID,
    holderName: undefined,
    country: undefined,
    zip: undefined,
    state: undefined,
    city: undefined,
    street: undefined,
    street2: undefined,
  };

  let ajaxRequestSendSpy: jasmine.Spy;
  let ajaxHandlerHandleErrorSpy: jasmine.Spy;
  let requestFactoryBuildRequestFromSpy: jasmine.Spy;

  beforeAll(() => {
    fieldInfo.instanceId = CORRELATION_ID;
  });

  beforeEach(() => {
    ajaxRequestSendSpy = spyOn(AjaxRequest, 'send').and.stub();
    ajaxHandlerHandleErrorSpy = spyOn(AjaxHandler, 'handleError').and.stub();
    requestFactoryBuildRequestFromSpy = spyOn(RequestFactory, 'buildRequestFrom').and.returnValue(REQUEST);
    spyOn(instanceContext, 'forInstanceId').and.returnValue(INSTANCE_CONTEXT);
  });

  it('should invoke ajax handler with correct uri', (done: DoneFn) => {
    const expectedUrl = `${INSTANCE_CONTEXT.environmentUrl}js/api/v1/three-d-secure/authentications/${AUTHENTICATION_MESSAGE.enrollmentId}`;

    ajaxRequestSendSpy.and.callFake((url: string) => {
      expect(url).toEqual(expectedUrl);
      done();
    });

    ThreeDSAuthentication.authenticate(AUTHENTICATION_MESSAGE, () => { /* empty function */ });
  });

  it('should invoke ajax handler with correct request body', (done: DoneFn) => {
    const expectedData: RequestData = {
      apiKey: INSTANCE_CONTEXT.apiKey,
      clientInfo: CLIENT_INFO,
      body: {
        card: REQUEST.card,
        threeDSecureAuthentication: {
          paRes: AUTHENTICATION_MESSAGE.paRes,
          accountId: AUTHENTICATION_MESSAGE.accountId,
        },
      },
    };

    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData) => {
      expect(data).toEqual(expectedData);
      expect(requestFactoryBuildRequestFromSpy).toHaveBeenCalledWith(AUTHENTICATION_MESSAGE);
      done();
    });

    ThreeDSAuthentication.authenticate(AUTHENTICATION_MESSAGE, () => { /* empty function */ });
  });

  it('should invoke ajax handler with error and success functions', (done: DoneFn) => {
    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function, onSuccess: Function) => {
      expect(onError).toEqual(jasmine.any(Function), 'onError is not a function');
      expect(onSuccess).toEqual(jasmine.any(Function), 'onSuccess is not a function');
      done();
    });

    ThreeDSAuthentication.authenticate(AUTHENTICATION_MESSAGE, () => { /* empty function */ });
  });

  it('should reply with correct authentication result message on error', (done: DoneFn) => {
    const error = new HostedErrorEntity('1010', 'Something went wrong');
    ajaxHandlerHandleErrorSpy.and.returnValue(error);

    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function) => {
      onError(undefined, undefined);
    });

    ThreeDSAuthentication.authenticate(AUTHENTICATION_MESSAGE, (message: AuthenticationResultMessage) => {
      expect(message.error).toEqual(error);
      expect(message.token).toBeNull('token is not null');
      done();
    });
  });

  it('should reply with correct tokenization result message on success', (done: DoneFn) => {
    const result = {
      paymentToken: 'dasf432erfw',
    };

    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function, onSuccess: Function) => {
      onSuccess(result);
    });

    ThreeDSAuthentication.authenticate(AUTHENTICATION_MESSAGE, (message: AuthenticationResultMessage) => {
      expect(message.error).toBeNull('errorResponse is not null');
      expect(message.token).toEqual(result.paymentToken);
      done();
    });
  });
});

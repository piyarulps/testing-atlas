import { context } from 'sdk/context';
import { Http } from 'sdk/http';
import { VERSION } from 'common/meta-info';
import {
  AjaxRequest, ErrorListener, PAYSAFE_REQUEST, RequestData, SuccessListener,
} from 'hosted-utils';

const API_KEY: string = 'dGVzdF9hdGxhc190ZWFtOkItcWEyLTAtNTg0NmRlMTgtMC0zMDJjMDIxNDNlYTVhZTgwNWNkODJmYTExMzYwNTcwYTEx'
  + 'NzJjNTNkMDkwZjVlNWUwMjE0MDFjYzBkZWYwOTQ3NDcyZTNmODc3YzY0ZGVlMjc4NDdlZWRmNjFjMg==';

const PAYMENT_METHOD_URI = 'request/api/v1/paymentmethods';
const HOSTED_URL = 'hosted.test.com/';
const EXPECTED_URL = HOSTED_URL + PAYMENT_METHOD_URI;
const CORRELATION_ID = '2a8966f0-4c38-4b6e-9a2e-1ce41b92cbed';
const INVOCATION_ID = '313ba3e3-932b-473f-a2e2-d6dbf052d466';
const HTTP_STATUS_UNAUTHORIZED = 401;

const CUSTOMER_VAULT_ERROR = {
  code: '100',
  fieldErrors: null as any,
  links: null as any,
  message: 'Unauthorized',
};

const REQUEST_BODY_SUCCESS: RequestData = {
  apiKey: API_KEY,
  clientInfo: {
    appName: PAYSAFE_REQUEST,
    correlationId: CORRELATION_ID,
    invocationId: INVOCATION_ID,
    version: VERSION,
  },
  body: {
    value: 'data',
  },
};

const RESPONSE_BODY_SUCCESS = {
  error: null as any,
  data: {
    value: 'data',
  },
};

describe('Http utils', () => {
  beforeEach(() => {
    context.apiKey = API_KEY;
    context.environmentUrl = HOSTED_URL;
    context.correlationId = CORRELATION_ID;
    context.invocationId = INVOCATION_ID;
  });

  it('should return resolved Promise for a successful HTTP GET request', (done: DoneFn) => {
    spyOn(AjaxRequest, 'get').and.callFake(
      (url: string, requestData: RequestData, onError: ErrorListener, onSuccess: SuccessListener) => {
        expect(url).toEqual(EXPECTED_URL);
        verifyRequestData(requestData);
        onSuccess(RESPONSE_BODY_SUCCESS, 200);
      },
    );

    Http.get(PAYMENT_METHOD_URI)
      .then((response) => {
        expect(response).toEqual(RESPONSE_BODY_SUCCESS);
        done();
      })
      .catch(() => {
        fail('Should NOT have thrown error!');
      });
  });

  it('should return rejected Promise for an unsuccessful HTTP GET request', (done: DoneFn) => {
    spyOn(AjaxRequest, 'get').and.callFake((url: string, requestData: RequestData, onError: ErrorListener) => {
      onError(CUSTOMER_VAULT_ERROR, null, HTTP_STATUS_UNAUTHORIZED);
    });

    Http.get(PAYMENT_METHOD_URI)
      .then(() => {
        fail('Should have thrown error!');
      })
      .catch(({ error, statusCode }) => {
        expect(error).toEqual(CUSTOMER_VAULT_ERROR);
        expect(statusCode).toEqual(HTTP_STATUS_UNAUTHORIZED);
        done();
      });
  });

  it('should return resolved Promise for a successful HTTP POST request', (done) => {
    spyOn(AjaxRequest, 'send').and.callFake(
      (url: string, requestData: RequestData, onError: ErrorListener, onSuccess: SuccessListener) => {
        expect(url).toEqual(EXPECTED_URL);
        verifyRequestData(requestData);
        onSuccess(RESPONSE_BODY_SUCCESS, 200);
      },
    );

    Http.post(PAYMENT_METHOD_URI, REQUEST_BODY_SUCCESS)
      .then((response) => {
        expect(response).toEqual(RESPONSE_BODY_SUCCESS);
        done();
      })
      .catch(() => {
        fail('Should NOT have thrown error.');
      });
  });

  it('should return rejected Promise for an unsuccessful HTTP POST request', (done) => {
    spyOn(AjaxRequest, 'send').and.callFake((url: string, requestData: RequestData, onError: ErrorListener) => {
      onError(CUSTOMER_VAULT_ERROR, null, HTTP_STATUS_UNAUTHORIZED);
    });

    Http.post(PAYMENT_METHOD_URI, REQUEST_BODY_SUCCESS)
      .then(() => {
        fail('Should have thrown error.');
      })
      .catch(({ error, statusCode }) => {
        expect(error).toEqual(CUSTOMER_VAULT_ERROR);
        expect(statusCode).toEqual(HTTP_STATUS_UNAUTHORIZED);
        done();
      });
  });
});

function verifyRequestData(requestData: RequestData): void {
  expect(requestData.apiKey).toEqual(API_KEY);
  expect(requestData.clientInfo.appName).toEqual(PAYSAFE_REQUEST);
  expect(requestData.clientInfo.version).toEqual(VERSION);
  expect(requestData.clientInfo.correlationId).toEqual(CORRELATION_ID);
  expect(requestData.clientInfo.invocationId).toEqual(INVOCATION_ID);
}

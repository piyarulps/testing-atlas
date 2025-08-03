import { DetailsHelper } from 'internal/tokenization/details-helper';
import { fieldInfo } from 'internal/field-info';
import { instanceContext } from 'common/instance-context';
import { VERSION } from 'common/meta-info';
import {
  AjaxRequest,
  CustomerVaultError,
  ErrorListener,
  ErrorResponse,
  IsResponseValidFn,
  PAYSAFE_JS,
  RequestData,
  SuccessListener,
  ThreeDsV2Config,
} from 'hosted-utils';

describe('[UNIT TEST] Details helper.', () => {
  const INVOCATION_ID = 'invocationId12345';
  const INSTANCE_ID = 'instanceId9876';
  const EXPECTED_LIVE_URL = 'live url/';
  const API_KEY = 'sample_api_key';
  const ASSET_URL = 'live url/';
  const ACCOUNT_ID = 48124743821;

  beforeEach(() => {
    spyOn(instanceContext, 'forInstanceId').and.returnValue({
      apiKey: API_KEY,
      environmentUrl: EXPECTED_LIVE_URL,
      assetUrl: ASSET_URL,
      hasExpiryDate: false,
    });
  });

  beforeAll(() => {
    fieldInfo.instanceId = INSTANCE_ID;
  });

  it('should send http request for loading account details with proper params', (done: DoneFn) => {
    spyOn(AjaxRequest, 'send').and.callFake(
      (
        url: string,
        requestData: RequestData,
        onError: ErrorListener,
        onSuccess: SuccessListener,
        isResponseValid?: IsResponseValidFn,
      ) => {
        expect(url).toEqual(`${EXPECTED_LIVE_URL}js/api/v1/details`);
        expect(requestData).toEqual({
          apiKey: API_KEY,
          clientInfo: {
            correlationId: INSTANCE_ID,
            version: VERSION,
            invocationId: INVOCATION_ID,
            appName: PAYSAFE_JS,
          },
          body: {
            accountId: ACCOUNT_ID,
          },
        });
        expect(typeof onError).toBe('function');
        expect(typeof isResponseValid).toBe('function');
        onSuccess(
          {
            threeDSecureV2Details: {
              merchantEnabled: false,
              brandsToDeviceFingerprint: ['VISA'],
            },
          },
          200,
        );
      },
    );

    DetailsHelper.getAccountDetails(ACCOUNT_ID, INVOCATION_ID)
      .then((details: ThreeDsV2Config) => {
        expect(details).toEqual({ merchantEnabled: false, brandsToDeviceFingerprint: ['VISA'] });
        done();
      })
      .catch(() => {
        fail('Should have returned details.');
      });
  });

  it('isResponseValid should properly validate the response', (done: DoneFn) => {
    spyOn(AjaxRequest, 'send').and.callFake(
      (
        url: string,
        requestData: RequestData,
        onError: ErrorListener,
        onSuccess: SuccessListener,
        isResponseValid?: IsResponseValidFn,
      ) => {
        expect(isResponseValid(null)).toBeFalsy();
        expect(isResponseValid(undefined)).toBeFalsy();
        expect(isResponseValid({})).toBeFalsy();
        expect(isResponseValid({ threeDSecureV2Details: undefined })).toBeFalsy();
        expect(isResponseValid({ threeDSecureV2Details: null })).toBeFalsy();
        expect(isResponseValid({ threeDSecureV2Details: {} })).toBeTruthy();
        done();
      },
    );

    DetailsHelper.getAccountDetails(ACCOUNT_ID, INVOCATION_ID);
  });

  it('should throw error when AjaxRequest onError callback is invoked', (done: DoneFn) => {
    const data = 'data';
    const statusCode = 400;
    const error: CustomerVaultError = {
      code: 'string',
      fieldErrors: [
        {
          error: 'error',
          field: 'field',
        },
      ],
      links: [
        {
          href: 'string',
          rel: 'string',
        },
      ],
      message: 'string',
    };
    spyOn(AjaxRequest, 'send').and.callFake((url: string, requestData: RequestData, onError: ErrorListener) => {
      onError(error, data, statusCode);
    });

    DetailsHelper.getAccountDetails(ACCOUNT_ID, INVOCATION_ID)
      .then(() => {
        fail('Should have thrown error.');
      })
      .catch((errorResponse: ErrorResponse) => {
        expect(errorResponse.customerVaultError).toEqual(error);
        expect(errorResponse.originalData).toEqual(data);
        expect(errorResponse.status).toEqual(statusCode);
        expect(errorResponse.hostedError).toBeUndefined();
        done();
      });
  });
});

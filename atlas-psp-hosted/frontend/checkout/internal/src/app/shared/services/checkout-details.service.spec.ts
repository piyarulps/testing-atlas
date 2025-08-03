import { AccountInformation } from 'common/communication-contract';
import { CheckoutDetailsResponse } from 'internal/src/app/shared/models/checkout-details-response';
import { CheckoutDetailsService } from 'internal/src/app/shared/services/checkout-details.service';
import {
  AjaxRequest,
  ErrorListener,
  LogDetails,
  Logger,
  LogMessageEntity,
  LogType,
  RequestData,
  SuccessListener,
} from 'hosted-utils';

describe('[UNIT TEST] CheckoutDetailsService.', () => {
  let checkoutDetailsService: CheckoutDetailsService;
  let ajaxRequestSendSpy: jasmine.Spy;
  let loggerSpy: jasmine.Spy;
  let dateNowSpy: jasmine.Spy;

  const ENVIRONMENT = 'https://localhost:3000/';
  const CHECKOUT_DETAILS_URI = 'checkout/api/v1/details';
  const CURRENCY = 'CAD';
  const APIKEY = '123456';
  const INSTANCEID = '654321';
  const VERSION = '1.0.0';
  const SINGLE_USE_PROFILE_TOKEN = 'token';
  const CONFIGURATION_FAILED_MESSAGE = 'Fail to load saved cards and payment methods for 50 ms';
  const SUCCESSFUL_RECEIVED_DETAILS = 'Payment method and saved cards configuration was successfully loaded for 50 ms';
  const INVALID_CREDENTIALS_ERROR_CODE = '5279';
  const INVALID_CREDENTIALS_ERROR_MESSAGE = 'Invalid credentials';
  const ACCOUNT_ID: AccountInformation = { CC: 12341234123 };
  const LOG_DETAILS: LogDetails = {
    environmentUrl: ENVIRONMENT,
    clientInfo: {
      correlationId: INSTANCEID,
      apiKey: APIKEY,
      version: VERSION,
      appName: 'paysafe.checkout',
    },
  };

  beforeEach(() => {
    ajaxRequestSendSpy = spyOn(AjaxRequest, 'send').and.stub();
    loggerSpy = spyOn(Logger, 'log').and.stub();
    dateNowSpy = spyOn(Date, 'now').and.returnValues(50, 100);
    checkoutDetailsService = new CheckoutDetailsService();
  });

  it('should make http POST request with correct values, if accounts is provided', () => {
    const endpointUrl: string = ENVIRONMENT + CHECKOUT_DETAILS_URI;
    checkoutDetailsService.getCheckoutDetails(
      INSTANCEID,
      APIKEY,
      ENVIRONMENT,
      CURRENCY,
      VERSION,
      SINGLE_USE_PROFILE_TOKEN,
      ACCOUNT_ID,
    );

    const expectedRequest: RequestData = {
      apiKey: APIKEY,
      clientInfo: {
        correlationId: INSTANCEID,
        version: VERSION,
        appName: 'paysafe.checkout',
      },
      body: {
        currency: CURRENCY,
        accountId: ACCOUNT_ID.CC,
        singleUseProfileToken: SINGLE_USE_PROFILE_TOKEN,
      },
    };
    expect(ajaxRequestSendSpy).toHaveBeenCalledWith(
      endpointUrl,
      expectedRequest,
      jasmine.any(Function),
      jasmine.any(Function),
      jasmine.any(Function),
    );
  });

  it("should make http POST request with correct values, if accounts is 'undefined'", () => {
    const endpointUrl: string = ENVIRONMENT + CHECKOUT_DETAILS_URI;
    checkoutDetailsService.getCheckoutDetails(
      INSTANCEID,
      APIKEY,
      ENVIRONMENT,
      CURRENCY,
      VERSION,
      SINGLE_USE_PROFILE_TOKEN,
      undefined,
    );

    const expectedRequest: RequestData = {
      apiKey: APIKEY,
      clientInfo: {
        correlationId: INSTANCEID,
        version: VERSION,
        appName: 'paysafe.checkout',
      },
      body: {
        currency: CURRENCY,
        accountId: undefined as any,
        singleUseProfileToken: SINGLE_USE_PROFILE_TOKEN,
      },
    };
    expect(ajaxRequestSendSpy).toHaveBeenCalledWith(
      endpointUrl,
      expectedRequest,
      jasmine.any(Function),
      jasmine.any(Function),
      jasmine.any(Function),
    );
  });

  it('should return available payment methods and saved cards', (done: DoneFn) => {
    const endpointResponse: CheckoutDetailsResponse = {
      paymentMethods: [
        {
          paymentMethod: 'Cards',
          currency: 'USD',
          accountId: '12345',
        },
        {
          paymentMethod: 'directdebit',
          currency: 'USD',
          accountId: '12347',
        },
        {
          paymentMethod: 'interac',
          currency: 'CAD',
          accountId: '12349',
        },
      ],
      savedCards: [
        {
          cardExpiry: { month: '02', year: '2025' },
          lastDigits: '411111',
          cardBin: '513422',
          holderName: 'Max',
          paymentToken: 'ABC4AFQQBC5UR5H',
        },
        {
          cardExpiry: { month: '11', year: '2027' },
          lastDigits: '511111',
          cardBin: '613422',
          holderName: 'Sam',
          defaultCardIndicator: true,
          paymentToken: 'QBC5UR5HABC4AFQ',
        },
        {
          cardExpiry: { month: '07', year: '2037' },
          lastDigits: '611111',
          cardBin: '713422',
          holderName: 'Andrew',
          defaultCardIndicator: false,
          paymentToken: 'R5HABQBC5UC4AFQ',
        },
      ],
      threeDSecureV2Details: {
        merchantEnabled: false,
        brandsToDeviceFingerprint: [],
      },
    };

    const expectedCheckoutDetailsResponse: CheckoutDetailsResponse = {
      paymentMethods: [
        {
          paymentMethod: 'cards',
          currency: 'USD',
          accountId: '12345',
        },
        {
          paymentMethod: 'directdebit',
          currency: 'USD',
          accountId: '12347',
        },
        {
          paymentMethod: 'interac',
          currency: 'CAD',
          accountId: '12349',
        },
      ],
      savedCards: [
        {
          cardExpiry: { month: '02', year: '2025' },
          lastDigits: '411111',
          cardBin: '513422',
          holderName: 'Max',
          paymentToken: 'ABC4AFQQBC5UR5H',
        },
        {
          cardExpiry: { month: '11', year: '2027' },
          lastDigits: '511111',
          cardBin: '613422',
          holderName: 'Sam',
          defaultCardIndicator: true,
          paymentToken: 'QBC5UR5HABC4AFQ',
        },
        {
          cardExpiry: { month: '07', year: '2037' },
          lastDigits: '611111',
          cardBin: '713422',
          holderName: 'Andrew',
          defaultCardIndicator: false,
          paymentToken: 'R5HABQBC5UC4AFQ',
        },
      ],
      threeDSecureV2Details: {
        merchantEnabled: false,
        brandsToDeviceFingerprint: [],
      },
    };

    const checkoutDetailsPromise: Promise<CheckoutDetailsResponse> = checkoutDetailsService.getCheckoutDetails(
      INSTANCEID,
      APIKEY,
      ENVIRONMENT,
      CURRENCY,
      VERSION,
      SINGLE_USE_PROFILE_TOKEN,
      ACCOUNT_ID,
    );

    const ci: jasmine.CallInfo<InferableFunction> = ajaxRequestSendSpy.calls.first();
    const onSuccess: SuccessListener = ci.args[3];

    onSuccess(endpointResponse, 200);

    checkoutDetailsPromise.then((checkoutDetailsResponse: CheckoutDetailsResponse) => {
      expect(checkoutDetailsResponse).toEqual(expectedCheckoutDetailsResponse);
      done();
    });
  });

  it("should return just 'CARDS' on HTTP Status code 404 and log correct conversion message", (done: DoneFn) => {
    const checkoutDetailsPromise: Promise<CheckoutDetailsResponse> = checkoutDetailsService.getCheckoutDetails(
      INSTANCEID,
      APIKEY,
      ENVIRONMENT,
      CURRENCY,
      VERSION,
      SINGLE_USE_PROFILE_TOKEN,
      ACCOUNT_ID,
    );

    const callInfo: jasmine.CallInfo<InferableFunction> = ajaxRequestSendSpy.calls.first();
    const onFail: ErrorListener = callInfo.args[2];

    onFail(null, null, 404);

    checkoutDetailsPromise.then((checkoutDetailsResponse: CheckoutDetailsResponse) => {
      expect(dateNowSpy).toHaveBeenCalledTimes(2);
      expect(loggerSpy).toHaveBeenCalledWith(
        new LogMessageEntity(LogType.CONVERSION, SUCCESSFUL_RECEIVED_DETAILS),
        LOG_DETAILS,
      );
      expect(checkoutDetailsResponse).toEqual({
        paymentMethods: [{ paymentMethod: 'cards' }],
        savedCards: [],
        threeDSecureV2Details: undefined,
      });
      done();
    });
  });

  it("should return just 'CARDS' on empty HTTP response and log correct conversion message", (done: DoneFn) => {
    const checkoutDetailsPromise: Promise<CheckoutDetailsResponse> = checkoutDetailsService.getCheckoutDetails(
      INSTANCEID,
      APIKEY,
      ENVIRONMENT,
      CURRENCY,
      VERSION,
      SINGLE_USE_PROFILE_TOKEN,
      ACCOUNT_ID,
    );

    const callInfo: jasmine.CallInfo<InferableFunction> = ajaxRequestSendSpy.calls.first();
    const onSuccess: SuccessListener = callInfo.args[3];

    onSuccess(null, 200);

    checkoutDetailsPromise.then((checkoutDetailsResponse: CheckoutDetailsResponse) => {
      expect(dateNowSpy).toHaveBeenCalledTimes(2);
      expect(loggerSpy).toHaveBeenCalledWith(
        new LogMessageEntity(LogType.CONVERSION, SUCCESSFUL_RECEIVED_DETAILS),
        LOG_DETAILS,
      );
      const expected: CheckoutDetailsResponse = new CheckoutDetailsResponse();
      expected.paymentMethods = [{ paymentMethod: 'cards' }];
      expect(checkoutDetailsResponse).toEqual(expected);
      done();
    });
  });

  it('should return error object if HTTP status code is unsuccessful and log correct conversion message', (done: DoneFn) => {
    const error: any = {
      code: INVALID_CREDENTIALS_ERROR_CODE,
      message: INVALID_CREDENTIALS_ERROR_MESSAGE,
    };

    const checkoutDetailsPromise: Promise<CheckoutDetailsResponse> = checkoutDetailsService.getCheckoutDetails(
      INSTANCEID,
      APIKEY,
      ENVIRONMENT,
      CURRENCY,
      VERSION,
      SINGLE_USE_PROFILE_TOKEN,
      ACCOUNT_ID,
    );

    const ci: jasmine.CallInfo<InferableFunction> = ajaxRequestSendSpy.calls.first();
    const onFail: ErrorListener = ci.args[2];

    onFail(error, null, null);

    checkoutDetailsPromise.catch((exception: any) => {
      expect(dateNowSpy).toHaveBeenCalledTimes(2);
      expect(loggerSpy).toHaveBeenCalledWith(
        new LogMessageEntity(LogType.CONVERSION, CONFIGURATION_FAILED_MESSAGE),
        LOG_DETAILS,
      );
      expect(exception.code).toEqual(INVALID_CREDENTIALS_ERROR_CODE);
      expect(exception.message).toEqual(INVALID_CREDENTIALS_ERROR_MESSAGE);
      done();
    });
  });
});

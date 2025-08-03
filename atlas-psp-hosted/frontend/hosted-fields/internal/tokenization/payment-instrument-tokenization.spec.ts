import { AjaxHandler } from 'common/ajax-handler';
import { fieldInfo } from 'internal/field-info';
import { instanceContext } from 'common/instance-context';
import { MessageCallback } from 'common/managed-communication';
import { PaymentInstrumentTokenization } from './payment-instrument-tokenization';
import { RequestFactory } from 'internal/internal-handlers';
import { ThreeDSv2Helper } from 'internal/tokenization/threeds-v2-helper';
import { TokenizationRequestMessage } from 'common/messages/tokenization-request';
import { TokenizationResultMessage } from 'common/messages/tokenization-result';
import {
  AjaxRequest, BasicRequest, BasicValidation, HostedErrorEntity, RequestData,
} from 'hosted-utils';

describe('[UNIT TEST] Payment instrument tokenization.', () => {
  const CORRELATION_ID = 'correlationId12345';
  const INVOCATION_ID = 'invocationId12345';
  const ACCOUNT_ID = 123;

  const CLIENT_INFO = {
    correlationId: CORRELATION_ID,
    version: '$VERSION$',
    invocationId: INVOCATION_ID,
    appName: 'paysafe.js',
  };

  const REQUEST: BasicRequest = {
    card: {
      cardNum: '4111111111111111',
      cardExpiry: {
        month: '10',
        year: '2020',
      },
      cvv: '123',
    },
  };

  const INSTANCE_CONTEXT = {
    environmentUrl: 'https://tokenize.com/',
    assetUrl: 'asset-url',
    apiKey: 'tokenize-apiKey',
    hasExpiryDate: false,
  };

  const TOKENIZATION_MESSAGE: TokenizationRequestMessage = {
    amount: 1,
    currency: 'USD',
    accountId: ACCOUNT_ID,
    merchantUrl: 'https://example.com/',
    invocationId: INVOCATION_ID,
    holderName: undefined,
    country: undefined,
    zip: undefined,
    state: undefined,
    city: undefined,
    street: undefined,
    street2: undefined,
    useThreeDSecureVersion2: undefined,
    authenticationPurpose: undefined,
    maxAuthorizationsForInstalmentPayment: undefined,
    billingCycle: undefined,
    electronicDelivery: undefined,
    profile: undefined,
    messageCategory: undefined,
    requestorChallengePreference: undefined,
    transactionIntent: undefined,
    initialPurchaseTime: undefined,
    orderItemDetails: undefined,
    purchasedGiftCardDetails: undefined,
    userAccountDetails: undefined,
    shippingAddress: undefined,
    useAsShippingAddress: undefined,
    force3DS1: undefined,
  };

  const TOKENIZATION_MESSAGE_ONLY_INVOCATION_ID: TokenizationRequestMessage = {
    amount: undefined,
    currency: undefined,
    accountId: undefined,
    merchantUrl: undefined,
    invocationId: INVOCATION_ID,
    holderName: undefined,
    country: undefined,
    zip: undefined,
    state: undefined,
    city: undefined,
    street: undefined,
    street2: undefined,
    useThreeDSecureVersion2: undefined,
    authenticationPurpose: undefined,
    maxAuthorizationsForInstalmentPayment: undefined,
    billingCycle: undefined,
    electronicDelivery: undefined,
    profile: undefined,
    messageCategory: undefined,
    requestorChallengePreference: undefined,
    transactionIntent: undefined,
    initialPurchaseTime: undefined,
    orderItemDetails: undefined,
    purchasedGiftCardDetails: undefined,
    userAccountDetails: undefined,
    shippingAddress: undefined,
    useAsShippingAddress: undefined,
    force3DS1: undefined,
  };

  const TOKENIZATION_MESSAGE_THREE_DS_V2: TokenizationRequestMessage = {
    amount: 1,
    currency: 'USD',
    accountId: ACCOUNT_ID,
    merchantUrl: 'https://example.com/',
    invocationId: INVOCATION_ID,
    holderName: undefined,
    country: undefined,
    zip: undefined,
    state: undefined,
    city: undefined,
    street: undefined,
    street2: undefined,
    useThreeDSecureVersion2: true,
    authenticationPurpose: 'PAYMENT',
    maxAuthorizationsForInstalmentPayment: undefined,
    billingCycle: undefined,
    electronicDelivery: undefined,
    profile: undefined,
    messageCategory: undefined,
    requestorChallengePreference: undefined,
    transactionIntent: undefined,
    initialPurchaseTime: undefined,
    orderItemDetails: undefined,
    purchasedGiftCardDetails: undefined,
    userAccountDetails: undefined,
    shippingAddress: undefined,
    useAsShippingAddress: undefined,
    force3DS1: undefined,
  };

  let ajaxRequestSendSpy: jasmine.Spy;
  let ajaxHandlerHandleErrorSpy: jasmine.Spy;
  let requestFactoryBuildRequestFromSpy: jasmine.Spy;
  let handleTokenizationSpy: jasmine.Spy;
  let isProvidedSpy: jasmine.Spy;

  beforeEach(() => {
    ajaxRequestSendSpy = spyOn(AjaxRequest, 'send').and.stub();
    ajaxHandlerHandleErrorSpy = spyOn(AjaxHandler, 'handleError').and.stub();
    requestFactoryBuildRequestFromSpy = spyOn(RequestFactory, 'buildRequestFrom').and.returnValue(REQUEST);
    spyOn(instanceContext, 'forInstanceId').and.returnValue(INSTANCE_CONTEXT);
    handleTokenizationSpy = spyOn(ThreeDSv2Helper, 'handleTokenization').and.stub();
    isProvidedSpy = spyOn(BasicValidation, 'isProvided').and.callThrough();
  });

  beforeAll(() => {
    fieldInfo.instanceId = CORRELATION_ID;
  });

  it('should invoke ajax handler with correct uri', (done: DoneFn) => {
    const expectedUrl = `${INSTANCE_CONTEXT.environmentUrl}js/api/v1/tokenize`;

    ajaxRequestSendSpy.and.callFake((url: string) => {
      expect(url).toEqual(expectedUrl);
      expect(requestFactoryBuildRequestFromSpy).toHaveBeenCalledWith(TOKENIZATION_MESSAGE_ONLY_INVOCATION_ID);
      done();
    });

    PaymentInstrumentTokenization.tokenize(TOKENIZATION_MESSAGE_ONLY_INVOCATION_ID, () => { /* empty function */ });
  });

  it('should invoke ajax handler with correct request body when three d secure data is missing', (done: DoneFn) => {
    const expectedData: RequestData = {
      apiKey: INSTANCE_CONTEXT.apiKey,
      clientInfo: CLIENT_INFO,
      body: REQUEST,
    };

    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData) => {
      expect(data).toEqual(expectedData);
      done();
    });

    PaymentInstrumentTokenization.tokenize(TOKENIZATION_MESSAGE_ONLY_INVOCATION_ID, () => { /* empty function */ });
  });

  it('should invoke ajax handler with correct request body when three d secure data is present', (done: DoneFn) => {
    const expectedData: RequestData = {
      apiKey: INSTANCE_CONTEXT.apiKey,
      clientInfo: CLIENT_INFO,
      body: {
        card: REQUEST.card,
        threeDSecure: {
          amount: TOKENIZATION_MESSAGE.amount,
          currency: TOKENIZATION_MESSAGE.currency,
          accountId: TOKENIZATION_MESSAGE.accountId,
          merchantUrl: TOKENIZATION_MESSAGE.merchantUrl,
        },
      },
    };

    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData) => {
      expect(requestFactoryBuildRequestFromSpy).toHaveBeenCalledWith(TOKENIZATION_MESSAGE);
      expect(data).toEqual(expectedData);
      expect(isProvidedSpy).toHaveBeenCalledWith(expectedData.body.threeDSecure.amount);
      expect(isProvidedSpy).toHaveBeenCalledWith(expectedData.body.threeDSecure.currency);
      expect(isProvidedSpy).toHaveBeenCalledWith(expectedData.body.threeDSecure.accountId);
      expect(isProvidedSpy).toHaveBeenCalledWith(expectedData.body.threeDSecure.merchantUrl);
      done();
    });

    PaymentInstrumentTokenization.tokenize(TOKENIZATION_MESSAGE, () => { /* empty function */ });
  });

  it('should invoke ajax handler with error and success functions', (done: DoneFn) => {
    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function, onSuccess: Function) => {
      expect(onError).toEqual(jasmine.any(Function), 'onError is not a function');
      expect(onSuccess).toEqual(jasmine.any(Function), 'onSuccess is not a function');
      done();
    });

    PaymentInstrumentTokenization.tokenize(TOKENIZATION_MESSAGE_ONLY_INVOCATION_ID, () => { /* empty function */ });
  });

  it('should reply with correct tokenization result message on error', (done: DoneFn) => {
    const error = new HostedErrorEntity('1010', 'Something went wrong');
    ajaxHandlerHandleErrorSpy.and.returnValues(error);

    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function) => {
      onError(undefined, undefined);
    });

    PaymentInstrumentTokenization.tokenize(
      TOKENIZATION_MESSAGE_ONLY_INVOCATION_ID,
      (message: TokenizationResultMessage) => {
        expect(message.errorResponse).toEqual(error);
        expect(message.threeDS).toBeUndefined('threeDS is defined');
        expect(message.token).toBeNull('token is not null');
        done();
      },
    );
  });

  it('should reply with correct tokenization result message on success', (done: DoneFn) => {
    const result = {
      paymentToken: 'dasf432erfw',
      threeDSecure: {
        id: '123',
        acsURL: 'https://acs.url/',
        paReq: '743thewioty75th',
      },
    };

    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function, onSuccess: Function) => {
      onSuccess(result);
    });

    PaymentInstrumentTokenization.tokenize(
      TOKENIZATION_MESSAGE_ONLY_INVOCATION_ID,
      (message: TokenizationResultMessage) => {
        expect(message.errorResponse).toBeNull('errorResponse is not null');
        expect(message.threeDS).toEqual(result.threeDSecure);
        expect(message.token).toEqual(result.paymentToken);
        done();
      },
    );
  });

  it('should invoke ThreeDSv2Helper.handleTokenization with correct params if 3ds v2 is enabled', (done: DoneFn) => {
    const expectedReply = (): void => { /* empty function */ };
    handleTokenizationSpy.and.callFake((message: TokenizationRequestMessage, reply: MessageCallback) => {
      expect(message).toEqual(TOKENIZATION_MESSAGE_THREE_DS_V2);
      expect(reply).toEqual(expectedReply);
      done();
    });

    PaymentInstrumentTokenization.tokenize(TOKENIZATION_MESSAGE_THREE_DS_V2, expectedReply);
  });
});

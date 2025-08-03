import { AjaxHandler } from 'common/ajax-handler';
import { AuthenticationResultMessage } from 'common/messages/authentication-result';
import { DetailsHelper } from 'internal/tokenization/details-helper';
import { fieldInfo } from 'internal/field-info';
import { instanceContext } from 'common/instance-context';
import { RequestFactory } from 'internal/internal-handlers';
import { ThreeDSv2AuthenticationRequestMessage } from 'common/messages/threeds-v2-authentication-request';
import { ThreeDSv2Helper } from 'internal/tokenization/threeds-v2-helper';
import { ThreeDSv2TokenizationRequestMessage } from 'common/messages/threeds-v2-tokenization-request';
import { ThreeDSv2TokenizationResultMessage } from 'common/messages/threeds-v2-tokenization-result';
import { TokenizationRequestMessage } from 'common/messages/tokenization-request';
import { TokenizationResultMessage } from 'common/messages/tokenization-result';
import {
  AuthenticationHandler,
  AuthenticationV2Details,
  CardValidation,
  ClientInfo,
  CustomerVaultError,
  HostedError,
  ThreeDsV2Config,
  ThreeDsV2Details,
  TokenizationHandler,
  TokenizeRequest,
} from 'hosted-utils';

describe('[UNIT TEST] ThreeDSv2 helper.', () => {
  const INSTANCE_ID = 'instanceId9876';
  const INVOCATION_ID = 'invocationId12345';
  const EXPECTED_LIVE_URL = 'live url/';
  const API_KEY = 'sample_api_key';
  const ASSET_URL = 'live url/';
  const ACCOUNT_ID = 48124743821;
  const CARD_BIN = '500000';
  const AMOUNT = 2313;
  const CURRENCY = 'GBP';
  const DEVICE_FINGERPRINTING_ID = '668c3352-5c34-4eab-a219-d0dba4769aba';
  const AUTHENTICATION_ID = 'authenticationId54321';
  const TOKEN = 'SCVX4ATmyowPSCg1';
  const TOKENIZE_REQUEST: TokenizeRequest = {
    card: {
      cardNum: '4111111111111111',
      cardExpiry: {
        month: '12',
        year: '2022',
      },
      cvv: '449',
    },
    threeDSecure: {
      amount: AMOUNT,
      currency: CURRENCY,
      accountId: ACCOUNT_ID,
      merchantUrl: 'https://merchant.url',
      authenticationPurpose: 'purpose_of_authentication',
      maxAuthorizationsForInstalmentPayment: 231,
      billingCycle: {
        endDate: '2019-12-12',
        frequency: 68,
      },
      electronicDelivery: {
        email: 'example@example.com',
        isElectronicDelivery: true,
      },
      profile: {
        email: 'example@example.com',
        cellPhone: '+154657854697',
        phone: '+154657854697',
      },
      messageCategory: 'PAYMENT',
      requestorChallengePreference: 'NO_PREFERENCE',
      transactionIntent: 'GOODS_OR_SERVICE_PURCHASE',
      initialPurchaseTime: '2019-01-21T14:47:31Z',
      orderItemDetails: {
        preOrderItemAvailabilityDate: '2014-01-26',
        reorderItemsIndicator: 'FIRST_TIME_ORDER',
        shippingIndicator: 'SHIP_TO_BILLING_ADDRESS',
        preOrderPurchaseIndicator: 'MERCHANDISE_AVAILABLE',
      },
      purchasedGiftCardDetails: {
        amount: 1234,
        count: 2,
        currency: 'USD',
      },
      userAccountDetails: {
        addCardAttemptsForLastDay: 1,
        changedDate: '2014-01-26',
        changedRange: 'DURING_TRANSACTION',
        createdDate: '2014-01-26',
        createdRange: 'NO_ACCOUNT',
        passwordChangedDate: '2014-01-26',
        passwordChangedRange: 'NO_CHANGE',
        totalPurchasesSixMonthCount: 1,
        transactionCountForPreviousDay: 1,
        transactionCountForPreviousYear: 3,
        suspiciousAccountActivity: true,
        shippingDetailsUsage: {
          initialUsageDate: '2014-01-26',
          initialUsageRange: 'CURRENT_TRANSACTION',
          cardHolderNameMatch: true,
        },
        paymentAccountDetails: {
          createdDate: '2014-01-26',
          createdRange: 'NO_ACCOUNT',
        },
        userLogin: {
          data: 'Some up to 2048 bytes undefined data',
          authenticationMethod: 'NO_LOGIN',
          time: '2014-01-26T10:32:28Z',
        },
        travelDetails: {
          departureDate: '2014-01-26',
          passengerFirstName: 'John',
          passengerLastName: 'Smith',
          origin: 'BCN',
          destination: 'SOF',
          airlineCarrier: 'Wizz air',
          isAirTravel: true,
        },
        priorThreeDSAuthentication: {
          data: 'Some up to 2048 bytes undefined data',
          method: 'FRICTIONLESS_AUTHENTICATION',
          time: '2014-01-26T10:32:28Z',
          id: '123e4567-e89b-12d3-a456-426655440000',
        },
      },
      force3DS1: false,
    },
    billingAddress: {
      country: 'DE',
      zip: '04420',
      useAsShippingAddress: false,
    },
    shippingAddress: {
      country: 'BG',
    },
  };

  let getAccountDetailsSpy: jasmine.Spy;
  let tokenizeWithoutThreeDsSpy: jasmine.Spy;
  let isCardBrandSupportedByMerchantSpy: jasmine.Spy;
  let tokenizeWithThreeDsSpy: jasmine.Spy;
  let authenticateSpy: jasmine.Spy;
  let handleErrorSpy: jasmine.Spy;

  beforeEach(() => {
    spyOn(instanceContext, 'forInstanceId').and.returnValue({
      apiKey: API_KEY,
      environmentUrl: EXPECTED_LIVE_URL,
      assetUrl: ASSET_URL,
      hasExpiryDate: false,
    });

    spyOn(RequestFactory, 'buildRequestFrom').and.returnValue(createTokenizeRequest());
    getAccountDetailsSpy = spyOn(DetailsHelper, 'getAccountDetails').and.callFake(() =>
      Promise.resolve(createThreeDsV2Config()));
    spyOn(RequestFactory, 'getCardBin').and.returnValue(CARD_BIN);
    spyOn(RequestFactory, 'constructClientInfo').and.callFake(createClientInfo);
    isCardBrandSupportedByMerchantSpy = spyOn(CardValidation, 'isCardBrandSupportedByMerchant').and.returnValue(false);
    authenticateSpy = spyOn(AuthenticationHandler, 'authenticate').and.stub();
    handleErrorSpy = spyOn(AjaxHandler, 'handleError').and.stub();
    tokenizeWithThreeDsSpy = spyOn(TokenizationHandler, 'tokenizeWithThreeDS').and.stub();
    tokenizeWithoutThreeDsSpy = spyOn(TokenizationHandler, 'tokenizeWithoutThreeDS').and.stub();

    fieldInfo.instanceId = INSTANCE_ID;
  });

  it('handleTokenization should invoke details helper with correct params', (done: DoneFn) => {
    const message = createTokenizationMessage();

    getAccountDetailsSpy.and.callFake((accountId: number, invocationId: string) => {
      expect(accountId).toEqual(ACCOUNT_ID);
      expect(invocationId).toEqual(INVOCATION_ID);
      const expectedError = {
        hostedError: HostedError.createAbortedAuthenticationError(),
      };
      return Promise.reject(expectedError);
    });

    ThreeDSv2Helper.handleTokenization(message, (resultMessage: ThreeDSv2TokenizationResultMessage) => {
      expect(resultMessage.errorResponse).toEqual(HostedError.createAbortedAuthenticationError());
      done();
    });
  });

  it('handleTokenization should invoke isCardBrandSupportedByMerchantSpy with correct params', (done: DoneFn) => {
    const message = createTokenizationMessage();

    isCardBrandSupportedByMerchantSpy.and.callFake((cardNum: string, brandsToDeviceFingerprint: string[]) => {
      expect(cardNum).toEqual(CARD_BIN);
      expect(brandsToDeviceFingerprint).toEqual(createThreeDsV2Config().brandsToDeviceFingerprint);
      const expectedError = {
        hostedError: HostedError.createAbortedAuthenticationError(),
      };
      return Promise.reject(expectedError);
    });

    ThreeDSv2Helper.handleTokenization(message, (resultMessage: ThreeDSv2TokenizationResultMessage) => {
      expect(resultMessage.errorResponse).toEqual(HostedError.createAbortedAuthenticationError());
      done();
    });
  });

  it('handleTokenization should return card bin if three ds is required', (done: DoneFn) => {
    const message = createTokenizationMessage();

    isCardBrandSupportedByMerchantSpy.and.returnValue(true);

    ThreeDSv2Helper.handleTokenization(message, (resultMessage: TokenizationResultMessage) => {
      expect(resultMessage.errorResponse).toBeNull();
      expect(resultMessage.threeDS).toBeDefined();
      expect(resultMessage.threeDS.cardBin).toEqual(CARD_BIN);
      expect(resultMessage.token).toBeNull();
      done();
    });
  });

  it('handleTokenization should call tokenizeWithoutThreeDS with correct params if threeds is not required', (done: DoneFn) => {
    const message = createTokenizationMessage();

    tokenizeWithoutThreeDsSpy.and.callFake((details: ThreeDsV2Details) => {
      expect(details.apiKey).toEqual(API_KEY);
      expect(details.clientInfo).toEqual(createClientInfo());
      expect(details.environment).toEqual(EXPECTED_LIVE_URL);
      expect(details.brandsToDeviceFingerprint).toBeUndefined();
      expect(details.tokenizeRequest).toEqual(createTokenizeRequest());
      const expectedError = {
        hostedError: HostedError.createAbortedAuthenticationError(),
      };
      return Promise.reject(expectedError);
    });

    ThreeDSv2Helper.handleTokenization(message, (resultMessage: ThreeDSv2TokenizationResultMessage) => {
      expect(resultMessage.errorResponse).toEqual(HostedError.createAbortedAuthenticationError());
      done();
    });
  });

  it('handleTokenization token when tokenization has been successful', (done: DoneFn) => {
    const message = createTokenizationMessage();

    tokenizeWithoutThreeDsSpy.and.callFake(() =>
      Promise.resolve(TOKEN));

    ThreeDSv2Helper.handleTokenization(message, (resultMessage: ThreeDSv2TokenizationResultMessage) => {
      expect(resultMessage.token).toEqual(TOKEN);
      done();
    });
  });

  it('tokenize should invoke TokenizationHandler with proper params', (done: DoneFn) => {
    const message = createThreeDsV2TokenizationMessage();

    tokenizeWithThreeDsSpy.and.callFake((details: ThreeDsV2Details) => {
      const expectedRequest = createTokenizeRequest();
      expect(details.brandsToDeviceFingerprint).toBeUndefined();
      expect(details.apiKey).toEqual(API_KEY);
      expect(details.clientInfo).toEqual(createClientInfo());
      expect(details.tokenizeRequest).toEqual(expectedRequest);
      expect(details.environment).toBe(EXPECTED_LIVE_URL);
      done();
      return Promise.resolve({ paymentToken: TOKEN });
    });

    ThreeDSv2Helper.tokenize(message, () => { /* empty function */ });
  });

  it("tokenize should reply with token in case it's returned by the TokenizationHandler", (done: DoneFn) => {
    const message = createThreeDsV2TokenizationMessage();

    tokenizeWithThreeDsSpy.and.callFake(() =>
      Promise.resolve({ paymentToken: TOKEN }));

    ThreeDSv2Helper.tokenize(message, (resultMessage: ThreeDSv2TokenizationResultMessage) => {
      expect(resultMessage.errorResponse).toBeNull();
      expect(resultMessage.sdkChallengePayload).toBeUndefined();
      expect(resultMessage.token).toBe(TOKEN);
      done();
    });
  });

  it("tokenize should reply with sdkChallengePayload in case it's returned by the TokenizationHandler", (done: DoneFn) => {
    const message = createThreeDsV2TokenizationMessage();
    const sdkChallengePayload = 'sdk-challenge-payload';

    tokenizeWithThreeDsSpy.and.callFake(() =>
      Promise.resolve({
        threeDSecure: {
          sdkChallengePayload,
        },
      }));

    ThreeDSv2Helper.tokenize(message, (resultMessage: ThreeDSv2TokenizationResultMessage) => {
      expect(resultMessage.errorResponse).toBeNull();
      expect(resultMessage.sdkChallengePayload).toEqual(sdkChallengePayload);
      expect(resultMessage.token).toBeNull();
      done();
    });
  });

  it('tokenize should reply with error if the tokenization has failed', (done: DoneFn) => {
    const message = createThreeDsV2TokenizationMessage();

    tokenizeWithThreeDsSpy.and.callFake(() => {
      const expectedError = {
        hostedError: HostedError.createAbortedAuthenticationError(),
      };
      return Promise.reject(expectedError);
    });

    ThreeDSv2Helper.tokenize(message, (resultMessage: ThreeDSv2TokenizationResultMessage) => {
      expect(resultMessage.errorResponse).toEqual(HostedError.createAbortedAuthenticationError());
      expect(resultMessage.sdkChallengePayload).toBeUndefined();
      expect(resultMessage.token).toBeNull();
      done();
    });
  });

  it('authenticate should invoke AuthenticationHandler with proper params', (done: DoneFn) => {
    const message = createAuthenticationMessage();

    authenticateSpy.and.callFake((details: AuthenticationV2Details) => {
      const expectedRequest = createTokenizeRequest();
      expect(details.environmentUrl).toEqual(EXPECTED_LIVE_URL);
      expect(details.apiKey).toEqual(API_KEY);
      expect(details.clientInfo).toEqual(createClientInfo());
      expect(details.authenticationRequest.card).toEqual(expectedRequest.card);
      expect(details.authenticationRequest.billingAddress).toEqual(expectedRequest.billingAddress);
      expect(details.authenticationRequest.threeDSecureAuthentication.accountId).toEqual(ACCOUNT_ID);
      expect(details.authenticationRequest.threeDSecureAuthentication.authenticationId).toEqual(AUTHENTICATION_ID);
      done();
      return Promise.resolve(TOKEN);
    });

    ThreeDSv2Helper.authenticate(message, () => { /* empty function */ });
  });

  it('authenticate reply with correct result message in case of success', (done: DoneFn) => {
    const message = createAuthenticationMessage();

    authenticateSpy.and.callFake(() =>
      Promise.resolve(TOKEN));

    ThreeDSv2Helper.authenticate(message, (result: AuthenticationResultMessage) => {
      expect(result.token).toEqual(TOKEN);
      expect(result.error).toBeNull();
      done();
    });
  });

  it('authenticate reply with error in case the authentication has failed', (done: DoneFn) => {
    const message = createAuthenticationMessage();

    authenticateSpy.and.callFake(() => {
      const expectedError = {
        hostedError: HostedError.createAbortedAuthenticationError(),
      };
      return Promise.reject(expectedError);
    });

    ThreeDSv2Helper.authenticate(message, (result: AuthenticationResultMessage) => {
      expect(result.token).toBeNull();
      expect(result.error).toEqual(HostedError.createAbortedAuthenticationError());
      done();
    });
  });

  it('authenticate reply with error in case the authentication has failed with nonstandard error', (done: DoneFn) => {
    const message = createAuthenticationMessage();

    authenticateSpy.and.callFake(() => {
      const expectedError = {
        customerVaultError: HostedError.createAbortedAuthenticationError(),
        originalData: 'originalData',
        status: 400,
      };
      return Promise.reject(expectedError);
    });

    handleErrorSpy.and.callFake(
      (customerVaultError: CustomerVaultError, originalData: string, status: number, instanceId: string) => {
        expect(customerVaultError).toEqual(HostedError.createAbortedAuthenticationError() as any);
        expect(originalData).toEqual('originalData');
        expect(status).toEqual(400);
        expect(instanceId).toEqual(INSTANCE_ID);
        return HostedError.createAccountConfigurationError();
      },
    );

    ThreeDSv2Helper.authenticate(message, (result: AuthenticationResultMessage) => {
      expect(result.token).toBeNull();
      expect(result.error).toEqual(HostedError.createAccountConfigurationError());
      done();
    });
  });

  it('handleTokenization should reply with error when merchant is not enabled for ThreeDsV2 ', (done: DoneFn) => {
    const message = createTokenizationMessage();
    message.useThreeDSecureVersion2 = true;
    getAccountDetailsSpy.and.callFake(() =>
      Promise.resolve(createThreeDsV2Config(false)));

    ThreeDSv2Helper.handleTokenization(message, (resultMessage: ThreeDSv2TokenizationResultMessage) => {
      expect(resultMessage.token).toBeNull();
      expect(resultMessage.errorResponse).toEqual(HostedError.createThreeDSecureVersion2NotEnabled());
      done();
    });
  });

  function createTokenizationMessage(): TokenizationRequestMessage {
    const message = new TokenizationRequestMessage(INVOCATION_ID);
    message.amount = AMOUNT;
    message.currency = CURRENCY;
    message.accountId = ACCOUNT_ID;
    message.merchantUrl = 'https://merchant.url';
    message.authenticationPurpose = 'purpose_of_authentication';
    message.maxAuthorizationsForInstalmentPayment = 231;
    message.electronicDelivery = {
      email: 'example@example.com',
      isElectronicDelivery: true,
    };
    message.profile = {
      email: 'example@example.com',
      cellPhone: '+154657854697',
      phone: '+154657854697',
    };
    message.messageCategory = 'PAYMENT';
    message.requestorChallengePreference = 'NO_PREFERENCE';
    message.transactionIntent = 'GOODS_OR_SERVICE_PURCHASE';
    message.initialPurchaseTime = '2019-01-21T14:47:31Z';
    message.orderItemDetails = {
      preOrderItemAvailabilityDate: '2014-01-26',
      reorderItemsIndicator: 'FIRST_TIME_ORDER',
      shippingIndicator: 'SHIP_TO_BILLING_ADDRESS',
      preOrderPurchaseIndicator: 'MERCHANDISE_AVAILABLE',
    };
    message.purchasedGiftCardDetails = {
      amount: 1234,
      count: 2,
      currency: 'USD',
    };
    message.userAccountDetails = {
      addCardAttemptsForLastDay: 1,
      changedDate: '2014-01-26',
      changedRange: 'DURING_TRANSACTION',
      createdDate: '2014-01-26',
      createdRange: 'NO_ACCOUNT',
      passwordChangedDate: '2014-01-26',
      passwordChangedRange: 'NO_CHANGE',
      totalPurchasesSixMonthCount: 1,
      transactionCountForPreviousDay: 1,
      transactionCountForPreviousYear: 3,
      suspiciousAccountActivity: true,
      shippingDetailsUsage: {
        initialUsageDate: '2014-01-26',
        initialUsageRange: 'CURRENT_TRANSACTION',
        cardHolderNameMatch: true,
      },
      paymentAccountDetails: {
        createdDate: '2014-01-26',
        createdRange: 'NO_ACCOUNT',
      },
      userLogin: {
        data: 'Some up to 2048 bytes undefined data',
        authenticationMethod: 'NO_LOGIN',
        time: '2014-01-26T10:32:28Z',
      },
      travelDetails: {
        departureDate: '2014-01-26',
        passengerFirstName: 'John',
        passengerLastName: 'Smith',
        origin: 'BCN',
        destination: 'SOF',
        airlineCarrier: 'Wizz air',
        isAirTravel: true,
      },
      priorThreeDSAuthentication: {
        data: 'Some up to 2048 bytes undefined data',
        method: 'FRICTIONLESS_AUTHENTICATION',
        time: '2014-01-26T10:32:28Z',
        id: '123e4567-e89b-12d3-a456-426655440000',
      },
    };
    message.billingCycle = {
      endDate: '2019-12-12',
      frequency: 68,
    };
    message.shippingAddress = {
      country: 'BG',
    };
    message.useAsShippingAddress = false;
    message.force3DS1 = false;
    return message;
  }

  function createThreeDsV2TokenizationMessage(): ThreeDSv2TokenizationRequestMessage {
    const message = createTokenizationMessage() as ThreeDSv2TokenizationRequestMessage;
    message.deviceFingerprintingId = DEVICE_FINGERPRINTING_ID;
    return message;
  }

  function createAuthenticationMessage(): ThreeDSv2AuthenticationRequestMessage {
    return new ThreeDSv2AuthenticationRequestMessage(AUTHENTICATION_ID, ACCOUNT_ID, INVOCATION_ID);
  }

  function createTokenizeRequest(): TokenizeRequest {
    return JSON.parse(JSON.stringify(TOKENIZE_REQUEST));
  }

  function createThreeDsV2Config(merchantEnabled = true): ThreeDsV2Config {
    return {
      merchantEnabled,
      brandsToDeviceFingerprint: ['VISA'],
    };
  }

  function createClientInfo(): ClientInfo {
    return {
      correlationId: INSTANCE_ID,
      version: '1.5.2',
      invocationId: INVOCATION_ID,
      appName: 'paysafe.js',
    };
  }
});

import * as Utils from 'component-lib/utilities';
import { CardValidation } from 'component-lib/card-validation-patterns';
import { Environment } from 'component-lib/api/environment';
import { HostedError } from 'component-lib/errors/error';
import { ThreeDSecureUtil } from 'component-lib/3-d-secure-v2/threedsecure.util';
import { TokenizationHandler } from 'component-lib/3-d-secure-v2/tokenization-handler';
import { AuthenticationHandler, AuthenticationV2Details } from 'component-lib/3-d-secure-v2/authentication-handler';
import {
  BillingAddress, SavedCardTokenizeRequest, ThreeDsV2Details, TokenizeRequest,
} from 'component-lib/exchange-models';
import { LogDetails, Logger } from 'component-lib/logger';
import { LogMessageEntity, LogType } from 'component-lib/log-message-entity';

describe('ThreeDSecureUtil', () => {
  const CARD_NUM = '11111111111111';
  const CARD_BIN = '111111';
  const API_KEY = 'apiKey';
  const SINGLEUSE_PROFILE_TOKEN = '1234trgzhu65437u';
  const PAYMENT_TOKEN_FRICTIONLESS = 'dasf432erfw';
  const PAYMENT_TOKEN_CHALLENGE = 'xaxv532zrvw';
  const PAYMENT_TOKEN_NO_3DS = 'fadm582esfw';
  const AUTHENTICATION_ID = 'acc23442-1786-11e7-b919-92ebcb67fe33';
  const ENVIRONMENT_URL = 'TEST';
  const DEVICE_FINGERPRINTING_ID = '49def67a-ed34-41bd-a665-304d316ae04a';
  const SDK_CHALLENGE_PAYLOAD = 'validPayload';
  const BRANDS_TO_DEVICE_FINGERPRINT = ['VISA', 'MASTERCARD', 'MAESTRO', 'AMERICAN_EXPRESS'];
  const CLIENT_INFO = {
    correlationId: 'INSTANCE_ID',
    apiKey: API_KEY,
    version: '1.0.0',
    appName: 'paysafe.js',
  };
  const LOG_DETAILS: LogDetails = {
    environmentUrl: ENVIRONMENT_URL,
    clientInfo: CLIENT_INFO,
  };
  const SAVED_CARD_TOKENIZE_REQUEST: SavedCardTokenizeRequest = {
    card: {
      cvv: '123',
      paymentToken: PAYMENT_TOKEN_FRICTIONLESS,
    },
    threeDSecure: {
      amount: 100,
      currency: 'USD',
      accountId: 123456,
      merchantUrl: 'http://test.com',
    },
    singleUseProfileToken: SINGLEUSE_PROFILE_TOKEN,
  };
  const TOKENIZE_REQUEST: TokenizeRequest = {
    card: {
      cardNum: CARD_NUM,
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
  const EXPECTED_THREE_DS_DETAILS_SAVED_CARD: ThreeDsV2Details = {
    tokenizeRequest: SAVED_CARD_TOKENIZE_REQUEST,
    brandsToDeviceFingerprint: BRANDS_TO_DEVICE_FINGERPRINT,
    clientInfo: CLIENT_INFO,
    apiKey: API_KEY,
    environment: ENVIRONMENT_URL,
    cardBin: CARD_BIN,
  };
  const EXPECTED_THREE_DS_DETAILS: ThreeDsV2Details = {
    tokenizeRequest: TOKENIZE_REQUEST,
    brandsToDeviceFingerprint: BRANDS_TO_DEVICE_FINGERPRINT,
    clientInfo: CLIENT_INFO,
    apiKey: API_KEY,
    environment: ENVIRONMENT_URL,
    cardBin: CARD_BIN,
  };

  let threeDsDetails: ThreeDsV2Details;
  let threeDsDetailsSavedCard: ThreeDsV2Details;

  let loggerSpy: jasmine.Spy;
  let authenticationHandlerAuthenticateSpy: jasmine.Spy;
  let authenticationHandlerAuthenticateSavedCardSpy: jasmine.Spy;
  let tokenizationHandlerTokenizeWithThreeDsSpy: jasmine.Spy;
  let tokenizationHandlerTokenizeSavedCardWithThreeDsSpy: jasmine.Spy;
  let tokenizationHandlerTokenizeWithoutThreeDsSpy: jasmine.Spy;
  let tokenizationHandlerTokenizeSavedCardWithoutThreeDsSpy: jasmine.Spy;
  let isCardBrandSupportedByMerchantSpy: jasmine.Spy;

  beforeEach(() => {
    authenticationHandlerAuthenticateSpy = spyOn(AuthenticationHandler, 'authenticate').and.returnValue(
      Promise.resolve(PAYMENT_TOKEN_CHALLENGE),
    );
    authenticationHandlerAuthenticateSavedCardSpy = spyOn(
      AuthenticationHandler,
      'authenticateSavedCard',
    ).and.returnValue(Promise.resolve(PAYMENT_TOKEN_CHALLENGE));

    tokenizationHandlerTokenizeWithThreeDsSpy = spyOn(TokenizationHandler, 'tokenizeWithThreeDS').and.returnValue(
      Promise.resolve({ paymentToken: PAYMENT_TOKEN_FRICTIONLESS }),
    );
    tokenizationHandlerTokenizeSavedCardWithThreeDsSpy = spyOn(
      TokenizationHandler,
      'tokenizeSavedCardWithThreeDS',
    ).and.returnValue(Promise.resolve({ paymentToken: PAYMENT_TOKEN_FRICTIONLESS }));

    tokenizationHandlerTokenizeWithoutThreeDsSpy = spyOn(TokenizationHandler, 'tokenizeWithoutThreeDS').and.returnValue(
      Promise.resolve(PAYMENT_TOKEN_NO_3DS),
    );
    tokenizationHandlerTokenizeSavedCardWithoutThreeDsSpy = spyOn(
      TokenizationHandler,
      'tokenizeSavedCardWithoutThreeDS',
    ).and.returnValue(Promise.resolve(PAYMENT_TOKEN_NO_3DS));
    isCardBrandSupportedByMerchantSpy = spyOn(CardValidation, 'isCardBrandSupportedByMerchant').and.returnValue(true);
    spyOn(Utils, 'loadJsFile').and.returnValue(Promise.resolve(mockThreeDsSdk() as any));

    loggerSpy = spyOn(Logger, 'log');
    threeDsDetails = JSON.parse(JSON.stringify(EXPECTED_THREE_DS_DETAILS));
    threeDsDetailsSavedCard = JSON.parse(JSON.stringify(EXPECTED_THREE_DS_DETAILS_SAVED_CARD));
  });

  it('should successfully return paymentToken for threeDS frictionless flow', (done: DoneFn) => {
    ThreeDSecureUtil.handleThreeDsV2Lifecycle(threeDsDetails)
      .then((token) => {
        expect(isCardBrandSupportedByMerchantSpy).toHaveBeenCalledWith(CARD_BIN, BRANDS_TO_DEVICE_FINGERPRINT);
        expect(tokenizationHandlerTokenizeWithThreeDsSpy).toHaveBeenCalledWith(
          EXPECTED_THREE_DS_DETAILS,
          DEVICE_FINGERPRINTING_ID,
        );
        expect(token).toEqual(PAYMENT_TOKEN_FRICTIONLESS);
        done();
      })
      .catch((error) => {
        done.fail(`Unexpected error: ${error}`);
      });
  });

  it('should successfully return paymentToken for threeDS frictionless flow with saved card', (done: DoneFn) => {
    ThreeDSecureUtil.handleThreeDsV2SavedCardLifecycle(threeDsDetailsSavedCard)
      .then((token) => {
        expect(isCardBrandSupportedByMerchantSpy).toHaveBeenCalledWith(CARD_BIN, BRANDS_TO_DEVICE_FINGERPRINT);
        expect(tokenizationHandlerTokenizeSavedCardWithThreeDsSpy).toHaveBeenCalledWith(
          EXPECTED_THREE_DS_DETAILS_SAVED_CARD,
          DEVICE_FINGERPRINTING_ID,
        );
        expect(token).toEqual(PAYMENT_TOKEN_FRICTIONLESS);
        done();
      })
      .catch((error) => {
        done.fail(`Unexpected error: ${error}`);
      });
  });

  it('should successfully return paymentToken for threeDS challenge flow', (done: DoneFn) => {
    const EXPECTED_AUTHENTICATION_DETAILS: AuthenticationV2Details = {
      environmentUrl: ENVIRONMENT_URL,
      apiKey: API_KEY,
      clientInfo: CLIENT_INFO,
      authenticationRequest: {
        card: TOKENIZE_REQUEST.card,
        billingAddress: undefined,
        threeDSecureAuthentication: {
          accountId: TOKENIZE_REQUEST.threeDSecure.accountId,
          authenticationId: AUTHENTICATION_ID,
        },
      },
    };
    mockSdkChallengePayload();
    ThreeDSecureUtil.handleThreeDsV2Lifecycle(threeDsDetails)
      .then((token) => {
        expect(isCardBrandSupportedByMerchantSpy).toHaveBeenCalledWith(CARD_BIN, BRANDS_TO_DEVICE_FINGERPRINT);
        expect(tokenizationHandlerTokenizeWithThreeDsSpy).toHaveBeenCalledWith(
          EXPECTED_THREE_DS_DETAILS,
          DEVICE_FINGERPRINTING_ID,
        );
        expect(authenticationHandlerAuthenticateSpy).toHaveBeenCalledWith(EXPECTED_AUTHENTICATION_DETAILS);
        expect(token).toEqual(PAYMENT_TOKEN_CHALLENGE);
        done();
      })
      .catch((error) => {
        done.fail(`Unexpected error: ${error}`);
      });
  });

  it('should resolve environment successfully and return paymentToken for threeDS chanllenge flow', (done: DoneFn) => {
    threeDsDetails.environment = Environment.LIVE;
    mockThreeDsSdk('LIVE');
    ThreeDSecureUtil.handleThreeDsV2Lifecycle(threeDsDetails)
      .then((token) => {
        expect(token).toEqual(PAYMENT_TOKEN_FRICTIONLESS);
        done();
      })
      .catch((error) => {
        done.fail(`Unexpected error: ${error}`);
      });
  });

  it('should successfully return paymentToken for threeDS challenge flow with saved card', (done: DoneFn) => {
    const BILLING_ADDRESS: BillingAddress = undefined;
    const EXPECTED_AUTHENTICATION_DETAILS = {
      environmentUrl: ENVIRONMENT_URL,
      apiKey: 'apiKey',
      clientInfo: CLIENT_INFO,
      authenticationRequest: {
        card: SAVED_CARD_TOKENIZE_REQUEST.card,
        billingAddress: BILLING_ADDRESS,
        threeDSecureAuthentication: {
          accountId: SAVED_CARD_TOKENIZE_REQUEST.threeDSecure.accountId,
          authenticationId: AUTHENTICATION_ID,
        },
        singleUseProfileToken: SINGLEUSE_PROFILE_TOKEN,
      },
    };
    mockSdkChallengePayload();
    ThreeDSecureUtil.handleThreeDsV2SavedCardLifecycle(threeDsDetailsSavedCard)
      .then((token) => {
        expect(isCardBrandSupportedByMerchantSpy).toHaveBeenCalledWith(CARD_BIN, BRANDS_TO_DEVICE_FINGERPRINT);
        expect(tokenizationHandlerTokenizeSavedCardWithThreeDsSpy).toHaveBeenCalledWith(
          EXPECTED_THREE_DS_DETAILS_SAVED_CARD,
          DEVICE_FINGERPRINTING_ID,
        );
        expect(authenticationHandlerAuthenticateSavedCardSpy).toHaveBeenCalledWith(EXPECTED_AUTHENTICATION_DETAILS);
        expect(token).toEqual(PAYMENT_TOKEN_CHALLENGE);
        done();
      })
      .catch((error) => {
        done.fail(`Unexpected error: ${error}`);
      });
  });

  it('should successfully return paymentToken for no threeDS flow', (done: DoneFn) => {
    isCardBrandSupportedByMerchantSpy.and.returnValue(false);
    ThreeDSecureUtil.handleThreeDsV2Lifecycle(threeDsDetails)
      .then((token) => {
        expect(isCardBrandSupportedByMerchantSpy).toHaveBeenCalledWith(CARD_BIN, BRANDS_TO_DEVICE_FINGERPRINT);
        expect(tokenizationHandlerTokenizeWithoutThreeDsSpy).toHaveBeenCalledWith(EXPECTED_THREE_DS_DETAILS);
        expect(token).toEqual(PAYMENT_TOKEN_NO_3DS);
        done();
      })
      .catch((error) => {
        done.fail(`Unexpected error: ${error}`);
      });
  });

  it('should successfully return paymentToken for no threeDS flow with saved card', (done: DoneFn) => {
    isCardBrandSupportedByMerchantSpy.and.returnValue(false);
    ThreeDSecureUtil.handleThreeDsV2SavedCardLifecycle(threeDsDetailsSavedCard)
      .then((token) => {
        expect(isCardBrandSupportedByMerchantSpy).toHaveBeenCalledWith(CARD_BIN, BRANDS_TO_DEVICE_FINGERPRINT);
        expect(tokenizationHandlerTokenizeSavedCardWithoutThreeDsSpy).toHaveBeenCalledWith(
          EXPECTED_THREE_DS_DETAILS_SAVED_CARD,
        );
        expect(token).toEqual(PAYMENT_TOKEN_NO_3DS);
        done();
      })
      .catch((error) => {
        done.fail(`Unexpected error: ${error}`);
      });
  });

  it('should throw error when tokenizeWithThreeDS result in error', (done: DoneFn) => {
    const expectedError = {
      customerVaultError: {
        code: '5068',
        message: 'Invalid expiry month',
      },
    };
    tokenizationHandlerTokenizeWithThreeDsSpy.and.returnValue(Promise.reject(expectedError));
    ThreeDSecureUtil.handleThreeDsV2Lifecycle(threeDsDetails)
      .then(() => {
        done.fail('Error must be thrown.');
      })
      .catch((error) => {
        expect(error).toEqual(expectedError);
        done();
      });
  });

  it('should throw error when threeDS authentication result in error', (done: DoneFn) => {
    const expectedError = {
      customerVaultError: {
        code: '5068',
        message: 'Invalid card number',
      },
    };
    mockSdkChallengePayload();
    authenticationHandlerAuthenticateSpy.and.returnValue(Promise.reject(expectedError));
    ThreeDSecureUtil.handleThreeDsV2Lifecycle(threeDsDetails)
      .then(() => {
        done.fail('Error must be thrown.');
      })
      .catch((error) => {
        expect(error).toEqual(expectedError);
        done();
      });
  });

  it('should throw error when tokenizeWithoutThreeDS result in error', (done: DoneFn) => {
    const expectedError = {
      customerVaultError: {
        code: '5068',
        message: 'Invalid cvv',
      },
    };
    isCardBrandSupportedByMerchantSpy.and.returnValue(false);
    tokenizationHandlerTokenizeWithoutThreeDsSpy.and.returnValue(Promise.reject(expectedError));
    ThreeDSecureUtil.handleThreeDsV2Lifecycle(threeDsDetails)
      .then(() => {
        done.fail('Error must be thrown.');
      })
      .catch((error) => {
        expect(error).toEqual(expectedError);
        done();
      });
  });

  it('should throw hosted error when threeDS start function result in unhandled error', (done: DoneFn) => {
    threeDsDetails.apiKey = '9014';
    ThreeDSecureUtil.handleThreeDsV2Lifecycle(threeDsDetails)
      .then(() => {
        done.fail('Error must be thrown.');
      })
      .catch((error) => {
        expect(error.hostedError.code).toBe('9110');
        expect(error.hostedError.detailedMessage).toBe('Unable to initiate ThreeDs SDK.');
        expect(loggerSpy).toHaveBeenCalledWith(
          new LogMessageEntity(LogType.CONVERSION, 'Unable to load 3DS SDK. 3DS SDK thrown an error: (9014) - error'),
          LOG_DETAILS,
        );
        done();
      });
  });

  it('should throw hosted error when threeDS SDK loading fail', (done: DoneFn) => {
    const win: any = window;
    win.paysafe = win.paysafe ? win.paysafe : {};
    win.paysafe.threedsecure = {
      start: (apiKey: string, options: any, func: Function): void => {
        func(undefined, { target: 'script' });
      },
    };
    ThreeDSecureUtil.handleThreeDsV2Lifecycle(threeDsDetails)
      .then(() => {
        done.fail('Error must be thrown.');
      })
      .catch((error) => {
        expect(error.hostedError.code).toBe('9110');
        expect(error.hostedError.detailedMessage).toBe('Unable to initiate ThreeDs SDK.');
        expect(loggerSpy).toHaveBeenCalledWith(
          new LogMessageEntity(LogType.CONVERSION, 'Unable to load 3DS SDK.'),
          LOG_DETAILS,
        );
        done();
      });
  });

  it('should throw hosted error when threeDS start function result in merchant configuration error', (done: DoneFn) => {
    threeDsDetails.apiKey = '9501';
    ThreeDSecureUtil.handleThreeDsV2Lifecycle(threeDsDetails)
      .then(() => {
        done.fail('Error must be thrown.');
      })
      .catch((error) => {
        expect(error.hostedError.code).toBe('9111');
        expect(error.hostedError.detailedMessage).toBe('Invalid merchant configuration setup.');
        expect(loggerSpy).toHaveBeenCalledWith(
          new LogMessageEntity(LogType.CONVERSION, 'Unable to load 3DS SDK. 3DS SDK thrown an error: (9501) - error'),
          LOG_DETAILS,
        );
        done();
      });
  });

  it('should throw threeDS error when threeDS start function result in error', (done: DoneFn) => {
    threeDsDetails.apiKey = '0000';
    ThreeDSecureUtil.handleThreeDsV2Lifecycle(threeDsDetails)
      .then(() => {
        done.fail('Error must be thrown.');
      })
      .catch((error) => {
        expect(error.hostedError.code).toBe('9013');
        expect(error.hostedError.detailedMessage).toBe('Invalid apiKey parameter.');
        expect(loggerSpy).toHaveBeenCalledWith(
          new LogMessageEntity(
            LogType.CONVERSION,
            'Unable to load 3DS SDK. 3DS SDK thrown an error: (9013) - Invalid apiKey parameter.',
          ),
          LOG_DETAILS,
        );
        done();
      });
  });

  it('should throw error when threeDS challenge function result in error', (done: DoneFn) => {
    threeDsDetails.apiKey = '0001';
    mockSdkChallengePayload();
    ThreeDSecureUtil.handleThreeDsV2Lifecycle(threeDsDetails)
      .then(() => {
        done.fail('Error must be thrown.');
      })
      .catch((error) => {
        expect(error.hostedError.code).toBe('9114');
        expect(error.hostedError.detailedMessage).toBe('Unable to initiate ThreeDs SDK challenge.');
        expect(loggerSpy).toHaveBeenCalledWith(
          new LogMessageEntity(
            LogType.CONVERSION,
            'Unsuccessful 3DS challenge. 3DS SDK thrown an error: (9014) - error',
          ),
          LOG_DETAILS,
        );
        done();
      });
  });

  function mockThreeDsSdk(environmentUrl?: string): void {
    const win: any = window;
    win.paysafe = win.paysafe ? win.paysafe : {};
    win.paysafe.threedsecure = {
      start: (apiKey: string, options: any, func: Function): void => {
        expect(options).toEqual({
          environment: environmentUrl || ENVIRONMENT_URL,
          accountId: TOKENIZE_REQUEST.threeDSecure.accountId,
          card: {
            cardBin: CARD_NUM.slice(0, 6),
          },
        });
        return mockStartRespone(apiKey, DEVICE_FINGERPRINTING_ID, func);
      },
      challenge: (apiKey: string, options: any, func: Function): void => {
        expect(options).toEqual({
          environment: environmentUrl || ENVIRONMENT_URL,
          sdkChallengePayload: SDK_CHALLENGE_PAYLOAD,
        });
        return mockChallengeRespone(apiKey, AUTHENTICATION_ID, func);
      },
    };
  }

  function mockStartRespone(apiKey: string, validResponse: any, func: Function): void {
    switch (apiKey) {
      case API_KEY:
      case '0001':
        func(validResponse);
        return;
      case '9014':
        func(undefined, {
          code: '9014',
          detailedMessage: 'error',
        });
        return;
      case '9501':
        func(undefined, {
          code: '9501',
          detailedMessage: 'error',
        });
        return;
      case '0000':
        func(undefined, HostedError.createInvalidApiKeyError());
        return;
      default:
        func(validResponse);
    }
  }

  function mockChallengeRespone(apiKey: string, validResponse: any, func: Function): void {
    switch (apiKey) {
      case API_KEY:
        func(validResponse);
        return;
      case '0001':
        func(undefined, {
          code: '9014',
          detailedMessage: 'error',
        });
        return;
      default:
        func(undefined, HostedError.createInvalidApiKeyError());
    }
  }

  function mockSdkChallengePayload(): void {
    const payload = Promise.resolve({
      threeDSecure: {
        sdkChallengePayload: SDK_CHALLENGE_PAYLOAD,
      },
    });
    tokenizationHandlerTokenizeWithThreeDsSpy.and.returnValue(payload);
    tokenizationHandlerTokenizeSavedCardWithThreeDsSpy.and.returnValue(payload);
  }
});

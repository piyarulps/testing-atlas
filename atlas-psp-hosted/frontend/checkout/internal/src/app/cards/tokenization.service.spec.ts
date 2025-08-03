import * as Util from 'hosted-utils';
import { BehaviorSubject } from 'rxjs';
import { CheckoutDetailsService } from 'internal/src/app/shared/services/checkout-details.service';
import { ErrorHandlerService } from 'internal/src/app/cards/error-handler.service';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { SavedCardsService } from 'internal/src/app/cards/saved-cards.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TestBed } from '@angular/core/testing';
import { ThreeDSecureService } from 'internal/src/app/shared/services/threedsecure.service';
import { TokenizationService } from 'internal/src/app/cards/tokenization.service';
import { AuthenticationService, Details } from 'internal/src/app/cards/authentication.service';
import {
  BillingAddress,
  CommunicationProvider,
  ShippingAddress,
  ThreeDSv2Options,
} from 'internal/src/app/shared/providers/communication.provider';
import {
  CommunicationError,
  CommunicationErrorCallback,
  ErrorType,
} from 'internal/src/app/shared/helpers/error-mapping.helper';

describe('[UNIT TEST] TokenizationService.', () => {
  const CARD_NUMBER = '4111111111111111';
  const CARD_BIN = '411111';
  const CVV = '123';
  const PAYMENT_TOKEN = 'testPaymentToken';
  const HOLDER_NAME = 'John Smith';
  const INSTANCE_ID = 'abb23442-4782-11e7-a919-92ebcb67fe33';
  const VERSION = '1.0.0';
  const SINGLE_USE_PROFILE_TOKEN = 'testSingleUseProfileToken';

  const CLIENT_INFO: Util.ClientInfo = {
    correlationId: INSTANCE_ID,
    version: VERSION,
    invocationId: 'invocationId123',
    appName: 'paysafe.checkout',
  };

  const THREE_DS_V2_OPTIONS: ThreeDSv2Options = {
    authenticationPurpose: 'INSTALMENT_TRANSACTION',
    maxAuthorizationsForInstalmentPayment: 5,
    billingCycle: {
      endDate: '2020-01-26',
      frequency: 5,
    },
  };

  const noop: any = (): void => { /** Empty Function */ };

  let billingAddress: BillingAddress;
  let shippingAddress: ShippingAddress;
  let tokenizationRequest: Util.TokenizeRequest;
  let details: Details;
  let requestWithThreeDsV2: Util.TokenizeRequest;
  let tokenizationService: TokenizationService;

  let setupConfig: SetupConfigProvider;

  let savedCardDetails: Details;
  let savedCardRequest: Util.SavedCardTokenizeRequest;

  let ajaxRequestSendSpy: jasmine.Spy;
  let internalLoggerServiceLogSpy: jasmine.Spy;
  let authenticationServiceRedirectToBankUrlSpy: jasmine.Spy;
  let errorHandlerHandleBackendErrorSpy: jasmine.Spy;
  let handleThreeDsV2LifecycleSpy: jasmine.Spy;
  let handleThreeDsV2SavedCardLifecycleSpy: jasmine.Spy;
  let isProvidedSpy: jasmine.Spy;

  beforeEach(() => {
    const authenticationService: jasmine.SpyObj<AuthenticationService> = jasmine.createSpyObj(
      'AuthenticationService',
      ['redirectToBankUrl'],
    );
    const loggerService: jasmine.SpyObj<InternalLoggerService> = jasmine.createSpyObj(
      'InternalLoggerService',
      ['log'],
    );
    const errorHandlerService: jasmine.SpyObj<ErrorHandlerService> = jasmine.createSpyObj(
      'ErrorHandlerService',
      ['handleBackendError'],
    );
    const savedCardsService: jasmine.SpyObj<SavedCardsService> = jasmine.createSpyObj(
      'SavedCardsService',
      ['selectCard'],
    );
    const threeDSecureService: jasmine.SpyObj<ThreeDSecureService> = jasmine.createSpyObj(
      'ThreeDSecureService',
      ['handleThreeDsV2Lifecycle', 'handleThreeDsV2SavedCardLifecycle'],
    );

    savedCardsService.selectedCard = new BehaviorSubject({
      cardBin: 'testBin',
      lastDigits: '3434',
      cardExpiry: {
        month: '11',
        year: '21',
      },
      holderName: 'John Doe',
      paymentToken: 'testPaymentToken',
    });
    isProvidedSpy = spyOn(Util.BasicValidation, 'isProvided').and.callThrough();

    constructObjects();

    TestBed.configureTestingModule({
      providers: [
        TokenizationService,
        SetupConfigProvider,
        CommunicationProvider,
        CheckoutDetailsService,
        { provide: ThreeDSecureService, useValue: threeDSecureService },
        { provide: ErrorHandlerService, useValue: errorHandlerService },
        { provide: AuthenticationService, useValue: authenticationService },
        { provide: InternalLoggerService, useValue: loggerService },
      ],
    }).compileComponents();

    tokenizationService = TestBed.get(TokenizationService);
    setupConfig = TestBed.get(SetupConfigProvider);

    ajaxRequestSendSpy = spyOn(Util.AjaxRequest, 'send').and.stub();
    spyOn(Util, 'generateGUID').and.returnValue('invocationId123');
    authenticationServiceRedirectToBankUrlSpy = authenticationService.redirectToBankUrl;
    internalLoggerServiceLogSpy = loggerService.log;
    errorHandlerHandleBackendErrorSpy = errorHandlerService.handleBackendError;
    handleThreeDsV2LifecycleSpy = threeDSecureService.handleThreeDsV2Lifecycle;
    handleThreeDsV2SavedCardLifecycleSpy = threeDSecureService.handleThreeDsV2SavedCardLifecycle;

    setupConfig.apiKey = details.apiKey;
    setupConfig.version = VERSION;
    setupConfig.instanceId = INSTANCE_ID;
    setupConfig.amount = 12;
    setupConfig.currency = 'USD';
    setupConfig.companyName = 'Merchant Shop';
    setupConfig.environment = details.environmentUrl;
    setupConfig.imageUrl = '';
    setupConfig.accounts = { CC: details.accountId };
    setupConfig.locale = 'BG';
    setupConfig.merchantUrl = 'https://example.com';
    setupConfig.threeDS = { useThreeDSecureVersion2: false };
    setupConfig.singleUseProfileToken = SINGLE_USE_PROFILE_TOKEN;
  });

  it('should invoke ajax handler with correct request body', () => {
    setupConfig.accounts = { CC: undefined };
    const expectedData: Util.RequestData = {
      apiKey: 'test',
      clientInfo: CLIENT_INFO,
      body: tokenizationRequest,
    };
    tokenize(
      noop,
      noop,
    );
    expect(ajaxRequestSendSpy).toHaveBeenCalledWith(
      jasmine.any(String),
      expectedData,
      jasmine.any(Function),
      jasmine.any(Function),
    );
  });

  it('should invoke ajax handler with saved card in the request body', () => {
    setupConfig.accounts = { CC: undefined };
    const expectedData: Util.RequestData = {
      apiKey: 'test',
      clientInfo: CLIENT_INFO,
      body: savedCardRequest,
    };
    tokenizeSavedCard(
      noop,
      noop,
    );
    expect(ajaxRequestSendSpy).toHaveBeenCalledWith(
      jasmine.any(String),
      expectedData,
      jasmine.any(Function),
      jasmine.any(Function),
    );
  });

  it('should invoke ajax handler with saved card and threeDs details in the request body', () => {
    const expectedBody: Util.SavedCardTokenizeRequest = JSON.parse(
      JSON.stringify(savedCardRequest),
    );
    expectedBody.threeDSecure = {
      amount: setupConfig.amount,
      currency: setupConfig.currency,
      accountId: setupConfig.accounts.CC,
      merchantUrl: setupConfig.merchantUrl,
    };
    const expectedData: Util.RequestData = {
      apiKey: 'test',
      clientInfo: CLIENT_INFO,
      body: expectedBody,
    };
    tokenizeSavedCard(
      noop,
      noop,
    );
    expect(ajaxRequestSendSpy).toHaveBeenCalledWith(
      jasmine.any(String),
      expectedData,
      jasmine.any(Function),
      jasmine.any(Function),
    );
  });

  it('should invoke success callback with token on success', (done: DoneFn) => {
    const result: Util.BasicResponse = {
      paymentToken: 'dasf432erfw',
    };
    ajaxRequestSendSpy.and.callFake(
      (url: string, data: Util.RequestData, onError: Function, onSuccess: Function) => {
        onSuccess(result);
      },
    );
    tokenize(
      () => {
        fail('Error callback invoked');
      },
      (token: string) => {
        expect(isProvidedSpy).toHaveBeenCalledWith(setupConfig.amount);
        expect(isProvidedSpy).toHaveBeenCalledWith(setupConfig.currency);
        expect(isProvidedSpy).toHaveBeenCalledWith(setupConfig.accounts.CC);
        expect(token).toEqual(result.paymentToken);
        done();
      },
    );
  });

  it('should invoke success callback with token on tokenizeSavedCard success', (done: DoneFn) => {
    const result: Util.BasicResponse = {
      paymentToken: 'dasf432erfw',
    };
    ajaxRequestSendSpy.and.callFake(
      (url: string, data: Util.RequestData, onError: Function, onSuccess: Function) => {
        onSuccess(result);
      },
    );
    tokenizeSavedCard(
      () => {
        fail('Error callback invoked');
      },
      (token: string) => {
        expect(isProvidedSpy).toHaveBeenCalledWith(setupConfig.amount);
        expect(isProvidedSpy).toHaveBeenCalledWith(setupConfig.currency);
        expect(isProvidedSpy).toHaveBeenCalledWith(setupConfig.accounts.CC);
        expect(token).toEqual(result.paymentToken);
        done();
      },
    );
  });

  it('should call AuthenticationService with correct params', () => {
    const result: Util.TokenizeResponse = {
      error: undefined,
      threeDSecure: {
        id: details.enrollmentId,
        acsURL: details.acsUrl,
        paReq: details.paReq,
      },
    };
    ajaxRequestSendSpy.and.callFake(
      (url: string, data: Util.RequestData, onError: Function, onSuccess: Function) => {
        onSuccess(result);
      },
    );
    tokenize(
      noop,
      noop,
    );
    expect(authenticationServiceRedirectToBankUrlSpy).toHaveBeenCalledWith(
      details,
      jasmine.any(Function),
      jasmine.any(Function),
    );
  });

  it('should call AuthenticationService on tokenizeSavedCard with correct params', () => {
    const result: Util.TokenizeResponse = createResult();
    ajaxRequestSendSpy.and.callFake(
      (url: string, data: Util.RequestData, onError: Function, onSuccess: Function) => {
        onSuccess(result);
      },
    );
    tokenizeSavedCard(
      noop,
      noop,
    );
    expect(authenticationServiceRedirectToBankUrlSpy).toHaveBeenCalledWith(
      savedCardDetails,
      jasmine.any(Function),
      jasmine.any(Function),
    );
  });

  it('should call AuthenticationService on tokenizeSavedCard with correct params and holder name', () => {
    const result: Util.TokenizeResponse = createResult();
    ajaxRequestSendSpy.and.callFake(
      (url: string, data: Util.RequestData, onError: Function, onSuccess: Function) => {
        onSuccess(result);
      },
    );

    tokenizationService.tokenizeSavedCard(
      PAYMENT_TOKEN,
      CARD_BIN,
      CVV,
      HOLDER_NAME,
      billingAddress,
      shippingAddress,
      noop,
      noop,
    );

    savedCardDetails.basicRequest.card.holderName = HOLDER_NAME;
    expect(authenticationServiceRedirectToBankUrlSpy).toHaveBeenCalledWith(
      savedCardDetails,
      jasmine.any(Function),
      jasmine.any(Function),
    );
  });

  it('should log tokenize function call with 3ds conversion message', () => {
    tokenize(
      noop,
      noop,
    );
    expect(internalLoggerServiceLogSpy).toHaveBeenCalledWith(
      new Util.LogMessageEntity(Util.LogType.CONVERSION, 'Tokenize function call with 3DS.'),
    );
  });

  it('should log tokenizeSavedCard function call with 3ds conversion message', () => {
    tokenizeSavedCard(
      noop,
      noop,
    );
    expect(internalLoggerServiceLogSpy).toHaveBeenCalledWith(
      new Util.LogMessageEntity(Util.LogType.CONVERSION, 'Tokenize function call with 3DS.'),
    );
  });

  it('should log tokenize function call conversion message', () => {
    setupConfig.accounts.CC = undefined;
    tokenize(
      noop,
      noop,
    );
    expect(internalLoggerServiceLogSpy).toHaveBeenCalledWith(
      new Util.LogMessageEntity(Util.LogType.CONVERSION, 'Tokenize function call.'),
    );
  });

  it('should log tokenizeSavedCard function call conversion message', () => {
    setupConfig.accounts.CC = undefined;
    tokenizeSavedCard(
      noop,
      noop,
    );
    expect(internalLoggerServiceLogSpy).toHaveBeenCalledWith(
      new Util.LogMessageEntity(Util.LogType.CONVERSION, 'Tokenize function call.'),
    );
  });

  it('should invoke error callback on error from ajax handler', (done: DoneFn) => {
    ajaxRequestSendSpy.and.callFake((url: string, data: Util.RequestData, onError: Function) => { onError(); });
    tokenize(
      () => {
        expect(errorHandlerHandleBackendErrorSpy).toHaveBeenCalled();
        done();
      },
      () => {
        fail('Success callback invoked');
      },
    );
  });

  it('should invoke error callback on error from tokenizeSavedCard ajax handler', (done: DoneFn) => {
    ajaxRequestSendSpy.and.callFake((url: string, data: Util.RequestData, onError: Function) => { onError(); });
    tokenizeSavedCard(
      () => {
        expect(errorHandlerHandleBackendErrorSpy).toHaveBeenCalled();
        done();
      },
      () => {
        fail('Success callback invoked');
      },
    );
  });

  it('should invoke handleThreeDsV2Lifecycle with ThreeDSecureV2 options in the tokenize request', (done: DoneFn) => {
    setupConfig.threeDS = {
      useThreeDSecureVersion2: true,
      ...THREE_DS_V2_OPTIONS,
    };
    handleThreeDsV2LifecycleSpy.and.callFake(
      (request: Util.TokenizeRequest) => {
        expect(request).toEqual(requestWithThreeDsV2);
        done();
        return Promise.resolve('dasf432erfw');
      },
    );
    tokenize(
      noop,
      noop,
    );
  });

  it('should invoke success callback with token on success from handleThreeDsV2Lifecycle', (done: DoneFn) => {
    setupConfig.threeDS.useThreeDSecureVersion2 = true;
    const expectedPaymentToken = 'dasf432erfw';
    handleThreeDsV2LifecycleSpy.and.returnValue(
      Promise.resolve(expectedPaymentToken),
    );
    tokenize(
      () => {
        done.fail('Error callback invoked');
      },
      (paymentToken: string) => {
        expect(paymentToken).toEqual(expectedPaymentToken);
        done();
      },
    );
  });

  it('should invoke error callback on hosted error from handleThreeDsV2Lifecycle', (done: DoneFn) => {
    setupConfig.threeDS.useThreeDSecureVersion2 = true;
    const expectedError: any = {
      hostedError: Util.HostedError.createInvalidApiKeyError(),
    };
    handleThreeDsV2LifecycleSpy.and.returnValue(Promise.reject(expectedError));
    tokenize(
      (error: CommunicationError) => {
        expect(errorHandlerHandleBackendErrorSpy).not.toHaveBeenCalled();
        expect(error).toEqual({
          error: expectedError.hostedError,
          type: ErrorType.Callback,
        });
        done();
      },
      () => {
        done.fail('Success callback invoked');
      },
    );
  });

  it('should invoke error callback on customerVault error from handleThreeDsV2Lifecycle', (done: DoneFn) => {
    setupConfig.threeDS.useThreeDSecureVersion2 = true;

    const expectedError: any = {
      customerVaultError: 'Error',
      originalData: 'Data',
      status: 400,
    };
    handleThreeDsV2LifecycleSpy.and.returnValue(Promise.reject(expectedError));
    tokenize(
      () => {
        expect(errorHandlerHandleBackendErrorSpy).toHaveBeenCalledWith(
          expectedError.customerVaultError,
          expectedError.originalData,
          expectedError.status,
        );
        done();
      },
      () => {
        done.fail('Success callback invoked');
      },
    );
  });

  it('should return paymentToken when tokenizeSavedCard '
      + 'with useThreeDSecureVersion2=true and correct threeDSecure params',
  (done: DoneFn) => {
    setupConfig.threeDS.useThreeDSecureVersion2 = true;
    const expectedPaymentToken = 'dasf432erfw';
    handleThreeDsV2SavedCardLifecycleSpy.and.returnValue(Promise.resolve(expectedPaymentToken));
    tokenizeSavedCard(
      () => {
        done.fail('Error callback invoked');
      },
      (paymentToken: string) => {
        expect(paymentToken).toEqual(expectedPaymentToken);
        done();
      },
    );
  });

  it('should return error when tokenizeSavedCard with useThreeDSecureVersion2=true and hosted rejection',
    (done: DoneFn) => {
      setupConfig.threeDS.useThreeDSecureVersion2 = true;
      const expectedError: any = { hostedError: Util.HostedError.createInvalidApiKeyError() };
      handleThreeDsV2SavedCardLifecycleSpy.and.returnValue(Promise.reject(expectedError));
      tokenizeSavedCard(
        (error: CommunicationError) => {
          expect(errorHandlerHandleBackendErrorSpy).not.toHaveBeenCalled();
          expect(error).toEqual({
            error: expectedError.hostedError,
            type: ErrorType.Callback,
          });
          done();
        },
        () => {
          done.fail('Success callback invoked');
        },
      );
    });

  it('should return error when tokenizeSavedCard with useThreeDSecureVersion2=true and customerVault error',
    (done: DoneFn) => {
      setupConfig.threeDS.useThreeDSecureVersion2 = true;
      const expectedError: any = {
        customerVaultError: 'Error',
        originalData: 'Data',
        status: 400,
      };
      handleThreeDsV2SavedCardLifecycleSpy.and.returnValue(Promise.reject(expectedError));
      tokenizeSavedCard(
        () => {
          expect(errorHandlerHandleBackendErrorSpy).toHaveBeenCalledWith(
            expectedError.customerVaultError,
            expectedError.originalData,
            expectedError.status,
          );
          done();
        },
        () => {
          done.fail('Success callback invoked');
        },
      );
    });

  function constructObjects(): void {
    billingAddress = {
      city: 'Pernik',
      country: 'CA',
      zip: '2300',
      street: 'Ivan Rilski',
      state: 'ON',
      street2: 'Ivan Rilski 2',
    };
    shippingAddress = {
      recipientName: 'Brian Robinson',
      street: '4th Floor',
      street2: 'Unit #34',
      city: 'San Jose',
      country: 'US',
      zip: '95131',
      state: 'CA',
    };
    savedCardRequest = {
      card: {
        cvv: CVV,
        paymentToken: PAYMENT_TOKEN,
      },
      singleUseProfileToken: SINGLE_USE_PROFILE_TOKEN,
      billingAddress,
    };
    savedCardDetails = {
      apiKey: 'test',
      acsUrl: 'https://acs.url/',
      accountId: 12345,
      environmentUrl: 'TEST',
      enrollmentId: '1234567',
      paReq: '743thewioty75th',
      basicRequest: savedCardRequest,
      clientInfo: CLIENT_INFO,
    };
    tokenizationRequest = {
      card: {
        cardNum: CARD_NUMBER,
        cardExpiry: {
          month: '10',
          year: '2020',
        },
        cvv: CVV,
        holderName: HOLDER_NAME,
      },
      billingAddress,
    };
    details = {
      apiKey: 'test',
      acsUrl: 'https://acs.url/',
      accountId: 12345,
      environmentUrl: 'TEST',
      enrollmentId: '1234567',
      paReq: '743thewioty75th',
      basicRequest: tokenizationRequest,
      clientInfo: CLIENT_INFO,
    };
    requestWithThreeDsV2 = {
      ...tokenizationRequest,
      threeDSecure: {
        amount: 12,
        currency: 'USD',
        merchantUrl: 'https://example.com',
        accountId: 12345,
        ...THREE_DS_V2_OPTIONS,
      },
      shippingAddress,
    };
  }

  function tokenize(onError: CommunicationErrorCallback, onSuccess: (token: string) => void): void {
    tokenizationService.tokenize(
      CARD_NUMBER,
      '10 / 20',
      CVV,
      HOLDER_NAME,
      billingAddress,
      shippingAddress,
      onError,
      onSuccess,
    );
  }

  function tokenizeSavedCard(
    onError: CommunicationErrorCallback,
    onSuccess: (token: string) => void,
  ): void {
    tokenizationService.tokenizeSavedCard(
      PAYMENT_TOKEN,
      CARD_BIN,
      CVV,
      null,
      billingAddress,
      shippingAddress,
      onError,
      onSuccess,
    );
  }

  function createResult(): Util.TokenizeResponse {
    const result: Util.TokenizeResponse = {
      error: undefined,
      threeDSecure: {
        id: details.enrollmentId,
        acsURL: details.acsUrl,
        paReq: details.paReq,
      },
    };
    return result;
  }
});

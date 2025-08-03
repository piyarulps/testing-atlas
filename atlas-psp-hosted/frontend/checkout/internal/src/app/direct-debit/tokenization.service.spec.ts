import * as Util from 'hosted-utils';
import { BillingAddressProvider } from 'internal/src/app/direct-debit/billing-address.provider';
import { CheckoutDetailsService } from 'internal/src/app/shared/services/checkout-details.service';
import { CommunicationErrorCallback } from 'internal/src/app/shared/helpers/error-mapping.helper';
import { ErrorHandlerService } from 'internal/src/app/direct-debit/error-handler.service';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TestBed } from '@angular/core/testing';
import { TokenizationService } from 'internal/src/app/direct-debit/tokenization.service';
import { BillingAddress, CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';

describe('[UNIT TEST] TokenizationService - Direct Debit.', () => {
  const HOLDER_NAME = 'John Smith';
  const INSTANCE_ID = 'abb23442-4782-11e7-a919-92ebcb67fe33';
  const VERSION = '1.0.0';
  const ACCOUNT_NUMBER = '123';
  const TRANSIT_NUMBER = '456';
  const INSTITUTION_ID = '789';
  const ROUTING_NUMBER = '123456789';
  const ACCOUNT_TYPE = 'CHECKING';
  const TOKENIZE_DD_EFT_URI = 'checkout/api/v1/directdebit/eft/tokenize';
  const TOKENIZE_DD_ACH_URI = 'checkout/api/v1/directdebit/ach/tokenize';

  const BILLING_ADDRESS: BillingAddress = {
    city: 'Pernik',
    country: 'CA',
    zip: '2300',
    street: 'Ivan Rilski',
    state: 'ON',
    street2: 'Ivan Rilski 2',
  };

  const noop: any = (): void => { /** Empty Function */ };

  type EftTokenizationRequest = {
    accountHolderName: string;
    accountNumber: string;
    transitNumber: string;
    institutionId: string;
    billingAddress: BillingAddressDirectDebit;
  };

  type AchTokenizationRequest = {
    accountNumber: string;
    routingNumber: string;
    accountType: string;
    accountHolderName: string;
    billingAddress: BillingAddressDirectDebit;
  };

  type BillingAddressDirectDebit = {
    city: string;
    country: string;
    zip: string;
    street: string;
    street2?: string;
    state?: string;
  };

  const EFT_REQUEST: EftTokenizationRequest = {
    accountHolderName: HOLDER_NAME,
    accountNumber: ACCOUNT_NUMBER,
    transitNumber: TRANSIT_NUMBER,
    institutionId: INSTITUTION_ID,
    billingAddress: BILLING_ADDRESS,
  };

  const ACH_REQUEST: AchTokenizationRequest = {
    accountNumber: ACCOUNT_NUMBER,
    routingNumber: ROUTING_NUMBER,
    accountType: ACCOUNT_TYPE,
    accountHolderName: HOLDER_NAME,
    billingAddress: BILLING_ADDRESS,
  };

  const CLIENT_INFO: Util.ClientInfo = {
    correlationId: INSTANCE_ID,
    version: VERSION,
    invocationId: 'invocationId123',
    appName: 'paysafe.checkout',
  };

  let tokenizationService: jasmine.SpyObj<TokenizationService>;
  let setupConfig: jasmine.SpyObj<SetupConfigProvider>;
  let ajaxRequestSendSpy: jasmine.Spy;
  let internalLoggerServiceLogSpy: jasmine.Spy;
  let errorHandlerHandleBackendErrorSpy: jasmine.Spy;
  let billingAddressProviderGetBillingAddressSpy: jasmine.Spy;

  beforeEach(() => {
    const loggerService: jasmine.SpyObj<InternalLoggerService> = jasmine.createSpyObj('InternalLoggerService', ['log']);
    const errorHandlerService: jasmine.SpyObj<ErrorHandlerService> = jasmine.createSpyObj('ErrorHandlerService', [
      'handleBackendError',
    ]);
    const billingAddressProvider: jasmine.SpyObj<BillingAddressProvider> = jasmine.createSpyObj(
      'BillingAddressProvider',
      ['getBillingAddress'],
    );
    billingAddressProvider.getBillingAddress.and.returnValue(BILLING_ADDRESS);
    billingAddressProviderGetBillingAddressSpy = billingAddressProvider.getBillingAddress;

    TestBed.configureTestingModule({
      providers: [
        TokenizationService,
        SetupConfigProvider,
        CommunicationProvider,
        CheckoutDetailsService,
        { provide: ErrorHandlerService, useValue: errorHandlerService },
        { provide: InternalLoggerService, useValue: loggerService },
        { provide: BillingAddressProvider, useValue: billingAddressProvider },
      ],
    }).compileComponents();

    tokenizationService = TestBed.get(TokenizationService);
    setupConfig = TestBed.get(SetupConfigProvider);

    ajaxRequestSendSpy = spyOn(Util.AjaxRequest, 'send').and.stub();
    spyOn(Util, 'generateGUID').and.returnValue('invocationId123');
    internalLoggerServiceLogSpy = loggerService.log;
    errorHandlerHandleBackendErrorSpy = errorHandlerService.handleBackendError;

    setupConfig.apiKey = 'test';
    setupConfig.version = VERSION;
    setupConfig.instanceId = INSTANCE_ID;
    setupConfig.amount = 12;
    setupConfig.currency = 'USD';
    setupConfig.companyName = 'Merchant Shop';
    setupConfig.environment = 'TEST';
    setupConfig.imageUrl = '';
    setupConfig.accounts = { CC: 12345 };
    setupConfig.locale = 'BG';
  });

  [
    { tokenize: tokenizeEft, requestBody: EFT_REQUEST, requestUri: TOKENIZE_DD_EFT_URI },
    { tokenize: tokenizeAch, requestBody: ACH_REQUEST, requestUri: TOKENIZE_DD_ACH_URI },
  ].forEach((context) => {
    it('should invoke ajax handler with correct request body', () => {
      const expectedData: Util.RequestData = {
        apiKey: 'test',
        clientInfo: CLIENT_INFO,
        body: context.requestBody,
      };
      context.tokenize(
        noop,
        noop,
      );
      expect(ajaxRequestSendSpy).toHaveBeenCalledWith(
        setupConfig.environment + context.requestUri,
        expectedData,
        jasmine.any(Function),
        jasmine.any(Function),
        jasmine.any(Function),
      );
      expect(billingAddressProviderGetBillingAddressSpy).toHaveBeenCalledTimes(1);
    });
  });

  [tokenizeEft, tokenizeAch].forEach((tokenize) => {
    it('should invoke success callback with token on success', (done: DoneFn) => {
      const result: Util.BasicResponse = {
        paymentToken: '123',
      };
      ajaxRequestSendSpy.and.callFake((url: string, data: Util.RequestData, onError: Function, onSuccess: Function) => {
        onSuccess(result);
      });
      tokenize(
        () => {
          fail('Error callback invoked');
        },
        (token: string) => {
          expect(token).toEqual(result.paymentToken);
          done();
        },
      );
    });
  });

  [tokenizeEft, tokenizeAch].forEach((tokenize) => {
    it('should log tokenize function call conversion message', () => {
      setupConfig.instanceId = undefined;
      tokenize(
        noop,
        noop,
      );
      expect(internalLoggerServiceLogSpy).toHaveBeenCalledWith(
        new Util.LogMessageEntity(Util.LogType.CONVERSION, 'Tokenize function call.'),
      );
    });
  });

  [tokenizeEft, tokenizeAch].forEach((tokenize) => {
    it('should invoke error callback on error from ajax handler', (done: DoneFn) => {
      ajaxRequestSendSpy.and.callFake((url: string, data: Util.RequestData, onError: Function) => {
        onError();
      });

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
  });

  function tokenizeEft(onError: CommunicationErrorCallback, onSuccess: (token: string) => void): void {
    tokenizationService.tokenizeEft(ACCOUNT_NUMBER, TRANSIT_NUMBER, INSTITUTION_ID, HOLDER_NAME, onError, onSuccess);
  }

  function tokenizeAch(onError: CommunicationErrorCallback, onSuccess: (token: string) => void): void {
    tokenizationService.tokenizeAch(ACCOUNT_NUMBER, ROUTING_NUMBER, ACCOUNT_TYPE, HOLDER_NAME, onError, onSuccess);
  }
});

import { ApmApiService } from 'internal/src/app/shared/apm/apm-api.service';
import { ApmInvocationIdService } from 'internal/src/app/shared/apm/apm-invocation-id.service';
import { ApmRequestService } from 'internal/src/app/shared/apm/apm-request.service';
import { ApmResponseService } from 'internal/src/app/shared/apm/apm-response.service';
import { CheckoutDetailsService } from 'internal/src/app/shared/services/checkout-details.service';
import { CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { PaymentResultService } from 'internal/src/app/shared/services/payment-result.service';
import { PaymentTokenMetaInfo } from 'common/communication-contract';
import { RouterTestingModule } from '@angular/router/testing';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import {
  AjaxRequest, LogMessageEntity, LogType, RequestData,
} from 'hosted-utils';

import {
  ApmError,
  ApmPaymentLookup,
  ApmToken,
  ApmTokenizationDataRequest,
} from 'internal/src/app/shared/apm/apm.model';
import {
  async, discardPeriodicTasks, fakeAsync, TestBed, tick,
} from '@angular/core/testing';
import { CommunicationError, ErrorType } from 'internal/src/app/shared/helpers/error-mapping.helper';

describe('[UNIT TEST] ApmApiService.', () => {
  const INSTANCE_ID = 'abb23442-4782-11e7-a919-92ebcb67fe33';
  const VERSION = '1.0.0';
  const GENERATED_ID = 'cf7c2a95-7890-42d8-9919-9539862b246e';

  let apmApiService: ApmApiService;
  let internalLoggerService: jasmine.SpyObj<InternalLoggerService>;
  let setupConfig: jasmine.SpyObj<SetupConfigProvider>;
  let ajaxRequestSendSpy: jasmine.Spy;
  let ajaxRequestGetSpy: jasmine.Spy;
  let apmRequestService: jasmine.SpyObj<ApmRequestService>;
  let apmResponseService: jasmine.SpyObj<ApmResponseService>;
  let navigationService: jasmine.SpyObj<NavigationService>;
  let newWindowCloseSpy: jasmine.Spy;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        ApmApiService,
        ApmResponseService,
        ApmRequestService,
        ModalStateService,
        CommunicationProvider,
        InternalLoggerService,
        NavigationService,
        SetupConfigProvider,
        CheckoutDetailsService,
        PaymentResultService,
        ApmInvocationIdService,
      ],
    }).compileComponents();

    createServices();
    createSpies();

    window.onbeforeunload = (): string =>
      'Oh no!';
  }));

  it('should make a payment', fakeAsync(() => {
    spyOn(apmResponseService, 'handlePaymentLookupSuccess').and.callThrough();
    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function, onSuccess: Function) => {
      onSuccess(createApmToken());
    });
    ajaxRequestGetSpy.and.callFake((url: string, data: RequestData, onError: Function, onSuccess: Function) => {
      onSuccess(createPaymentLooukup());
    });

    apmApiService.pay(PaymentTokenMetaInfo.INTERAC);
    tick(500);

    const expectedPayment: ApmPaymentLookup = createPaymentLooukup();
    expect(window.open).toHaveBeenCalledWith(`http://psc.com/checkout/${VERSION}/progress.html`, '_blank');
    expect(apmResponseService.handlePaymentLookupSuccess).toHaveBeenCalledWith(expectedPayment);

    discardPeriodicTasks();
  }));

  it('should handle tokenization failure', async(() => {
    spyOn(apmResponseService, 'onTokenizationError');
    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function) => {
      onError(createApmError());
    });

    apmApiService.pay(PaymentTokenMetaInfo.PAYSAFECARD);

    const expectedError: CommunicationError = createCommunicationError();
    expect(apmResponseService.onTokenizationError).toHaveBeenCalledWith(expectedError);
  }));

  it('should close the tab when remote errors occurs', async(() => {
    spyOn(apmResponseService, 'onTokenizationError');
    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function) => {
      onError(createApmError());
    });

    apmApiService.pay(PaymentTokenMetaInfo.PAYSAFECARD);

    expect(newWindowCloseSpy).toHaveBeenCalled();
  }));

  it('should notify merchant that account is misconfigured when bad request is made', async(() => {
    spyOn(apmResponseService, 'onTokenizationError');
    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function) => {
      onError(createApmError(), null, 400);
    });

    apmApiService.pay(PaymentTokenMetaInfo.PAYSAFECARD);

    const expectedError: CommunicationError = createAccountError();
    const actualError: CommunicationError = apmResponseService.onTokenizationError.calls.mostRecent().args[0];
    expect(actualError.error.detailedMessage).toEqual(expectedError.message);
    expect(actualError.type).toEqual(expectedError.type);
  }));

  it('should log the error when response parsing fails', async(() => {
    const testData: any = { apiKey: 'the key' };
    spyOn(apmResponseService, 'onTokenizationError');
    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function) => {
      onError(null, testData, 200);
    });

    apmApiService.pay(PaymentTokenMetaInfo.PAYSAFECARD);

    expect(internalLoggerService.log.calls.mostRecent().args[0]).toEqual(
      new LogMessageEntity(LogType.ERROR, `Error parsing response: ${testData}`),
    );
  }));

  it('should notify merchant that account is misconfigured when unauthorized request is made', async(() => {
    spyOn(apmResponseService, 'onTokenizationError');
    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function) => {
      const apmError: ApmError = createApmError();
      onError(apmError, null, 403);
    });

    apmApiService.pay(PaymentTokenMetaInfo.PAYSAFECARD);

    const expectedError: CommunicationError = createAccountError();
    const actualError: CommunicationError = apmResponseService.onTokenizationError.calls.mostRecent().args[0];
    expect(actualError.error.detailedMessage).toEqual(expectedError.message);
    expect(actualError.type).toEqual(expectedError.type);
  }));

  it('should handle tokenization connection problem', async(() => {
    spyOn(apmResponseService, 'onTokenizationError');
    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function) => {
      const apmError: ApmError = createApmError();
      onError(apmError, {}, 401);
    });

    apmApiService.pay(PaymentTokenMetaInfo.PAYSAFECARD);

    const expectedError: CommunicationError = createCommunicationError();
    expectedError.message = 'Connection problem detected. Please check your network connection and try again.';
    expect(apmResponseService.onTokenizationError).toHaveBeenCalledWith(expectedError);
  }));

  it('should handle payment lookup failure', fakeAsync(() => {
    spyOn(apmResponseService, 'onTokenizationError');
    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function, onSuccess: Function) => {
      onSuccess(createApmToken());
    });
    ajaxRequestGetSpy.and.callFake((url: string, data: RequestData, onError: Function) => {
      onError(createApmError());
    });

    apmApiService.pay(PaymentTokenMetaInfo.PAYSAFECARD);
    tick(500);

    const expectedError: CommunicationError = {
      type: ErrorType.Display,
      message: 'Please try again or select a different payment method.',
    };
    expect(apmResponseService.onTokenizationError).toHaveBeenCalledWith(expectedError);
  }));

  function createSpies(): void {
    const newWindow: any = {
      closed: true,
      close: jasmine.createSpy(),
      location: {
        href: 'http://localhost:9876/context.html',
      },
    };
    newWindowCloseSpy = newWindow.close;
    spyOn(window, 'open').and.returnValue(newWindow);
    spyOn(internalLoggerService, 'log');
    ajaxRequestSendSpy = spyOn(AjaxRequest, 'send').and.stub();
    ajaxRequestGetSpy = spyOn(AjaxRequest, 'get').and.stub();
    spyOn(navigationService, 'navigate');
    spyOn(apmRequestService, 'createTokenizeRequest').and.returnValue(createTokenRequest());
  }

  function createServices(): void {
    setupConfig = TestBed.get(SetupConfigProvider);
    setupConfig.version = VERSION;
    setupConfig.apiKey = 'test';
    setupConfig.instanceId = INSTANCE_ID;
    setupConfig.amount = 12;
    setupConfig.currency = 'USD';
    setupConfig.environment = 'http://psc.com/';
    setupConfig.locale = 'BG';
    setupConfig.paymentMethodsConfig = [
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
      {
        paymentMethod: 'paysafecard',
        currency: 'EUR',
        accountId: '12341',
      },
    ];
    apmApiService = TestBed.get(ApmApiService);
    internalLoggerService = TestBed.get(InternalLoggerService);
    apmRequestService = TestBed.get(ApmRequestService);
    apmResponseService = TestBed.get(ApmResponseService);
    navigationService = TestBed.get(NavigationService);
  }

  function createTokenRequest(): ApmTokenizationDataRequest {
    return {
      apiKey: 'test',
      clientInfo: {
        correlationId: INSTANCE_ID,
        version: VERSION,
        appName: 'paysafe.checkout',
        invocationId: GENERATED_ID,
      },
      body: {
        amount: 12,
        currencyCode: 'USD',
        paymentType: 'PAYSAFECARD',
        paysafecard: {
          consumerId: 'consumerId',
        },
        returnLinks: [{ href: `http://psc.com/checkout/${VERSION}/apm.html`, rel: 'default' }],
        merchantRefNum: 'cf7c2a95-7890-42d8-9919-9539862b246e',
        accountId: '12341',
      },
    };
  }

  function createApmToken(): ApmToken {
    return {
      paymentToken: '123',
      links: [
        { rel: 'self', href: 'http://localhost:9876/context.html' },
        { rel: 'redirect_payment', href: 'http://localhost:9876/context.html' },
      ],
    };
  }

  function createPaymentLooukup(): ApmPaymentLookup {
    return {
      paymentToken: 'the token',
      status: 'completed',
      paymentType: PaymentTokenMetaInfo.INTERAC,
    };
  }

  function createApmError(): ApmError {
    return {
      code: '401',
      fieldErrors: [{ error: '', field: '' }],
      links: [{ rel: '', href: '' }],
      message: 'the test error',
    };
  }

  function createCommunicationError(): CommunicationError {
    const communicationError: CommunicationError = { type: ErrorType.Display };
    communicationError.message = 'the test error';

    return communicationError;
  }

  function createAccountError(): CommunicationError {
    const communicationError: CommunicationError = { type: ErrorType.Callback };
    communicationError.message = 'Account not configured correctly.';

    return communicationError;
  }
});

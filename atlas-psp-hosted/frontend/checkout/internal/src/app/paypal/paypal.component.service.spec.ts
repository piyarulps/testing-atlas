import { ApmApiService } from 'internal/src/app/shared/apm/apm-api.service';
import { ApmInvocationIdService } from 'internal/src/app/shared/apm/apm-invocation-id.service';
import { ApmPaymentLookup } from 'internal/src/app/shared/apm/apm.model';
import { ApmRequestService } from 'internal/src/app/shared/apm/apm-request.service';
import { ApmResponseService } from 'internal/src/app/shared/apm/apm-response.service';
import { CheckoutDetailsService } from 'internal/src/app/shared/services/checkout-details.service';
import { CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';
import { ErrorType } from 'internal/src/app/shared/helpers/error-mapping.helper';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { PaymentResultService } from 'internal/src/app/shared/services/payment-result.service';
import { PaymentTokenMetaInfo } from 'common/communication-contract';
import { PaypalService } from 'internal/src/app/paypal/paypal.component.service';
import { RouterTestingModule } from '@angular/router/testing';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { AjaxRequest, Environment, RequestData } from 'hosted-utils';
import {
  async, fakeAsync, flushMicrotasks, TestBed,
} from '@angular/core/testing';
import { of as observableOf, throwError as observableThrowError } from 'rxjs';

import Spy = jasmine.Spy;

describe('[UNIT TEST] PaypalService.', () => {
  const instanceId = 'abb23442-4782-11e7-a919-92ebcb67fe33';
  const version = '1.0.0';
  const locale = 'en_US';
  const paymentId = 'PAY-30R8749937985261RLML3KII';

  let paypalService: PaypalService;
  let setupConfigProvider: SetupConfigProvider;
  let ajaxRequestSendSpy: Spy;
  let apmResponseService: ApmResponseService;
  let apmApiService: ApmApiService;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        ApmApiService,
        ApmResponseService,
        ApmRequestService,
        PaypalService,
        ModalStateService,
        PaymentResultService,
        CommunicationProvider,
        InternalLoggerService,
        NavigationService,
        SetupConfigProvider,
        CheckoutDetailsService,
        ApmInvocationIdService,
      ],
    }).compileComponents();
    createServices();
  }));

  it('should create paypal config', () => {
    const payPalConfig: any = paypalService.createPayPalConfig();

    expect(payPalConfig.env).toEqual('sandbox');
    expect(payPalConfig.locale).toEqual(locale);
    expect(payPalConfig.style).toEqual(createPayPalStyle());
    expect(payPalConfig.commit).toBeTruthy();
  });

  it('should create production paypal config', () => {
    setupConfigProvider.environment = Environment.LIVE;
    const payPalConfig: any = paypalService.createPayPalConfig();

    expect(payPalConfig.env).toEqual('production');
  });

  it('should invoke payment', async (done: DoneFn) => {
    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function, onSuccess: Function) => {
      onSuccess({ gatewayResponse: { id: paymentId }, links: [{ href: '', rel: 'self' }] });
    });
    const payPalConfig: any = paypalService.createPayPalConfig();

    payPalConfig.payment().then((payId: string) => {
      expect(payId).toEqual(paymentId);
      done();
    });
  });

  it('should fail the payment when self link is missing', async (done: DoneFn) => {
    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function, onSuccess: Function) => {
      onSuccess({
        gatewayResponse: { id: paymentId },
        links: [{ href: '', rel: 'unrecognised' }],
      });
    });
    const payPalConfig: any = paypalService.createPayPalConfig();

    payPalConfig.payment().then(
      () =>
        fail('Success callback invoked'),
      () => {
        // Avoid warnings from jasmine for test without expectations.
        expect(true).toBeTruthy();
        done();
      },
    );
  });

  it('should handle error when payment fails', async (done: DoneFn) => {
    spyOn(apmResponseService, 'onTokenizationError').and.stub();
    ajaxRequestSendSpy.and.callFake((url: string, data: RequestData, onError: Function) => {
      onError({ message: 'general error' });
    });
    const payPalConfig: any = paypalService.createPayPalConfig();

    payPalConfig.payment().finally(() => {
      expect(apmResponseService.onTokenizationError).toHaveBeenCalledWith({
        type: ErrorType.Display,
        message: 'general error',
      });
      done();
    });
  });

  it('should notify subscriber about error', async (done: DoneFn) => {
    const payPalConfig: any = paypalService.createPayPalConfig();

    paypalService.error.subscribe((error: any) => {
      expect(error).toBeDefined();
      done();
    });

    payPalConfig.onError({});
  });

  it('should execute payment', fakeAsync(() => {
    spyOn(apmResponseService, 'handlePaymentLookupSuccess').and.stub();
    spyOn(apmApiService, 'lookup').and.returnValue(observableOf(createPaymentLookup()));
    const payPalConfig: any = paypalService.createPayPalConfig();

    payPalConfig.onAuthorize({}, {});
    flushMicrotasks();

    expect(apmResponseService.handlePaymentLookupSuccess).toHaveBeenCalledWith(createPaymentLookup());
  }));

  it('should handle error when payment authorization fails', fakeAsync(() => {
    spyOn(apmResponseService, 'handlePaymentLookupFail').and.stub();
    spyOn(apmApiService, 'lookup').and.returnValue(observableThrowError({ message: 'general error' }));
    const payPalConfig: any = paypalService.createPayPalConfig();

    payPalConfig.onAuthorize({}, {});
    flushMicrotasks();

    expect(apmResponseService.handlePaymentLookupFail).toHaveBeenCalledWith({
      message: 'general error',
    });
  }));

  function createServices(): void {
    setupConfigProvider = TestBed.get(SetupConfigProvider);
    setupConfigProvider.version = version;
    setupConfigProvider.locale = locale;
    setupConfigProvider.apiKey = 'test';
    setupConfigProvider.instanceId = instanceId;
    setupConfigProvider.amount = 12;
    setupConfigProvider.currency = 'USD';
    setupConfigProvider.environment = 'http://psc.com/';
    setupConfigProvider.paymentMethodsConfig = [
      {
        paymentMethod: 'paypal',
        currency: 'EUR',
        accountId: '12341',
      },
    ];

    paypalService = TestBed.get(PaypalService);
    ajaxRequestSendSpy = spyOn(AjaxRequest, 'send').and.stub();
    spyOn(AjaxRequest, 'get').and.stub();
    apmResponseService = TestBed.get(ApmResponseService);
    apmApiService = TestBed.get(ApmApiService);
  }

  function createPaymentLookup(): ApmPaymentLookup {
    return {
      paymentToken: 'the token',
      status: 'completed',
      paymentType: PaymentTokenMetaInfo.PAYPAL,
    };
  }

  function createPayPalStyle(): {} {
    return {
      size: 'responsive',
      color: 'gold',
      shape: 'rect',
      label: 'pay',
      tagline: false,
      height: 50,
    };
  }
});

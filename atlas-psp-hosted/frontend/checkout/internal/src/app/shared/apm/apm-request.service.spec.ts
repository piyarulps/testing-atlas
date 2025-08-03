import * as Util from 'hosted-utils';
import { ApmInvocationIdService } from 'internal/src/app/shared/apm/apm-invocation-id.service';
import { ApmRequestService } from 'internal/src/app/shared/apm/apm-request.service';
import { ApmTokenizationDataRequest } from 'internal/src/app/shared/apm/apm.model';
import { CheckoutDetailsService } from 'internal/src/app/shared/services/checkout-details.service';
import { CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { RouterTestingModule } from '@angular/router/testing';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TestBed } from '@angular/core/testing';
import { PaymentTokenMetaInfo, ShippingAddress } from 'common/communication-contract';

describe('[UNIT TEST] ApmRequestService.', () => {
  const INSTANCE_ID = 'abb23442-4782-11e7-a919-92ebcb67fe33';
  const GENERATED_ID = 'cf7c2a95-7890-42d8-9919-9539862b246e';
  const PAYSAFECARD_CONSUMER_ID = 'cf7cXXX5-7890-42d8-9919-9539862b246e';
  const VERSION = '1.0.0';
  const API_KEY = 'test';
  const AMOUNT = 12;
  const CURRENCY = 'CAD';
  const PAYMENT_HEADER: Util.PaymentMethodHeaders = {
    simulator: 'INTERNAL',
  };
  const SHIPPING_ADDRESS: ShippingAddress = {
    recipientName: 'Brian Robinson',
    street: '4th Floor',
    street2: 'Unit #34',
    city: 'San Jose',
    country: 'US',
    zip: '95131',
    state: 'CA',
  };

  let apmRequestService: ApmRequestService;
  let modalStateService: ModalStateService;
  let communicationProvider: CommunicationProvider;
  let internalLoggerService: InternalLoggerService;
  let navigationService: NavigationService;
  let setupConfig: SetupConfigProvider;
  let apmInvocationService: ApmInvocationIdService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        ApmRequestService,
        ModalStateService,
        CommunicationProvider,
        InternalLoggerService,
        NavigationService,
        SetupConfigProvider,
        CheckoutDetailsService,
        ApmInvocationIdService,
      ],
    });

    createServices();
    createSpies();
  });

  it('should create lookup request', () => {
    spyOn(apmInvocationService, 'useExisting').and.returnValue(GENERATED_ID);

    const requestData: Util.RequestData = apmRequestService.createLookupRequest();

    const expectedData: Util.RequestData = createExpectedLookup();
    expect(requestData).toEqual(expectedData);
  });

  it('should create tokenization request for Interac', () => {
    const requestData: Util.RequestData = apmRequestService.createTokenizeRequest(PaymentTokenMetaInfo.INTERAC);

    const expectedData: ApmTokenizationDataRequest = createExpectedInterac();
    expect(requestData).toEqual(expectedData);
  });

  it('should create tokenization request for Paysafecard', () => {
    const requestData: Util.RequestData = apmRequestService.createTokenizeRequest(PaymentTokenMetaInfo.PAYSAFECARD);

    const expectedData: ApmTokenizationDataRequest = createExpectedPaysafecard();
    expect(requestData).toEqual(expectedData);
  });

  it('should add payment headers when making request', () => {
    const paymentMethodHeaders: any = {
      simulator: 'INTERNAL',
      custom: 'custom',
    };
    setupConfig.paymentMethodHeaders = paymentMethodHeaders;

    const requestData: Util.RequestData = apmRequestService.createTokenizeRequest(PaymentTokenMetaInfo.PAYSAFECARD);

    expect(requestData.clientInfo.paymentMethodHeaders).toEqual(paymentMethodHeaders);
  });

  it('should create tokenization request for PayPal', () => {
    const requestData: Util.RequestData = apmRequestService.createTokenizeRequest(PaymentTokenMetaInfo.PAYPAL);

    const expectedData: ApmTokenizationDataRequest = createExpectedPayPal();
    expect(requestData).toEqual(expectedData);
  });

  it('should create tokenization request for PayPal with Shipping Details', () => {
    spyOn(setupConfig, 'getShippingAddress').and.returnValue(SHIPPING_ADDRESS);
    setupConfig.paymentMethodDetails.paypal = { shippingPreference: 'SET_PROVIDED_ADDRESS' };

    const requestData: Util.RequestData = apmRequestService.createTokenizeRequest(PaymentTokenMetaInfo.PAYPAL);

    const expectedData: ApmTokenizationDataRequest = createExpectedPayPal();
    expectedData.body.shippingAddress = SHIPPING_ADDRESS;
    expectedData.body.paypal = { shippingPreference: 'SET_PROVIDED_ADDRESS' };
    expect(requestData).toEqual(expectedData);
  });

  it('should not add payment headers when environment is LIVE', () => {
    const liveUrl = 'https://hosted.paysafe.com/';
    setupConfig.environment = liveUrl;
    const expectedData: ApmTokenizationDataRequest = createExpectedPayPal();
    expectedData.clientInfo.paymentMethodHeaders = undefined;
    expectedData.body.returnLinks[0].href = `${liveUrl}checkout/${VERSION}/apm.html`;

    const requestData: Util.RequestData = apmRequestService.createTokenizeRequest(PaymentTokenMetaInfo.PAYPAL);

    expect(requestData).toEqual(expectedData);
  });

  it('should set simulator to EXTERNAL when payment method is paypal', () => {
    navigationService.currentPaymentMethodComponent = 'paypal';
    const expectedData: ApmTokenizationDataRequest = createExpectedPayPal();
    expectedData.clientInfo.paymentMethodHeaders = {
      simulator: 'EXTERNAL',
    };

    const requestData: Util.RequestData = apmRequestService.createTokenizeRequest(PaymentTokenMetaInfo.PAYPAL);

    expect(requestData).toEqual(expectedData);
  });

  function createServices(): void {
    apmRequestService = TestBed.get(ApmRequestService);
    modalStateService = TestBed.get(ModalStateService);
    communicationProvider = TestBed.get(CommunicationProvider);
    internalLoggerService = TestBed.get(InternalLoggerService);
    navigationService = TestBed.get(NavigationService);
    apmInvocationService = TestBed.get(ApmInvocationIdService);
    setupConfig = TestBed.get(SetupConfigProvider);
    setupConfig.version = VERSION;
    setupConfig.apiKey = API_KEY;
    setupConfig.instanceId = INSTANCE_ID;
    setupConfig.amount = AMOUNT;
    setupConfig.currency = CURRENCY;
    setupConfig.environment = 'http://psc.com/';
    setupConfig.locale = 'en_US';
    setupConfig.paymentMethodDetails = { paysafecard: { consumerId: PAYSAFECARD_CONSUMER_ID } };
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
      {
        paymentMethod: 'paypal',
        currency: 'EUR',
        accountId: '12349',
      },
    ];
    setupConfig.paymentMethodHeaders = PAYMENT_HEADER;
  }

  function createSpies(): void {
    spyOn(modalStateService, 'setCheckoutFormState');
    spyOn(navigationService, 'navigate');
    spyOn(communicationProvider, 'sendTokenizationResult');
    spyOn(internalLoggerService, 'log');
    spyOn(Util, 'generateGUID').and.returnValue(GENERATED_ID);
    spyOn(apmInvocationService, 'generateNew').and.returnValue(GENERATED_ID);
  }

  function createExpectedLookup(): Util.RequestData {
    return {
      apiKey: API_KEY,
      clientInfo: {
        correlationId: INSTANCE_ID,
        version: VERSION,
        appName: Util.PAYSAFE_CHECKOUT,
        invocationId: GENERATED_ID,
        paymentMethodHeaders: PAYMENT_HEADER,
      },
    };
  }

  function createExpectedInterac(): ApmTokenizationDataRequest {
    return {
      apiKey: API_KEY,
      clientInfo: {
        correlationId: INSTANCE_ID,
        version: VERSION,
        appName: Util.PAYSAFE_CHECKOUT,
        invocationId: GENERATED_ID,
        paymentMethodHeaders: PAYMENT_HEADER,
      },
      body: {
        amount: AMOUNT,
        currencyCode: CURRENCY,
        accountId: '12349',
        returnLinks: [
          {
            href: `http://psc.com/checkout/${VERSION}/apm.html`,
            rel: 'default',
          },
        ],
        merchantRefNum: GENERATED_ID,
        locale: 'EN',
      },
    };
  }

  function createExpectedPayPal(): ApmTokenizationDataRequest {
    return {
      apiKey: API_KEY,
      clientInfo: {
        correlationId: INSTANCE_ID,
        version: VERSION,
        appName: Util.PAYSAFE_CHECKOUT,
        invocationId: GENERATED_ID,
        paymentMethodHeaders: PAYMENT_HEADER,
      },
      body: {
        amount: AMOUNT,
        currencyCode: CURRENCY,
        accountId: '12349',
        returnLinks: [
          {
            href: `http://psc.com/checkout/${VERSION}/apm.html`,
            rel: 'default',
          },
        ],
        merchantRefNum: GENERATED_ID,
        locale: 'EN',
      },
    };
  }

  function createExpectedPaysafecard(): ApmTokenizationDataRequest {
    return {
      apiKey: API_KEY,
      clientInfo: {
        correlationId: INSTANCE_ID,
        version: VERSION,
        appName: Util.PAYSAFE_CHECKOUT,
        invocationId: GENERATED_ID,
        paymentMethodHeaders: PAYMENT_HEADER,
      },
      body: {
        amount: AMOUNT,
        currencyCode: CURRENCY,
        accountId: '12341',
        paysafecard: {
          consumerId: PAYSAFECARD_CONSUMER_ID,
        },
        returnLinks: [
          {
            href: `http://psc.com/checkout/${VERSION}/apm.html`,
            rel: 'default',
          },
        ],
        merchantRefNum: GENERATED_ID,
        locale: 'EN',
      },
    };
  }
});

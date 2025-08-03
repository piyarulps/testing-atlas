import * as Util from 'hosted-utils';
import { CheckoutDetailsService } from 'internal/src/app/shared/services/checkout-details.service';
import { DeviceFingerprintingService } from 'internal/src/app/shared/services/device-fingerprinting.service';
import { PaymentMethod } from 'internal/src/app/shared/models/payment-method';
import { SavedCard } from 'internal/src/app/shared/models/saved-card';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { ShippingAddress } from 'common/communication-contract';
import { TestBed } from '@angular/core/testing';
import {
  BillingAddress,
  CommunicationProvider,
  SetupConfigurationMessage,
  ThreeDSv2Options,
} from 'internal/src/app/shared/providers/communication.provider';

describe('[UNIT TEST] SetupConfigProvider.', () => {
  const BILLING_ADDRESS: BillingAddress = {
    country: 'CA',
    zip: 'M2H Z3P',
    state: 'ON',
    city: 'Toronto',
    street: '100 Queen Street',
    street2: '201',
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

  const AVAILABLE_PAYMENT_METHODS: PaymentMethod[] = [
    { paymentMethod: 'cards' },
    { paymentMethod: 'directdebit' },
    { paymentMethod: 'interac' },
  ];

  const AVAILABLE_SAVED_CARDS: SavedCard[] = [
    {
      cardBin: '512345',
      lastDigits: '4111',
      cardExpiry: {
        month: '02',
        year: '22',
      },
      holderName: 'John',
      paymentToken: 'ABC4AFQQBC5UR5H',
    },
  ];

  const DETAILS_3DS_V2: Util.ThreeDsV2Config = {
    merchantEnabled: true,
    brandsToDeviceFingerprint: ['AMERICAN_EXPRESS'],
  };

  const DEVICE_FINGERPRINTING: Util.DeviceFingerprintingResponse = {
    threatMetrixOrgId: 'orgId',
    threatMetrixEnabled: true,
  };

  const HOLDER_NAME = 'John Smith';

  const DEFAULT_DECIMAL_PLACE = 2;
  const MINOR_UNITS_AMOUNT = 12332;
  const FORMATTED_AMOUNT = '123.32';

  const THREE_DS: ThreeDSv2Options = {
    useThreeDSecureVersion2: true,
    authenticationPurpose: 'INSTALMENT_TRANSACTION',
    maxAuthorizationsForInstalmentPayment: 5,
    billingCycle: {
      endDate: '2020-01-26',
      frequency: 5,
    },
  };

  let setupConfig: jasmine.SpyObj<SetupConfigProvider>;
  let communication: jasmine.SpyObj<CommunicationProvider>;
  let checkoutDetailsService: CheckoutDetailsService;

  let communicationOnConfigurationSpy: jasmine.Spy;
  let amountFormatterGetDecimalPlacesSpy: jasmine.Spy;
  let amountFormatterFormatAmountSpy: jasmine.Spy;

  beforeEach(() => {
    spyOn(Util, 'generateGUID').and.returnValue('invocationId123');
    communication = jasmine.createSpyObj('CommunicationProvider', ['onConfiguration', 'sendLoaded']);
    communicationOnConfigurationSpy = communication.onConfiguration;
    checkoutDetailsService = new CheckoutDetailsService();

    spyOn(checkoutDetailsService, 'getCheckoutDetails').and.returnValue(
      Promise.resolve({
        savedCards: AVAILABLE_SAVED_CARDS,
        paymentMethods: AVAILABLE_PAYMENT_METHODS,
        threeDSecureV2Details: DETAILS_3DS_V2,
      }),
    );
    spyOn(DeviceFingerprintingService, 'getDeviceFingerprintingData').and.returnValue(
      Promise.resolve(DEVICE_FINGERPRINTING),
    );
    amountFormatterGetDecimalPlacesSpy = spyOn(Util.AmountFormatter, 'getDecimalPlaces').and.returnValue(
      DEFAULT_DECIMAL_PLACE,
    );
    amountFormatterFormatAmountSpy = spyOn(Util.AmountFormatter, 'formatAmount').and.returnValue(FORMATTED_AMOUNT);

    TestBed.configureTestingModule({
      providers: [
        CheckoutDetailsService,
        SetupConfigProvider,
        { provide: CommunicationProvider, useValue: communication },
        { provide: CheckoutDetailsService, useValue: checkoutDetailsService },
      ],
    }).compileComponents();
    setupConfig = TestBed.get(SetupConfigProvider);
  });

  it('should register for configuration event on creation', () => {
    expect(communication.onConfiguration).toHaveBeenCalledWith(jasmine.any(Function));
  });

  it('should request available payment methods when configuration is received', () => {
    const config: SetupConfigurationMessage = prepareConfig();
    invokeConfigurationCallback(config);

    expect(checkoutDetailsService.getCheckoutDetails).toHaveBeenCalledWith(
      config.instanceId,
      config.apiKey,
      config.options.environmentUrl,
      config.options.currency,
      config.version,
      config.options.singleUseProfileToken,
      config.options.accounts,
    );
  });

  it('should update configuration with payment methods and saved cards', (done: DoneFn) => {
    const config: SetupConfigurationMessage = prepareConfig();
    invokeConfigurationCallback(config, (msg: any) => {
      expect(setupConfig.paymentMethodsConfig).toEqual(AVAILABLE_PAYMENT_METHODS);
      expect(setupConfig.savedCards).toEqual(AVAILABLE_SAVED_CARDS);
      expect(msg).toBeNull();
      done();
    });
  });

  it('should store 3DS V2 details', (done: DoneFn) => {
    const config: SetupConfigurationMessage = prepareConfig();
    invokeConfigurationCallback(config, () => {
      expect(setupConfig.threeDSecureV2Details).toEqual(DETAILS_3DS_V2);
      done();
    });
  });

  it('should reply with error if querying of payment methods fails', (done: DoneFn) => {
    const config: SetupConfigurationMessage = prepareConfig();
    config.options.threeDS.useThreeDSecureVersion2 = false;
    checkoutDetailsService.getCheckoutDetails = jasmine
      .createSpy('getCheckoutDetails')
      .and.returnValue(Promise.reject(Util.HostedError.createFailedToInitializeCheckoutError()));

    invokeConfigurationCallback(config, (error: Util.HostedErrorEntity) => {
      expect(checkoutDetailsService.getCheckoutDetails).toHaveBeenCalledWith(
        config.instanceId,
        config.apiKey,
        config.options.environmentUrl,
        config.options.currency,
        config.version,
        config.options.singleUseProfileToken,
        undefined,
      );
      expect(error).toEqual(Util.HostedError.createFailedToInitializeCheckoutError());
      done();
    });
  });

  it('should reply with same error if HostedErrorEntity occurs', (done: DoneFn) => {
    const config: SetupConfigurationMessage = prepareConfig();
    const hostedError: Util.HostedErrorEntity = new Util.HostedErrorEntity('1001', 'Message');
    checkoutDetailsService.getCheckoutDetails = jasmine
      .createSpy('getCheckoutDetails')
      .and.returnValue(Promise.reject(hostedError));

    invokeConfigurationCallback(config, (error: Util.HostedErrorEntity) => {
      expect(checkoutDetailsService.getCheckoutDetails).toHaveBeenCalledWith(
        config.instanceId,
        config.apiKey,
        config.options.environmentUrl,
        config.options.currency,
        config.version,
        config.options.singleUseProfileToken,
        config.options.accounts,
      );
      expect(error).toEqual(hostedError);
      done();
    });
  });

  it('should reply with createInvalidSingleUseProfileTokenError when single use profile token error',
    (done: DoneFn) => {
      const config: SetupConfigurationMessage = prepareConfig();
      const hostedError: Util.HostedErrorEntity = new Util.HostedErrorEntity(
        '9107',
        'Invalid singleUseProfileToken parameter.',
      );

      // eslint-disable-next-line
      checkoutDetailsService.getCheckoutDetails = jasmine
        .createSpy('getCheckoutDetails')
        .and.returnValue(Promise.reject({ code: '9107' }));

      invokeConfigurationCallback(config, (error: Util.HostedErrorEntity) => {
        expect(checkoutDetailsService.getCheckoutDetails).toHaveBeenCalledWith(
          config.instanceId,
          config.apiKey,
          config.options.environmentUrl,
          config.options.currency,
          config.version,
          config.options.singleUseProfileToken,
          config.options.accounts,
        );
        expect(error).toEqual(hostedError);
        done();
      });
    });

  it('should reply with createFailedToInitializeCheckoutError if unknown error occurs', (done: DoneFn) => {
    const config: SetupConfigurationMessage = prepareConfig();
    // eslint-disable-next-line
    checkoutDetailsService.getCheckoutDetails = jasmine
      .createSpy('getCheckoutDetails')
      .and.returnValue(Promise.reject(undefined));

    invokeConfigurationCallback(config, (error: Util.HostedErrorEntity) => {
      expect(checkoutDetailsService.getCheckoutDetails).toHaveBeenCalledWith(
        config.instanceId,
        config.apiKey,
        config.options.environmentUrl,
        config.options.currency,
        config.version,
        config.options.singleUseProfileToken,
        config.options.accounts,
      );
      expect(error).toEqual(Util.HostedError.createFailedToInitializeCheckoutError());
      done();
    });
  });

  it('should request device fingerprinting when configuration is received', () => {
    const config: SetupConfigurationMessage = prepareConfig();
    invokeConfigurationCallback(config);

    expect(DeviceFingerprintingService.getDeviceFingerprintingData).toHaveBeenCalledWith(
      config.instanceId,
      config.apiKey,
      config.options.environmentUrl,
      config.version,
    );
  });

  it('should update configuration with device fingerprinting', (done: DoneFn) => {
    const config: SetupConfigurationMessage = prepareConfig();
    invokeConfigurationCallback(config, (msg: any) => {
      expect(msg).toBeNull();
    });
    setupConfig.deviceFingerprintingSubject
      .asObservable()
      .subscribe((deviceFingerprintingResponse: Util.DeviceFingerprintingResponse) => {
        expect(deviceFingerprintingResponse).toEqual(DEVICE_FINGERPRINTING);
        done();
      });
  });

  it('should reply with error when paysafecard consumer id is invalid', (done: DoneFn) => {
    const config: SetupConfigurationMessage = prepareConfig();
    checkoutDetailsService.getCheckoutDetails = jasmine.createSpy('getCheckoutDetails').and.returnValue(
      Promise.resolve({
        savedCards: [],
        paymentMethods: [{ paymentMethod: 'paysafecard' }],
        threeDSecureV2Details: { merchantEnabled: true },
      }),
    );

    invokeConfigurationCallback(config, (error: Util.HostedErrorEntity) => {
      expect(error).toEqual(Util.HostedError.createInvalidPaysafecardConsumerIdParameterError());
      done();
    });
  });

  it('should reply with error when the merchant wants 3DS v2, but his FMA is not configured', (done: DoneFn) => {
    const config: SetupConfigurationMessage = prepareConfig();
    config.options.paymentMethodDetails = {
      paysafecard: { consumerId: 'asdasdasd' },
    };
    checkoutDetailsService.getCheckoutDetails = jasmine.createSpy('getCheckoutDetails').and.returnValue(
      Promise.resolve({
        savedCards: [],
        paymentMethods: [{ paymentMethod: 'paysafecard' }],
        threeDSecureV2Details: { merchantEnabled: false },
      }),
    );

    invokeConfigurationCallback(config, (error: Util.HostedErrorEntity) => {
      expect(error).toEqual(Util.HostedError.createThreeDSecureVersion2NotEnabled());
      done();
    });
  });

  it('should initialize members on configuration event', () => {
    const config: SetupConfigurationMessage = prepareConfig();
    invokeConfigurationCallback(config);

    expect(setupConfig.apiKey).toBe(config.apiKey);
    expect(setupConfig.version).toBe(config.version);
    expect(setupConfig.accounts).toBe(config.options.accounts);
    expect(setupConfig.accounts.CC).toBe(config.options.accounts.CC);
    expect(setupConfig.amount).toBe(config.options.amount);
    expect(setupConfig.currency).toBe(config.options.currency);
    expect(setupConfig.environment).toBe(config.options.environmentUrl);
    expect(setupConfig.companyName).toBe(config.options.companyName);
    expect(setupConfig.merchantUrl).toBe(config.options.merchantUrl);
    expect(setupConfig.getHolderName()).toEqual(config.options.holderName);
    expect(setupConfig.imageUrl).toBe(config.options.imageUrl);
    expect(setupConfig.locale).toBe(config.options.locale);
    expect(setupConfig.getBillingAddress()).toEqual(config.options.billingAddress);
    expect(setupConfig.buttonColor).toBe(config.options.buttonColor);
    expect(setupConfig.buttonLabel).toBe(config.options.buttonLabel);
    expect(setupConfig.threeDS).toEqual(config.options.threeDS);
    expect(setupConfig.maskCvv).toEqual(config.options.maskCvv);
  });

  it('should notify any subscribers for display amount change', (done: DoneFn) => {
    expect(setupConfig.displayAmount).toBe('');

    setupConfig.subscribeForConfigurationReceived(() => {
      done();
    });

    invokeConfigurationCallback(prepareConfig());
  });

  it('should return same holderName as provided by configuration callback', () => {
    const config: SetupConfigurationMessage = prepareConfig();
    invokeConfigurationCallback(config);

    expect(setupConfig.getHolderName()).toEqual(HOLDER_NAME);
  });

  it('should return undefined when billingAddress is undefined', () => {
    const config: SetupConfigurationMessage = prepareConfig();
    config.options.billingAddress = undefined;
    invokeConfigurationCallback(config);

    expect(setupConfig.getBillingAddress()).toEqual(undefined);
  });

  it('should return same billingAddress as provided by configuration callback', () => {
    const config: SetupConfigurationMessage = prepareConfig();
    invokeConfigurationCallback(config);

    expect(setupConfig.getBillingAddress()).toEqual(BILLING_ADDRESS);
  });

  it('should return copy of billingAddress', () => {
    const config: SetupConfigurationMessage = prepareConfig();
    invokeConfigurationCallback(config);

    const billing1: BillingAddress = setupConfig.getBillingAddress();
    const billing2: BillingAddress = setupConfig.getBillingAddress();

    billing1.country = 'JAPAN';
    billing2.country = 'CHINA';

    expect(billing1.country).not.toEqual(billing2.country);
  });

  it('should return undefined when shippingAddress is undefined', () => {
    const config: SetupConfigurationMessage = prepareConfig();
    config.options.shippingAddress = undefined;
    invokeConfigurationCallback(config);

    expect(setupConfig.getShippingAddress()).toEqual(undefined);
  });

  it('should return same shippingAddress as provided by configuration callback', () => {
    const config: SetupConfigurationMessage = prepareConfig();
    invokeConfigurationCallback(config);

    expect(setupConfig.getShippingAddress()).toEqual(SHIPPING_ADDRESS);
  });

  it('should return copy of shippingAddress', () => {
    const config: SetupConfigurationMessage = prepareConfig();
    invokeConfigurationCallback(config);

    const firstShippingAddress: ShippingAddress = setupConfig.getShippingAddress();
    const secondShippingAddress: ShippingAddress = setupConfig.getShippingAddress();

    firstShippingAddress.country = 'JP';
    secondShippingAddress.country = 'CN';

    expect(firstShippingAddress.country).not.toEqual(secondShippingAddress.country);
  });

  it('should return empty string when holderName is undefined', () => {
    const config: SetupConfigurationMessage = prepareConfig();
    config.options.holderName = undefined;
    invokeConfigurationCallback(config);

    expect(setupConfig.getHolderName()).toEqual('');
  });

  it('should return clientInfo', () => {
    const config: SetupConfigurationMessage = prepareConfig();
    invokeConfigurationCallback(config);
    const expectedClientInfo: Util.ClientInfo = {
      correlationId: config.instanceId,
      version: config.version,
      invocationId: 'invocationId123',
      appName: 'paysafe.checkout',
    };

    expect(setupConfig.getClientInfo()).toEqual(expectedClientInfo);
  });

  it('should call amount formatter when decimal place is different from 0', () => {
    const config: SetupConfigurationMessage = prepareConfig();

    invokeConfigurationCallback(config);

    expect(amountFormatterGetDecimalPlacesSpy).toHaveBeenCalledWith(config.options.currency);
    expect(amountFormatterFormatAmountSpy).toHaveBeenCalledWith(
      MINOR_UNITS_AMOUNT,
      DEFAULT_DECIMAL_PLACE,
      config.options.locale,
    );
    expect(setupConfig.displayAmount).toEqual(`$${FORMATTED_AMOUNT}`);
  });

  it('should format amount thousands when decimal place is 0', () => {
    const EXPECTED_AMOUNT = '12,332';
    amountFormatterGetDecimalPlacesSpy.and.returnValue(0);
    amountFormatterFormatAmountSpy.and.callThrough();
    const config: SetupConfigurationMessage = prepareConfig();

    invokeConfigurationCallback(config);

    expect(amountFormatterGetDecimalPlacesSpy).toHaveBeenCalledWith(config.options.currency);
    expect(amountFormatterFormatAmountSpy).toHaveBeenCalledWith(config.options.amount, 0, config.options.locale);
    expect(setupConfig.displayAmount).toEqual(`$${EXPECTED_AMOUNT}`);
  });

  it('should localize amount according to the provided locale', () => {
    const EXPECTED_AMOUNT = '1 234 567,89';
    amountFormatterGetDecimalPlacesSpy.and.callThrough();
    amountFormatterFormatAmountSpy.and.callThrough();
    const config: SetupConfigurationMessage = prepareConfig();
    config.options.locale = 'fr_CA';
    config.options.currency = 'USD';
    config.options.amount = 123456789;

    invokeConfigurationCallback(config);

    expect(amountFormatterGetDecimalPlacesSpy).toHaveBeenCalledWith(config.options.currency);
    expect(amountFormatterFormatAmountSpy).toHaveBeenCalledWith(config.options.amount, 2, config.options.locale);
    expect(setupConfig.displayAmount).toEqual(`$${EXPECTED_AMOUNT}`);
  });

  it('should set paymentMethodsConfig in correct order', (done: DoneFn) => {
    const EXPECTED_PAYMENT_METHODS_CONFIG: PaymentMethod[] = [
      { paymentMethod: 'interac' },
      { paymentMethod: 'directdebit' },
      { paymentMethod: 'cards' },
    ];
    const config: SetupConfigurationMessage = prepareConfig();
    config.options.displayPaymentMethods = ['interac', 'directdebit', 'cards'];

    invokeConfigurationCallback(config, (error: Util.HostedErrorEntity) => {
      expect(setupConfig.paymentMethodsConfig).toEqual(EXPECTED_PAYMENT_METHODS_CONFIG);
      expect(error).toBeNull();
      done();
    });
  });

  it('should reply with error when unsupported payment methods are passed to displayPaymentMethods', (done: DoneFn) => {
    const expectedError: Util.HostedErrorEntity = Util.HostedError.createDisplayPaymentMethodsNotSupportedError(
      AVAILABLE_PAYMENT_METHODS.map((configPaymentMethod: PaymentMethod) =>
        configPaymentMethod.paymentMethod),
    );
    const config: SetupConfigurationMessage = prepareConfig();
    config.options.displayPaymentMethods = ['interac', 'paypal'];

    invokeConfigurationCallback(config, (error: Util.HostedErrorEntity) => {
      matchErrorResponse(error, expectedError);
      done();
    });
  });

  function invokeConfigurationCallback(
    configuration: SetupConfigurationMessage,
    fn: (error: Util.HostedErrorEntity) => void = (): void => { /** Empty Function */ },
  ): void {
    const callback: (
      config: SetupConfigurationMessage,
      reply?: Util.MessageCallback
    ) => void = communicationOnConfigurationSpy.calls.argsFor(0)[0];
    callback(configuration, fn);
  }

  function prepareConfig(amount: number = MINOR_UNITS_AMOUNT, currency = 'USD'): SetupConfigurationMessage {
    return JSON.parse(
      JSON.stringify({
        apiKey: 'OT-123:pass',
        version: '0.0.3',
        instanceId: 'instance-id-123',
        options: {
          accounts: {
            CC: 100,
          },
          amount,
          currency,
          environmentUrl: 'https://example.com/api',
          companyName: 'Merchant Name',
          merchantUrl: 'https://example.com',
          holderName: HOLDER_NAME,
          imageUrl: 'https://example.com/favicon.ico',
          locale: 'en_US',
          billingAddress: BILLING_ADDRESS,
          shippingAddress: SHIPPING_ADDRESS,
          buttonColor: '#eeeeee',
          buttonLabel: 'Button Label',
          singleUseProfileToken: 'token',
          threeDS: THREE_DS,
          maskCvv: true,
        },
      }),
    );
  }

  function matchErrorResponse(actual: any, expected: any): void {
    expect(actual.code).toEqual(expected.code);
    expect(actual.detailedMessage).toEqual(expected.detailedMessage);
    expect(actual.displayMessage).toEqual(expected.displayMessage);
  }
});

import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { CustomerProfile } from '../../../../sdk/public-api';
import * as Util from '../../../../utils';
import { GlobalStateService } from '../../services/global-state.service';
import {
  BillingAddress,
  CommunicationProvider,
  SetupConfigurationMessage
} from './communication.provider';
import { ConfigService } from './config.service';
import {
  CustomerSavedDetailsService,
  SavedCustomerDetails
} from './customer-saved-details.service';
import { EventService } from './event.service';
import { PaymentMethodsService } from './payment-methods.service';
import { SetupConfigProvider } from './setup-config.provider';
import { UtilService } from './util.service';
import { WhitelabellingService } from './whitelabelling.service';

(window as any)['_initThreatMatrix'] = () => {};

describe('Setup Config Provider Service', () => {
  const AVAILABLE_PAYMENT_METHODS = {
    paymentMethods: [
      {
        paymentMethod: 'CARD',
        currencyCode: 'USD',
        currency: 'USD',
        accountId: '1009688230',
        mcc: '7801',
        mccDescription: 'all',
        accountConfiguration: {
          id: 'da10a473-bce2-4322-bb91-36fe9bd0c4df',
          allowOnlySavedDebitCardForWithdrawl: false,
          threeDsVersionConfig: {
            VE: 'SKIP_3DS',
            VI: 'THREE_D_S_TWO',
            MD: 'THREE_D_S_TWO',
            AM: 'SKIP_3DS',
            MC: 'SKIP_3DS',
            DI: 'SKIP_3DS'
          },
          withdrawalConfig: {
            VE: 'BOTH',
            VI: 'BOTH',
            MD: 'BOTH',
            AM: 'BOTH',
            MC: 'BOTH',
            DI: 'BOTH'
          },
          allowOnlySavedCardsForWithdrawl: false,
          autoSave: false,
          removeDeleteButton: false,
          checkoutConfiguration: { card: { blockEditBillingDetails: false } }
        }
      },
      {
        paymentMethod: 'VIPPREFERRED',
        currencyCode: 'USD',
        currency: 'USD',
        accountId: '1010444390',
        mcc: '7801'
      },
      {
        paymentMethod: 'SIGHTLINE',
        currencyCode: 'USD',
        currency: 'USD',
        accountId: '1010804430',
        mcc: '7801',
        mccDescription: 'jdfkjgh',
        accountConfiguration: {
          id: '2e9ef68d-b88a-4a27-8401-527e9ca6f9cf',
          autoSave: false,
          allowAddingSavedCardsForDeposits: true,
          allowEditOnSavedCardsForDeposits: true,
          allowDeleteOnSavedCardsForDeposits: true
        }
      },
      {
        paymentMethod: 'INSTANTACH',
        currencyCode: 'USD',
        currency: 'USD',
        accountId: '1011872740',
        mcc: '1234',
        mccDescription: 'desc'
      },
      {
        paymentMethod: 'SKRILL',
        currencyCode: 'USD',
        currency: 'USD',
        accountId: '1010608990',
        mcc: '8999',
        mccDescription: 'mcc test'
      },
      {
        paymentMethod: 'NETELLER',
        currencyCode: 'USD',
        currency: 'USD',
        accountId: '1011872748'
      },
      {
        paymentMethod: 'PAYSAFECARD',
        currencyCode: 'USD',
        currency: 'USD',
        accountId: '1014716100',
        mcc: '8999',
        mccDescription: 'test'
      },
      {
        paymentMethod: 'PAYSAFECASH',
        currencyCode: 'USD',
        currency: 'USD',
        accountId: '1014716110',
        mcc: '8999',
        mccDescription: 'test'
      },
      {
        paymentMethod: 'ACH',
        currencyCode: 'USD',
        currency: 'USD',
        accountId: '1013691430'
      },
      {
        paymentMethod: 'PAYPAL',
        currencyCode: 'USD',
        currency: 'USD',
        accountId: '1013718110'
      },
      {
        paymentMethod: 'ONLINE_BANK_TRANSFER',
        currencyCode: 'USD',
        currency: 'USD',
        accountId: '20211911'
      },
      {
        paymentMethod: 'BOLETO',
        currencyCode: 'USD',
        currency: 'USD',
        accountId: '20211912'
      }
    ]
  };

  const SAVED_CUSTOMER_DETAILS: SavedCustomerDetails = {
    id: '86dcb68d-cbd0-4878-8da7-ffc0e6554513',
    customerId: 'e979132e-a1f7-454b-a764-2aada299b3be',
    paymentTypes: ['CARD', 'ACH'],
    timeToLiveSeconds: '899',
    status: 'ACTIVE',
    merchantCustomerId: 'mycustomer1',
    locale: 'en_US',
    firstName: 'John',
    lastName: 'Smith',
    email: 'john.smith@somedomain.com',
    phone: '713-444-5555',
    addresses: [
      {
        id: '6a275b7c-6f11-4ed1-ae77-21071724574a',
        status: 'ACTIVE',
        nickName: 'Home',
        street: '100 Queen',
        street2: 'Unit 201',
        city: 'Toronto',
        zip: 'M5H 2N2',
        country: 'CA',
        state: 'ON',
        recipientName: 'Jane Smith',
        phone: '647-788-3901'
      }
    ],
    paymentHandles: [
      {
        id: '52c54707-a536-4c3d-b2e9-ebdba8c1bd3e',
        timeToLiveSeconds: '899',
        usage: 'LOOKUP',
        paymentType: 'CARD',
        paymentHandleToken: 'hdhfsafhdfsahg',
        card: {
          lastDigits: '1111',
          cardExpiry: {
            month: '12',
            year: '2020'
          },
          holderName: 'TEST CUSTOMER',
          cardBin: '410141',
          cardType: 'VI',
          cardImage: '',
          cardCategory: 'DEBIT'
        },
        billingDetailsId: '6a275b7c-6f11-4ed1-ae77-21071724574a',
        billingDetails: null as any
      }
    ]
  };

  const BILLING_ADDRESS: BillingAddress = {
    country: 'CA',
    zip: 'M2H Z3P',
    state: 'ON',
    city: 'Toronto',
    street: '100 Queen Street',
    street2: '201'
  };

  const CUSTOMER_INFO: CustomerProfile = {
    firstName: 'John',
    lastName: 'Smith',
    dateOfBirth: {
      year: 1990,
      month: 1,
      day: 1
    },
    email: 'john@gmail.com'
  };

  const CUSTOMER_ID: string = 'temp-customer-id';

  const DEFAULT_DECIMAL_PLACE = 2;
  const MINOR_UNITS_AMOUNT = 12332;
  const FORMATTED_AMOUNT = '123.32';

  let setupConfig: SetupConfigProvider;
  let communication: CommunicationProvider;
  let paymentMethodsService: PaymentMethodsService;
  let configService: ConfigService;
  let customerSavedDetailsService: CustomerSavedDetailsService;

  let communicationOnConfigurationSpy: jasmine.Spy;
  let paymentMethodsFetchSpy: jasmine.Spy;
  let paymentMethodsConfigurationFetchSpy: jasmine.Spy;
  let amountFormatterGetDecimalPlacesSpy: jasmine.Spy;
  let getMerchantConfigurationFetchSpy: jasmine.Spy;
  let amountFormatterFormatAmountSpy: jasmine.Spy;
  let configServiceLiveModeSpy: jasmine.Spy;
  let configServiceSimulatorSpy: jasmine.Spy;
  let customerSavedDetailsSpy: jasmine.Spy;

  let colorSet = {
    '--colorPrimary': '#7887e6', // buttonPrimary
    '--buttonPrimaryColor': '#7887e6', // buttonPrimary
    '--buttonPrimaryHoverColor': '#4d61de', // buttonPrimary
    '--buttonSecondaryFontColor': '#7887e6', // buttonPrimary
    '--buttonSecondaryHoverFontColor': '#7887e6', // buttonPrimary
    '--linkColor': '#7887e6', // buttonPrimary
    '--linkHoverColor': '#7887e6', // buttonPrimary
    '--iconHoverColor': '#7887e6', // buttonPrimary

    '--amountBackgroundColor': '#e4e7fa', // buttonPrimary. 0.2
    '--buttonPrimaryFontColor': '#ffffff', // buttonFontColor
    '--buttonPrimaryHoverFontColor': '#fff', // buttonFontColor
    '--buttonSecondaryColor': '#fff', // buttonFontColor
    '--buttonSecondaryHoverColor': '#fff', // buttonFontColor
    '--headerBackgroundColor': '#423954'
  };

  const images = {
    coBrandedPlayPlusLogo: '',
    logo: 'assets/images/header-icons/default-theme/atlas.svg',
    masterCardMarker: '',
    poweredByPaysafeLogo: '',
    visaMarker: ''
  };

  const whitelabelContent = {
    headerTitle: 'Paysafe Checkout',
    footerSupportText: '@ Paysafe Proprietary'
  };

  let WhitelabellingStub = {
    getwhitelabelImages: () => images,
    getwhitelabelColors: () => colorSet,
    setwhitelabelImages: ({}) => {},
    getwhitelabelTheme: () => {},
    getwhitelabelLoader: () => {},
    setwhitelabelTheme: ({}) => {},
    setwhitelabelLoader: ({}) => {},
    getWhitelabellingConfig: () => of({}),
    getwhitelabelContent: () => whitelabelContent
  };

  beforeEach(() => {
    communication = jasmine.createSpyObj('CommunicationProvider', [
      'onConfiguration',
      'sendLoaded'
    ]);
    communicationOnConfigurationSpy = <jasmine.Spy>(
      communication.onConfiguration
    );

    paymentMethodsService = jasmine.createSpyObj('PaymentMethodsService', [
      'fetchPaymentMethods',
      'getMerchantPaymentMethodsConfiguration',
      'getMerchantConfiguration'
    ]);
    paymentMethodsFetchSpy = <jasmine.Spy>(
      paymentMethodsService.fetchPaymentMethods
    );
    paymentMethodsFetchSpy.and.returnValue(
      of(AVAILABLE_PAYMENT_METHODS)
    );
    paymentMethodsConfigurationFetchSpy = <jasmine.Spy>(
      paymentMethodsService.getMerchantPaymentMethodsConfiguration
    );
    paymentMethodsConfigurationFetchSpy.and.returnValue(
      of({ salvagePaymentMethods: [] })
    );
    getMerchantConfigurationFetchSpy = <jasmine.Spy>(
      paymentMethodsService.getMerchantConfiguration
    );
    getMerchantConfigurationFetchSpy.and.returnValue(
      of({ salvagePaymentMethods: [] })
    );

    configService = jasmine.createSpyObj('ConfigService', [
      'setApiKey',
      'setEnvironmentUrl',
      'setInstanceId',
      'setVersion',
      'setLiveMode',
      'setSimulator'
    ]);
    configServiceLiveModeSpy = <jasmine.Spy>configService.setLiveMode;
    configServiceSimulatorSpy = <jasmine.Spy>configService.setSimulator;

    customerSavedDetailsService = jasmine.createSpyObj(
      'CustomerSavedDetailsService',
      ['getCustomerDetails']
    );
    customerSavedDetailsSpy = <jasmine.Spy>(
      customerSavedDetailsService.getCustomerDetails
    );
    customerSavedDetailsSpy.and.returnValue(
      of(SAVED_CUSTOMER_DETAILS)
    );

    amountFormatterGetDecimalPlacesSpy = spyOn(
      Util.AmountFormatter,
      'getDecimalPlaces'
    ).and.returnValue(DEFAULT_DECIMAL_PLACE);
    amountFormatterFormatAmountSpy = spyOn(
      Util.AmountFormatter,
      'formatAmount'
    ).and.returnValue(FORMATTED_AMOUNT);
    TestBed.configureTestingModule({
      providers: [
        SetupConfigProvider,
        UtilService,
        EventService,
        GlobalStateService,
        { provide: WhitelabellingService, useValue: WhitelabellingStub },
        { provide: CommunicationProvider, useValue: communication },
        { provide: PaymentMethodsService, useValue: paymentMethodsService },
        { provide: ConfigService, useValue: configService },
        {
          provide: CustomerSavedDetailsService,
          useValue: customerSavedDetailsService
        }
      ]
    }).compileComponents();
    setupConfig = TestBed.get(SetupConfigProvider);
  });

  it('should register for configuration event on creation', () => {
    expect(communication.onConfiguration).toHaveBeenCalledWith(
      jasmine.any(Function)
    );
  });

  it('should request available payment methods when configuration is received', () => {
    let config = prepareConfig();
    invokeConfigurationCallback(config);

    expect(paymentMethodsService.fetchPaymentMethods).toHaveBeenCalledWith(
      config.options.currency
    );
  });

  it('should update configuration with payment methods', fakeAsync(() => {
    let config = prepareConfig();
    invokeConfigurationCallback(config, (msg: any) => {
      tick();
      expect(setupConfig.paymentMethodsConfig).toEqual(
        AVAILABLE_PAYMENT_METHODS
      );
      expect(msg).toBeNull();
    });
  }));

  it('should reply with error if querying of payment methods fails', fakeAsync(() => {
    let config = prepareConfig();
    paymentMethodsFetchSpy.and.returnValue(
      throwError(Util.HostedError.createFailedToInitializeCheckoutError())
    );

    invokeConfigurationCallback(config, (error: Util.HostedErrorEntity) => {
      tick();
      expect(paymentMethodsService.fetchPaymentMethods).toHaveBeenCalledWith(
        config.options.currency
      );
      expect(error).toEqual(
        Util.HostedError.createFailedToInitializeCheckoutError()
      );
    });
  }));

  it('should reply with error if Invalid API Key is passed', fakeAsync(() => {
    let config = prepareConfig();
    paymentMethodsFetchSpy.and.returnValue(throwError({ code: '5279' }));

    invokeConfigurationCallback(config, (error: Util.HostedErrorEntity) => {
      tick();
      expect(paymentMethodsService.fetchPaymentMethods).toHaveBeenCalledWith(
        config.options.currency
      );
      expect(error).toEqual(Util.HostedError.createInvalidApiKeyError());
    });
  }));

  it('should initialize members on configuration event', () => {
    let config = prepareConfig();
    invokeConfigurationCallback(config);

    expect(setupConfig.apiKey).toBe(config.apiKey);
    expect(setupConfig.version).toBe(config.version);
    expect(setupConfig.amount).toBe(config.options.amount);
    expect(setupConfig.currency).toBe(config.options.currency);
    expect(setupConfig.environment).toBe(config.options.environmentUrl);
    expect(setupConfig.locale).toBe(config.options.locale);
    expect(setupConfig.billingAddress).toEqual(config.options.billingAddress);
    expect(setupConfig.customerId).toEqual(
      config.options.singleUseCustomerToken
    );
    expect(setupConfig.customer).toEqual(config.options.customer);
    expect(setupConfig.merchantRefNum).toEqual(config.options.merchantRefNum);
    expect(setupConfig.merchantDescriptor).toEqual(
      config.options.merchantDescriptor
    );
    expect(setupConfig.threeDs).toEqual(config.options.threeDs);
    expect(configServiceSimulatorSpy.calls.mostRecent().args[0]).toEqual(
      config.options.simulator
    );
    expect(configServiceLiveModeSpy.calls.mostRecent().args[0]).toEqual(
      config.options.liveMode
    );
  });

  it('should notify any subscribers for display amount change', fakeAsync(() => {
    expect(setupConfig.displayAmount).toBe('');
    invokeConfigurationCallback(prepareConfig());
    tick();

    setupConfig.configurationReceived$.subscribe(() => {
      expect(setupConfig.displayAmount).toEqual(FORMATTED_AMOUNT);
    });
  }));

  it('should return undefined when billingAddress is undefined', () => {
    let config = prepareConfig();
    config.options.billingAddress = undefined;
    invokeConfigurationCallback(config);

    expect(setupConfig.billingAddress).toEqual(undefined);
  });

  it('should populate the saved customer details from the API call', fakeAsync(() => {
    let config = prepareConfig();
    invokeConfigurationCallback(config);
    setupConfig.fetchCustomerDetails();
    tick();
    expect(customerSavedDetailsService.getCustomerDetails).toHaveBeenCalledWith(
      config.options.singleUseCustomerToken
    );
    expect(setupConfig.customerSavedData).toEqual(SAVED_CUSTOMER_DETAILS);
    expect(setupConfig.savedAddresses).toEqual(
      SAVED_CUSTOMER_DETAILS.addresses
    );
    expect(setupConfig.getSavedPaymentHandles()).toEqual(
      SAVED_CUSTOMER_DETAILS.paymentHandles
    );
  }));

  it('should not throw error when customer details API call fails', fakeAsync(() => {
    let config = prepareConfig();
    customerSavedDetailsSpy.and.returnValue(
      throwError(Util.HostedError.createFailedToInitializeCheckoutError())
    );
    config.options.billingAddress = undefined;
    setupConfig.customerId = CUSTOMER_ID;
    setupConfig.fetchCustomerDetails();
    expect(customerSavedDetailsService.getCustomerDetails).toHaveBeenCalledWith(
      config.options.singleUseCustomerToken
    );
    expect(setupConfig.savedAddresses).toEqual([]);
    expect(setupConfig.getSavedPaymentHandles()).toEqual([]);
  }));

  it('should return copy of SavedAddresses', () => {
    let config = prepareConfig();
    invokeConfigurationCallback(config);
    setupConfig.fetchCustomerDetails();
    let savedAddresses1 = setupConfig.savedAddresses;
    savedAddresses1[0].country = 'JAPAN';
    let savedAddresses2 = setupConfig.savedAddresses;
    savedAddresses2[0].country = 'CHINA';

    expect(savedAddresses1[0].country).not.toEqual(savedAddresses2[0].country);
  });

  it('should return copy of SavedPaymentHandle', () => {
    let config = prepareConfig();
    invokeConfigurationCallback(config);
    setupConfig.fetchCustomerDetails();
    let savedPaymentHandle1 = setupConfig.getSavedPaymentHandles();
    savedPaymentHandle1[0].id = '1';
    let savedPaymentHandle2 = setupConfig.getSavedPaymentHandles();
    savedPaymentHandle2[0].id = '2';

    expect(savedPaymentHandle1[0].id).not.toEqual(savedPaymentHandle2[0].id);
  });

  it('should return clientInfo', () => {
    let config = prepareConfig();
    invokeConfigurationCallback(config);
    let expectedClientInfo = {
      correlationId: config.instanceId,
      version: config.version,
      invocationId: 'invocationId123',
      appName: 'atlas.checkout'
    };

    expect(setupConfig.getClientInfo()).toEqual(expectedClientInfo);
  });

  it('should call amount formatter when decimal place is different from 0', () => {
    let config = prepareConfig();

    invokeConfigurationCallback(config);

    expect(amountFormatterGetDecimalPlacesSpy).toHaveBeenCalledWith(
      config.options.currency
    );
    expect(setupConfig.displayAmount).toEqual('$' + FORMATTED_AMOUNT);
  });

  it('should not call amount formatter when decimal place is 0', () => {
    const EXPECTED_AMOUNT = '12,332.00';
    amountFormatterGetDecimalPlacesSpy.and.returnValue(0);
    let config = prepareConfig();

    invokeConfigurationCallback(config);

    expect(amountFormatterGetDecimalPlacesSpy).toHaveBeenCalledWith(
      config.options.currency
    );
    expect(amountFormatterFormatAmountSpy).not.toHaveBeenCalled();
    expect(setupConfig.displayAmount).toEqual('$' + EXPECTED_AMOUNT);
  });

  it("initializeThreatMatrix method should initialize threat matrix only if it's not initialized earlier", () => {
    const threatMatrixInitSpy = spyOn(window, '_initThreatMatrix');
    const orgId = 'test-id';
    const instanceId = 'test-id';
    setupConfig.instanceId = instanceId;
    setupConfig.initializeThreatMatrix(orgId);
    expect(threatMatrixInitSpy).toHaveBeenCalledWith(orgId, instanceId);
    expect(setupConfig.threatMatrixInitialized).toEqual(true);
    setupConfig.initializeThreatMatrix(orgId);
    expect(threatMatrixInitSpy).toHaveBeenCalledTimes(1);
  });

  function invokeConfigurationCallback(
    configuration: SetupConfigurationMessage,
    fn: (error: Util.HostedErrorEntity) => void = () => {}
  ): void {
    let callback: (
      config: SetupConfigurationMessage,
      reply?: Util.MessageCallback
    ) => void = communicationOnConfigurationSpy.calls.argsFor(0)[0];
    callback(configuration, fn);
  }

  function prepareConfig(
    amount: number = MINOR_UNITS_AMOUNT,
    currency: string = 'USD'
  ): SetupConfigurationMessage {
    return {
      apiKey: 'OT-123:pass',
      version: '1.5.0',
      instanceId: 'instance-id-123',
      options: {
        amount: amount,
        currency: currency,
        environmentUrl: 'https://example.com/api',
        locale: 'en_US',
        billingAddress: BILLING_ADDRESS,
        singleUseCustomerToken: CUSTOMER_ID,
        customer: CUSTOMER_INFO,
        merchantRefNum: '1546428282313',
        merchantDescriptor: {
          dynamicDescriptor: 'Test Description',
          phone: '123456'
        },
        threeDs: {
          merchantUrl: 'merchantURL',
          messageCategory: 'MSG_CATEGORY',
          authenticationPurpose: 'authenticationPurpose',
          deviceChannel: 'deviceChannel'
        },
        liveMode: false,
        simulator: 'EXTERNAL',
        paymentMethodDetails: {}
      }
    };
  }
});

import { CallbackWrapper } from 'internal/src/app/shared/models/callback-wrapper';
import { PaymentTokenMetaInfo } from 'common/communication-contract';
import {
  BasicValidation, Environment, HostedError, HostedErrorEntity, ThreeDSv2Validation,
} from 'hosted-utils';
import {
  CloseCallback, ModifySavedCardCallback, SetupOptions,
} from 'sdk/public-api';
import { validateCallbacks, validateSetup } from 'sdk/validation';

const API_KEY
  = 'aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNz'
  + 'Q4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh';
const CLOSE_CALLBACK: CloseCallback = (): void => { /* Empty Function */ };
const RESULT_CALLBACK = (): void => { /* Empty Function */ };
const MODIFY_SAVED_CARD_CALLBACK = (): void => { /* Empty Function */ };

let callbackWrapper: CallbackWrapper;

const INSTANCE_ID = 'intanceId';

describe('[UNIT TEST] Validation.', () => {
  let isStringSpy: jasmine.Spy;
  let isNumberSpy: jasmine.Spy;
  let isObjectSpy: jasmine.Spy;
  let isProvidedSpy: jasmine.Spy;
  let isOptionalFunctionSpy: jasmine.Spy;
  let environmentValidateSpy: jasmine.Spy;
  let isApiKeySpy: jasmine.Spy;
  let isArraySpy: jasmine.Spy;
  let isSingleUseProfileToken: jasmine.Spy;
  let isCurrencyValidSpy: jasmine.Spy;
  let isCountryValidSpy: jasmine.Spy;
  let isBoolean: jasmine.Spy;
  let isOptionalBoolean: jasmine.Spy;
  let validateThreeDSOptionsSpy: jasmine.Spy;
  let isAmountValidSpy: jasmine.Spy;

  let options: SetupOptions;
  let expectedOptions: any;

  beforeEach(() => {
    isStringSpy = spyOn(BasicValidation, 'isString').and.callThrough();
    isNumberSpy = spyOn(BasicValidation, 'isNumber').and.callThrough();
    isObjectSpy = spyOn(BasicValidation, 'isObject').and.callThrough();
    isProvidedSpy = spyOn(BasicValidation, 'isProvided').and.callThrough();
    isOptionalFunctionSpy = spyOn(BasicValidation, 'isOptionalFunction').and.callThrough();
    environmentValidateSpy = spyOn(Environment, 'validate').and.callThrough();
    isApiKeySpy = spyOn(BasicValidation, 'isApiKey').and.callThrough();
    isArraySpy = spyOn(BasicValidation, 'isArray').and.callThrough();
    isSingleUseProfileToken = spyOn(BasicValidation, 'isSingleUseProfileToken').and.callThrough();
    isCurrencyValidSpy = spyOn(BasicValidation, 'isCurrencyValid').and.callThrough();
    isCountryValidSpy = spyOn(BasicValidation, 'isCountryValid').and.callThrough();
    isBoolean = spyOn(BasicValidation, 'isBoolean').and.callThrough();
    isOptionalBoolean = spyOn(BasicValidation, 'isOptionalBoolean').and.callThrough();
    validateThreeDSOptionsSpy = spyOn(ThreeDSv2Validation, 'validateOptions').and.callThrough();
    isAmountValidSpy = spyOn(BasicValidation, 'isAmountValid').and.callThrough();

    options = {
      amount: 500,
      currency: 'USD',
      companyName: 'Heavy Metal Ltd.',
      holderName: 'George Michael',
      environment: 'LIVE',
      imageUrl: 'https://example.com/favicon.ico',
      accounts: {
        CC: 1020,
      },
      locale: 'en_US',
      billingAddress: {
        city: 'Varna',
        country: 'BG',
        zip: '1000',
        street: 'Vesko Marinov N1',
        street2: 'Vesko Marinov N2',
        state: 'Varna',
      },
      shippingAddress: {
        recipientName: 'Brian Robinson',
        street: '4th Floor',
        street2: 'Unit #34',
        city: 'San Jose',
        country: 'US',
        zip: '95131',
        state: 'CA',
      },
      buttonColor: '#eeeeee',
      buttonLabel: 'Pay',
      preferredPaymentMethod: 'Cards',
      paymentMethodDetails: {
        paysafecard: {
          consumerId: 'the consumer id',
        },
      },
      paymentMethodHeaders: {
        simulator: 'INTERNAL',
      },
      displayPaymentMethods: ['cards', 'directdebit', 'paysafecard', 'interac'],
      singleUseProfileToken: 'fgt345ijduETR654',
      showSaveCardCheckboxes: true,
      hideAmount: false,
      maskCvv: true,
    };

    callbackWrapper = {
      resultCallback: RESULT_CALLBACK,
      closeCallback: CLOSE_CALLBACK,
      modifySavedCardCallback: MODIFY_SAVED_CARD_CALLBACK,
    };

    expectedOptions = JSON.parse(JSON.stringify(options));
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('should pass for valid setup arguments', () => {
    validateSetup(API_KEY, options);

    expect(isApiKeySpy).toHaveBeenCalledWith(API_KEY);

    expect(isObjectSpy).toHaveBeenCalledWith(expectedOptions);
    expect(isNumberSpy).toHaveBeenCalledWith(expectedOptions.amount);
    expect(isCurrencyValidSpy).toHaveBeenCalledWith(expectedOptions.currency);
    expect(isStringSpy).toHaveBeenCalledWith(expectedOptions.companyName);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.holderName);
    expect(isStringSpy).toHaveBeenCalledWith(expectedOptions.holderName);
    expect(environmentValidateSpy).toHaveBeenCalledWith(expectedOptions.environment);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.imageUrl);
    expect(isStringSpy).toHaveBeenCalledWith(expectedOptions.imageUrl);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.accounts);
    expect(isObjectSpy).toHaveBeenCalledWith(expectedOptions.accounts);
    expect(isNumberSpy).toHaveBeenCalledWith(expectedOptions.accounts.CC);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.locale);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.buttonColor);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.buttonLabel);

    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.billingAddress);
    expect(isCountryValidSpy).toHaveBeenCalledWith(expectedOptions.billingAddress.country);
    expect(isStringSpy).toHaveBeenCalledWith(expectedOptions.billingAddress.zip);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.billingAddress.city);
    expect(isStringSpy).toHaveBeenCalledWith(expectedOptions.billingAddress.city);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.billingAddress.street);
    expect(isStringSpy).toHaveBeenCalledWith(expectedOptions.billingAddress.street);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.billingAddress.street2);
    expect(isStringSpy).toHaveBeenCalledWith(expectedOptions.billingAddress.street2);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.billingAddress.state);
    expect(isStringSpy).toHaveBeenCalledWith(expectedOptions.billingAddress.state);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.paymentMethodDetails);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.paymentMethodDetails.paysafecard);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.paymentMethodDetails.paysafecard.consumerId);
    expect(isStringSpy).toHaveBeenCalledWith(expectedOptions.paymentMethodDetails.paysafecard.consumerId);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.paymentMethodHeaders);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.displayPaymentMethods);
    expect(isArraySpy).toHaveBeenCalledWith(expectedOptions.displayPaymentMethods);
    expectedOptions.displayPaymentMethods.forEach((paymentMethod: string) => {
      expect(isStringSpy).toHaveBeenCalledWith(paymentMethod);
    });

    expect(isOptionalBoolean).toHaveBeenCalledWith(expectedOptions.maskCvv);
  });

  it('should pass for valid callback arguments', () => {
    validateCallbacks('', callbackWrapper);

    expect(isOptionalFunctionSpy).toHaveBeenCalledWith(callbackWrapper.closeCallback);
    expect(isOptionalFunctionSpy).toHaveBeenCalledWith(callbackWrapper.modifySavedCardCallback);
  });

  ['NO_SHIPPING', 'GET_FROM_FILE', 'SET_PROVIDED_ADDRESS'].forEach((shippingPreference) => {
    it(`should pass for valid PayPal shipping preference - ${shippingPreference}`, () => {
      options.paymentMethodDetails.paypal = { shippingPreference: shippingPreference as string };
      validateSetup(API_KEY, options);
      expect(isProvidedSpy).toHaveBeenCalledWith(shippingPreference);
    });
  });

  it('should throw error for already existing iframe with id paysafe-checkout', () => {
    const iframe: HTMLElement = document.createElement('iframe');
    iframe.id = 'paysafe-checkout';
    document.body.appendChild(iframe);
    callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createCheckoutAlreadyOpenedError());
  });

  it('should throw error for numeric apiKey', () => {
    const INVALID_API_KEY: string = 643164 as any;
    callValidateSetup(INVALID_API_KEY, options, callbackWrapper, HostedError.createInvalidApiKeyError());
    expect(isApiKeySpy).toHaveBeenCalledWith(INVALID_API_KEY);
  });

  it('should throw error for invalid apiKey format', () => {
    const INVALID_API_KEY
      = 'aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGVCLXFhMi0wLTU4MThjN2RjLTAtMzAyYzAyMTQ'
      + 'yYTU1YjkzOWE3NDgxZDc0NmVmMjVjZmY5ZGVkNGNjYWExMmRjOWNlMDIxNDEzYzlmMTA3YWQ0MzQ1ZTdjYTg2NnU3';
    callValidateSetup(INVALID_API_KEY, options, callbackWrapper, HostedError.createInvalidApiKeyError());
    expect(isApiKeySpy).toHaveBeenCalledWith(INVALID_API_KEY);
  });

  it('should throw error for invalid close callback', () => {
    const INVALID_CALLBACK: CloseCallback = 'fuergydfgdf' as any;
    callbackWrapper.closeCallback = INVALID_CALLBACK;

    callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidCloseCallbackError(INSTANCE_ID));

    expect(isOptionalFunctionSpy).toHaveBeenCalledWith(INVALID_CALLBACK);
    expect(isOptionalFunctionSpy).not.toHaveBeenCalledWith(callbackWrapper.modifySavedCardCallback);
  });

  it('should throw error for invalid modifySavedCards callback', () => {
    const INVALID_CALLBACK: ModifySavedCardCallback = 'fuergydfgdf' as any;
    callbackWrapper.modifySavedCardCallback = INVALID_CALLBACK;

    callValidateSetup(API_KEY, options, callbackWrapper,
      HostedError.createInvalidModifySavedCardCallbackError(INSTANCE_ID));

    expect(isOptionalFunctionSpy).toHaveBeenCalledWith(callbackWrapper.closeCallback);
    expect(isOptionalFunctionSpy).toHaveBeenCalledWith('fuergydfgdf');
  });

  it('should throw error for invalid setupOptions', () => {
    const INVALID_OPTIONS: SetupOptions = 32147623523 as any;
    callValidateSetup(API_KEY, INVALID_OPTIONS, callbackWrapper, HostedError.createInvalidOptionsArgumentError());
    expect(isObjectSpy).toHaveBeenCalledWith(INVALID_OPTIONS);
  });

  it('should throw error for invalid amount', () => {
    const INVALID_AMOUNT: number = 'dfweyggfsdgf' as any;
    options.amount = INVALID_AMOUNT;
    callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidAmountError());
    expect(isAmountValidSpy).toHaveBeenCalledWith(INVALID_AMOUNT, 1);
  });

  it('should throw error when amount contains more than 9 digits', () => {
    const INVALID_AMOUNT = 1234567890;
    options.amount = INVALID_AMOUNT;
    callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidAmountError());
    expect(isAmountValidSpy).toHaveBeenCalledWith(INVALID_AMOUNT, 1);
  });

  [312423144214124, 'usd'].forEach((invalidCurrency) => {
    it(`should throw error for invalid currency - ${invalidCurrency}`, () => {
      options.currency = invalidCurrency as any;
      callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidCurrencyError());
      expect(isCurrencyValidSpy).toHaveBeenCalledWith(invalidCurrency);
    });
  });

  [534757234923, generateRandomString(61)].forEach((invalidCompanyName) => {
    it(`should throw error for invalid companyName - ${invalidCompanyName}`, () => {
      options.companyName = invalidCompanyName as any;
      callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidCompanyNameError());
      expect(isStringSpy).toHaveBeenCalledWith(invalidCompanyName);
    });
  });

  [123532752323, generateRandomString(161)].forEach((invalidHolderName) => {
    it(`should throw error for invalid holderName - ${invalidHolderName}`, () => {
      options.holderName = invalidHolderName as any;
      callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidHolderNameError());
      expect(isProvidedSpy).toHaveBeenCalledWith(invalidHolderName);
      expect(isStringSpy).toHaveBeenCalledWith(invalidHolderName);
    });
  });

  it('should throw error for invalid environment', () => {
    const INVALID_ENVIRONMENT = 'mapr';
    const EXPECTED_ERROR: HostedErrorEntity = HostedError.createEnvironmentDoesntMatchError(INVALID_ENVIRONMENT);
    options.environment = INVALID_ENVIRONMENT;
    callValidateSetup(API_KEY, options, callbackWrapper, EXPECTED_ERROR);
    expect(environmentValidateSpy).toHaveBeenCalledWith(INVALID_ENVIRONMENT);
  });

  [9467342234235, 'http://example.com/image.jpg', `https://${generateRandomString(1993)}`].forEach((invalidImageUrl) => {
    it(`should throw error for invalid imageUrl ${invalidImageUrl}`, () => {
      options.imageUrl = invalidImageUrl as any;
      callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidImageUrlError());
      expect(isProvidedSpy).toHaveBeenCalledWith(invalidImageUrl);
      expect(isStringSpy).toHaveBeenCalledWith(invalidImageUrl);
    });
  });

  it('should throw error for invalid accounts', () => {
    const INVALID_ACCOUNTS: any = 102013124141;
    options.accounts = INVALID_ACCOUNTS;
    callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidAccountsError());
    expect(isProvidedSpy).toHaveBeenCalledWith(INVALID_ACCOUNTS);
    expect(isObjectSpy).toHaveBeenCalledWith(INVALID_ACCOUNTS);
  });

  it('should throw error for invalid accountId for cards', () => {
    const INVALID_ACCOUNT_ID: any = { data: 'rh3478tggb347t' };
    options.accounts.CC = INVALID_ACCOUNT_ID;
    callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidAccountIdError('CC'));
    expect(isNumberSpy).toHaveBeenCalledWith(INVALID_ACCOUNT_ID);
  });

  it('should throw error for invalid locale', () => {
    const INVALID_LOCALE = '123435423421321458';
    options.locale = INVALID_LOCALE;
    callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidLocaleError());
    expect(isProvidedSpy).toHaveBeenCalledWith(INVALID_LOCALE);
  });

  it('should throw error for invalid simulator', () => {
    const INVALID_SIMULATOR = 'UNKNOWN';
    options.paymentMethodHeaders.simulator = INVALID_SIMULATOR;
    callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidSimulatorParameterError());
    expect(isProvidedSpy).toHaveBeenCalledWith(INVALID_SIMULATOR);
  });

  [12345, '', 'longconsumeridstringlongconsumeridstringlongconsumeridstring'].forEach((invalidConsumer) => {
    it(`should throw error for invalid paysafecard consumer id - ${invalidConsumer}`, () => {
      options.paymentMethodDetails = { paysafecard: { consumerId: invalidConsumer as any } };
      callValidateSetup(
        API_KEY,
        options,
        callbackWrapper,
        HostedError.createInvalidPaysafecardConsumerIdParameterError(),
      );
      expect(isProvidedSpy).toHaveBeenCalledWith(invalidConsumer);
    });
  });

  [{}, '', [], 12345, 'GET_FROM_FILEx', CLOSE_CALLBACK, true].forEach((invalidShippingPreference) => {
    it(`should throw error for invalid PayPal shipping preference - ${invalidShippingPreference}`, () => {
      options.paymentMethodDetails = {
        paypal: { shippingPreference: invalidShippingPreference as any },
      };
      callValidateSetup(
        API_KEY,
        options,
        callbackWrapper,
        HostedError.createInvalidPayPalShippingPreferenceParameterError(),
      );
      expect(isProvidedSpy).toHaveBeenCalledWith(invalidShippingPreference);
    });
  });

  it('should throw error for invalid shippingAddress', () => {
    const invalidShippingAddress: any = '35t78hght465tb';
    options.shippingAddress = invalidShippingAddress;
    callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidShippingAddress());
    expect(isProvidedSpy).toHaveBeenCalledWith(invalidShippingAddress);
    expect(isObjectSpy).toHaveBeenCalledWith(invalidShippingAddress);
  });

  [5235623542367467243, generateRandomString(256)].forEach((invalidRecipientName) => {
    it(`should throw error for invalid Shipping Address recipient name - ${invalidRecipientName}`, () => {
      options.shippingAddress.recipientName = invalidRecipientName as any;
      callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createShippingAddressRecipientName());
      expect(isStringSpy).toHaveBeenCalledWith(invalidRecipientName);
    });
  });

  [73256230742389147, '', generateRandomString(51)].forEach((invalidStreet) => {
    it(`should throw error for invalid Shipping Address street - ${invalidStreet}`, () => {
      options.shippingAddress.street = invalidStreet as any;
      callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidShippingAddressStreetError());
      expect(isStringSpy).toHaveBeenCalledWith(invalidStreet);
    });
  });

  [42376523472146, generateRandomString(51)].forEach((invalidStreet2) => {
    it(`should throw error for invalid Shipping Address street2 - ${invalidStreet2}`, () => {
      options.shippingAddress.street2 = invalidStreet2 as any;
      callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidShippingAddressStreet2Error());
      expect(isProvidedSpy).toHaveBeenCalledWith(invalidStreet2);
      expect(isStringSpy).toHaveBeenCalledWith(invalidStreet2);
    });
  });

  [5235623542367467243, generateRandomString(41)].forEach((invalidCity) => {
    it(`should throw error for invalid Shipping Address city - ${invalidCity}`, () => {
      options.billingAddress.city = invalidCity as any;
      callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidBillingAddressCityError());
      expect(isProvidedSpy).toHaveBeenCalledWith(invalidCity);
      expect(isStringSpy).toHaveBeenCalledWith(invalidCity);
    });
  });

  [23764237562342184, generateRandomString(41)].forEach((invalidState) => {
    it(`should throw error for invalid Shipping Address state - ${invalidState}`, () => {
      options.shippingAddress.state = invalidState as any;
      callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidShippingAddressStateError());
      expect(isProvidedSpy).toHaveBeenCalledWith(invalidState);
      expect(isStringSpy).toHaveBeenCalledWith(invalidState);
    });
  });

  [56232314823157, '', 'XX'].forEach((invalidCountry) => {
    it(`should throw error for invalid Shipping Address country - ${invalidCountry}`, () => {
      options.shippingAddress.country = invalidCountry as any;
      callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidShippingAddressCountryError());
      expect(isCountryValidSpy).toHaveBeenCalledWith(invalidCountry);
    });
  });

  [23271462323623, '', generateRandomString(11)].forEach((invalidZip) => {
    it(`should throw error for invalid Shipping Address zip - ${invalidZip}`, () => {
      options.shippingAddress.zip = invalidZip as any;
      callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidShippingAddressZipError());
      expect(isStringSpy).toHaveBeenCalledWith(invalidZip);
    });
  });

  it('should throw error for invalid billingAddress', () => {
    const INVALID_BILLING_ADDRESS: any = '35t78hght465tb';
    options.billingAddress = INVALID_BILLING_ADDRESS;
    callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidBillingAddress());
    expect(isProvidedSpy).toHaveBeenCalledWith(INVALID_BILLING_ADDRESS);
    expect(isObjectSpy).toHaveBeenCalledWith(INVALID_BILLING_ADDRESS);
  });

  [5235623542367467243, 'sssssssssssssssssssssssssssssssssssssssss'].forEach((invalidCity) => {
    it(`should throw error for invalid city - ${invalidCity}`, () => {
      options.billingAddress.city = invalidCity as any;
      callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidBillingAddressCityError());
      expect(isProvidedSpy).toHaveBeenCalledWith(invalidCity);
      expect(isStringSpy).toHaveBeenCalledWith(invalidCity);
    });
  });

  [56232314823157, 'united states'].forEach((invalidCountry) => {
    it(`should throw error for invalid country - ${invalidCountry}`, () => {
      options.billingAddress.country = invalidCountry as any;
      callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidBillingAddressCountryError());
      expect(isCountryValidSpy).toHaveBeenCalledWith(invalidCountry);
    });
  });

  [23271462323623, ''].forEach((invalidZip) => {
    it(`should throw error for invalid zip - ${invalidZip}`, () => {
      options.billingAddress.zip = invalidZip as any;
      callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidBillingAddressZipError());
      expect(isStringSpy).toHaveBeenCalledWith(invalidZip);
    });
  });

  [73256230742389147, 'sssssssssssssssssssssssssssssssssssssssssssssssssss'].forEach((invalidStreet) => {
    it(`should throw error for invalid street - ${invalidStreet}`, () => {
      options.billingAddress.street = invalidStreet as any;
      callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidBillingAddressStreetError());
      expect(isProvidedSpy).toHaveBeenCalledWith(invalidStreet);
      expect(isStringSpy).toHaveBeenCalledWith(invalidStreet);
    });
  });

  [42376523472146, 'sssssssssssssssssssssssssssssssssssssssssssssssssss'].forEach((invalidStreet2) => {
    it(`should throw error for invalid street2 - ${invalidStreet2}`, () => {
      options.billingAddress.street2 = invalidStreet2 as any;
      callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidBillingAddressStreet2Error());
      expect(isProvidedSpy).toHaveBeenCalledWith(invalidStreet2);
      expect(isStringSpy).toHaveBeenCalledWith(invalidStreet2);
    });
  });

  [23764237562342184, 'sssssssssssssssssssssssssssssssssssssssss'].forEach((invalidState) => {
    it(`should throw error for invalid state - ${invalidState}`, () => {
      options.billingAddress.state = invalidState as any;
      callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidBillingAddressStateError());
      expect(isProvidedSpy).toHaveBeenCalledWith(invalidState);
      expect(isStringSpy).toHaveBeenCalledWith(invalidState);
    });
  });

  ['#123456789', '1234567', '#g123aa'].forEach((invalidHexColor) => {
    it(`should throw error for invalid button color - ${invalidHexColor}`, () => {
      options.buttonColor = invalidHexColor;
      callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidButtonColorError());
      expect(isProvidedSpy).toHaveBeenCalledWith(invalidHexColor);
    });
  });

  it('should throw error for invalid button label - ', () => {
    const longLabel = 'longlabelstringlonglabelstringlonglabelstring';
    options.buttonLabel = longLabel;
    callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidButtonLabelError());
    expect(isProvidedSpy).toHaveBeenCalledWith(longLabel);
  });

  it('should throw error for invalid preferred payment parameter', () => {
    const PAYMENT = 'DSK';
    options.preferredPaymentMethod = PAYMENT;
    callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidPaymentMethodError(PAYMENT));
    expect(isStringSpy).toHaveBeenCalledWith(PAYMENT);
    expect(isProvidedSpy).toHaveBeenCalledWith(PAYMENT);
  });

  it('should ignore optional preferred payment parameter', () => {
    options.preferredPaymentMethod = undefined;
    validateSetup(API_KEY, options);
    expect(isProvidedSpy).toHaveBeenCalledWith(undefined);
  });

  it('should allow all payment methods to be set as a preferred payment method', () => {
    const possiblePayments: string[] = Object.keys(PaymentTokenMetaInfo);
    let paymentsCount = 0;

    possiblePayments.forEach((paymentMethod: string) => {
      const paymentName: string = paymentMethod.toLowerCase().replace('_', '');
      options.preferredPaymentMethod = paymentName;
      validateSetup(API_KEY, options);

      expect(isProvidedSpy).toHaveBeenCalledWith(paymentName);
      expect(isStringSpy).toHaveBeenCalledWith(paymentName);

      paymentsCount++;
    });

    expect(paymentsCount).toBe(possiblePayments.length);
  });

  it('should throw error if checkout setup is invoked second time while loading', () => {
    const iframe: HTMLElement = document.createElement('iframe');
    iframe.id = 'preloaded-paysafe-checkout';
    (iframe as any).isLoading = true;
    document.body.appendChild(iframe);
    callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createCheckoutAlreadyOpenedError());
  });

  [['easypay'], [12], [undefined], [null], [callbackWrapper], [{}]].forEach((paymentMethod) => {
    it(`should throw error for invalid payment method - ${paymentMethod}`, () => {
      const PAYMENT_METHODS: any = paymentMethod;
      options.displayPaymentMethods = PAYMENT_METHODS;
      callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidDisplayPaymentMethodsError());
      expect(isProvidedSpy).toHaveBeenCalledWith(PAYMENT_METHODS);
      expect(isArraySpy).toHaveBeenCalledWith(PAYMENT_METHODS);
      expect(isStringSpy).toHaveBeenCalledWith(PAYMENT_METHODS[0]);
    });
  });

  it('should ignore optional displayPaymentMetod parameter', () => {
    const PAYMENT_METHODS: any = undefined;
    options.displayPaymentMethods = PAYMENT_METHODS;
    validateSetup(API_KEY, options);
    expect(isProvidedSpy).toHaveBeenCalledWith(undefined);
    expect(isArraySpy).not.toHaveBeenCalled();
  });

  [
    ['cards', 'directdebit', 'cards'],
    ['directdebit', 'Cards', 'cArDs'],
  ].forEach((displayPaymentMethods) => {
    it('should throw error for duplicate payment method', () => {
      options.displayPaymentMethods = displayPaymentMethods;
      callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createDuplicatePaymentMethodsError());
      expect(isProvidedSpy).toHaveBeenCalledWith(displayPaymentMethods);
      expect(isArraySpy).toHaveBeenCalledWith(displayPaymentMethods);
      displayPaymentMethods.forEach((paymentMethod: string) =>
        expect(isStringSpy).toHaveBeenCalledWith(paymentMethod));
    });
  });

  it('should throw an error if showSaveCardCheckboxes is invalid', () => {
    (options as any).showSaveCardCheckboxes = 'test';
    callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidShowSaveCardCheckboxesValue());
    expect(isBoolean).toHaveBeenCalledWith(options.showSaveCardCheckboxes);
  });

  it('should throw an error if hideAmount is invalid', () => {
    (options as any).hideAmount = 'test';
    callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidHideAmountValue());
    expect(isBoolean).toHaveBeenCalledWith(options.showSaveCardCheckboxes);
  });

  it('should throw an error if singleUseProfileToken is invalid', () => {
    options.singleUseProfileToken = 'invalid_token';
    callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidSingleUseProfileTokenError());
    expect(isSingleUseProfileToken).toHaveBeenCalledWith(options.singleUseProfileToken);
  });

  it('should validate setup if singleUseProfileToken is valid', () => {
    options.singleUseProfileToken = '234rfgt657YHG67u';
    validateSetup(API_KEY, options);
    expect(isSingleUseProfileToken).toHaveBeenCalledWith(options.singleUseProfileToken);
  });

  it('should reply with error when 3DS options validation fails', (done: DoneFn) => {
    const config: SetupOptions = JSON.parse(JSON.stringify(options));
    config.threeDS = {
      authenticationPurpose: 'PAYMENT_TRANSACTION',
      maxAuthorizationsForInstalmentPayment: 0,
    };

    try {
      validateSetup(API_KEY, config);
      fail('Should have thrown error.');
    } catch (actualError) {
      expect(actualError.code).toBe('9003');
      done();
    }
  });

  it('should validate setup if threeDS is valid', () => {
    const config: SetupOptions = JSON.parse(JSON.stringify(options));
    config.threeDS = {
      authenticationPurpose: 'PAYMENT_TRANSACTION',
      maxAuthorizationsForInstalmentPayment: 1,
    };
    validateSetup(API_KEY, config);
    expect(validateThreeDSOptionsSpy).toHaveBeenCalledWith(config.threeDS);
  });

  it('should throw error for invalid accountId if useThreeDSecureVersion2 is passed and accountId is not', () => {
    options.accounts = undefined;
    options.threeDS = {
      useThreeDSecureVersion2: true,
    };
    callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidAccountIdError('CC'));
    expect(isProvidedSpy).toHaveBeenCalledWith(undefined);
  });

  it('should throw error for passing billingAddress.useAsShippingAddress and shippingAddress in the same time', () => {
    options.billingAddress.useAsShippingAddress = true;

    callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidShippingAddressOperation());
  });

  it('should throw error for passing amount 0 and no threeDs object', () => {
    const invalidAmount = 0;
    options.amount = invalidAmount;
    callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidAmountError());
    expect(isAmountValidSpy).toHaveBeenCalledWith(invalidAmount, 1);
  });

  it('should pass if amount is 1 and no threeDs object', () => {
    const validAmount = 1;
    options.amount = validAmount;
    validateSetup(API_KEY, options);
    expect(isAmountValidSpy).toHaveBeenCalledWith(validAmount, 1);
  });

  it('should throw error for passing amount 0 and threeDs.useThreeDSecureVersion2 false', () => {
    const invalidAmount = 0;
    options.amount = invalidAmount;
    options.threeDS = {
      useThreeDSecureVersion2: false,
    };
    callValidateSetup(API_KEY, options, callbackWrapper, HostedError.createInvalidAmountError());
    expect(isAmountValidSpy).toHaveBeenCalledWith(invalidAmount, 1);
  });

  it('should pass if amount is 1 and threeDs.useThreeDSecureVersion2 false', () => {
    const validAmount = 1;
    options.amount = validAmount;
    options.threeDS = {
      useThreeDSecureVersion2: false,
    };
    validateSetup(API_KEY, options);
    expect(isAmountValidSpy).toHaveBeenCalledWith(validAmount, 1);
  });

  it('should pass if threeDS amount is 0 and threeDs.useThreeDSecureVersion2 true', () => {
    const validAmount = 0;
    options.amount = validAmount;
    options.threeDS = {
      useThreeDSecureVersion2: true,
    };
    validateSetup(API_KEY, options);
    expect(isAmountValidSpy).toHaveBeenCalledWith(validAmount, 0);
  });

  [534757234923, generateRandomString(1), [''], {}].forEach((maskCvv) => {
    it(`should throw error for invalid maskCvv - ${maskCvv}`, () => {
      options.maskCvv = maskCvv as any;
      callValidateSetup(
        API_KEY,
        options,
        callbackWrapper,
        HostedError.createTokenizeInvalidFieldsError([{ field: 'maskCvv', message: 'invalid value' }]),
      );
      expect(isOptionalBoolean).toHaveBeenCalledWith(maskCvv);
    });
  });

  function callValidateSetup(
    apiKey: string,
    setupOptions: SetupOptions,
    callbackWrapper: CallbackWrapper,
    expectedError: HostedErrorEntity,
  ): void {
    try {
      validateSetup(apiKey, setupOptions);
      validateCallbacks(INSTANCE_ID, callbackWrapper);
      fail('Should have thrown error.');
    } catch (actualError) {
      matchErrorResponse(actualError, expectedError);
    }
  }

  function matchErrorResponse(actual: any, expected: any): void {
    expect(actual.code).toEqual(expected.code);
    expect(actual.detailedMessage).toEqual(expected.detailedMessage);
    expect(actual.displayMessage).toEqual(expected.displayMessage);
  }

  function generateRandomString(length: number): string {
    let result = '';
    const possible = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    for (let i = 0; i < length; i++) {
      result += possible.charAt(Math.floor(Math.random() * possible.length));
    }
    return result;
  }
});

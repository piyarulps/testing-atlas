import { BasicValidation, Environment, HostedError, HostedErrorEntity } from "../utils";
import { CloseCallback, SetupOptions } from "./public-api";
import { validateSetup } from "./validation";

const API_KEY = "aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNz" +
    "Q4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh";
const CLOSE_CALLBACK = () => {};

describe("Validation", () => {
  let isStringSpy: jasmine.Spy;
  let isNumberSpy: jasmine.Spy;
  let isObjectSpy: jasmine.Spy;
  let isBooleanSpy: jasmine.Spy;
  let isProvidedSpy: jasmine.Spy;
  let isOptionalFunctionSpy: jasmine.Spy;
  let environmentValidateSpy: jasmine.Spy;
  let isApiKeySpy: jasmine.Spy;
  let isMaxElevenDigitsSpy: jasmine.Spy;
  let isOptionalBooleanSpy: jasmine.Spy;
  let isOptionalStringSpy: jasmine.Spy;
  let isStringInvalidSpy: jasmine.Spy;
  let isEmailSpy: jasmine.Spy;

  let options: SetupOptions;
  let expectedOptions: any;

  beforeEach(() => {
    isStringSpy = spyOn(BasicValidation, "isString").and.callThrough();
    isNumberSpy = spyOn(BasicValidation, "isNumber").and.callThrough();
    isObjectSpy = spyOn(BasicValidation, "isObject").and.callThrough();
    isBooleanSpy = spyOn(BasicValidation, "isBoolean").and.callThrough();
    isProvidedSpy = spyOn(BasicValidation, "isProvided").and.callThrough();
    isOptionalFunctionSpy = spyOn(BasicValidation, "isOptionalFunction").and.callThrough();
    environmentValidateSpy = spyOn(Environment, "validate").and.callThrough();
    isApiKeySpy = spyOn(BasicValidation, "isApiKey").and.callThrough();
    isMaxElevenDigitsSpy = spyOn(BasicValidation, "isMaxElevenDigits").and.callThrough();
    isOptionalBooleanSpy = spyOn(BasicValidation, "isOptionalBoolean").and.callThrough();
    isOptionalStringSpy = spyOn(BasicValidation, "isOptionalString").and.callThrough();
    isStringInvalidSpy = spyOn(BasicValidation, "isStringInvalid").and.callThrough();
    isEmailSpy = spyOn(BasicValidation, "isEmail").and.callThrough();

    options = {
      amount: 500,
      currency: "USD",
      environment: "LIVE",
      locale: "en_US",
      merchantRefNum: "1546428282313",
      billingAddress: {
        nickName: "jhon",
        city: "Varna",
        country: "US",
        zip: "1000",
        street: "Vesko Marinov N1",
        state: "NY"
      },
      paymentMethodDetails: {
        paysafecard: {
          consumerId: "the consumer id"
        },
        paysafecash: {
          consumerId: "testPaysafeCashConsumer"
        },
        instantach: {
          consumerId: "test@atlas.com",
          emailSubject: "Payout for XYZ",
          emailMessage: "Note for email here",
          paymentId: "12321312"
        },
        neteller: {
          consumerId: "abc@xyz.com"
        }
      },
      customer: {
        firstName: "Jhon",
        lastName: "Wick",
        dateOfBirth: {
          day: 21,
          year: 1980,
          month: 12
        },
        email: "email@email.com"
      },
      canEditAmount: false,
      skin: "default",
      simulator: "EXTERNAL",
      liveMode: false,
      merchantDescriptor: {
        dynamicDescriptor: "Test Description",
        phone: "123456"
      }
    };

    expectedOptions = JSON.parse(JSON.stringify(options));
  });

  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("should pass for valid setup arguments", () => {
    validateSetup(API_KEY, options, CLOSE_CALLBACK);

    expect(isApiKeySpy).toHaveBeenCalledWith(API_KEY);
    expect(isOptionalFunctionSpy).toHaveBeenCalledWith(CLOSE_CALLBACK);

    expect(isObjectSpy).toHaveBeenCalledWith(expectedOptions);
    expect(isNumberSpy).toHaveBeenCalledWith(expectedOptions.amount);
    expect(isStringSpy).toHaveBeenCalledWith(expectedOptions.currency);
    expect(environmentValidateSpy).toHaveBeenCalledWith(expectedOptions.environment);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.locale);

    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.billingAddress.nickName);
    expect(isStringInvalidSpy).toHaveBeenCalledWith(expectedOptions.billingAddress.nickName, 50);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.billingAddress);
    expect(isStringSpy).toHaveBeenCalledWith(expectedOptions.billingAddress.country);
    expect(isStringSpy).toHaveBeenCalledWith(expectedOptions.billingAddress.zip);
    expect(isStringSpy).toHaveBeenCalledWith(expectedOptions.billingAddress.city);
    expect(isStringSpy).toHaveBeenCalledWith(expectedOptions.billingAddress.street);
    expect(isStringSpy).toHaveBeenCalledWith(expectedOptions.billingAddress.state);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.paymentMethodDetails);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.paymentMethodDetails.paysafecard);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.paymentMethodDetails.paysafecard.consumerId);
    expect(isStringSpy).toHaveBeenCalledWith(expectedOptions.paymentMethodDetails.paysafecard.consumerId);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.paymentMethodDetails.paysafecash);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.paymentMethodDetails.paysafecash.consumerId);
    expect(isStringSpy).toHaveBeenCalledWith(expectedOptions.paymentMethodDetails.paysafecash.consumerId);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.merchantDescriptor);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.merchantDescriptor.dynamicDescriptor);
    expect(isStringSpy).toHaveBeenCalledWith(expectedOptions.merchantDescriptor.dynamicDescriptor);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.merchantDescriptor.phone);
    expect(isStringSpy).toHaveBeenCalledWith(expectedOptions.merchantDescriptor.phone);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.paymentMethodDetails.paysafecash);
    expect(isProvidedSpy).toHaveBeenCalledWith(expectedOptions.paymentMethodDetails.paysafecash.consumerId);
    expect(isStringSpy).toHaveBeenCalledWith(expectedOptions.paymentMethodDetails.paysafecash.consumerId);
  });

  it("should throw error for already existing iframe with id atlas-checkout", () => {
    let iframe = document.createElement("iframe");
    iframe.id = "atlas-checkout";
    document.body.appendChild(iframe);
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createCheckoutAlreadyOpenedError());
  });

  it("should throw error for numeric apiKey", () => {
    const INVALID_API_KEY = 643164 as any;
    callValidateSetup(INVALID_API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidApiKeyError());
    expect(isApiKeySpy).toHaveBeenCalledWith(INVALID_API_KEY);
  });

  it("should throw error for invalid apiKey format", () => {
    const INVALID_API_KEY = "aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGVCLXFhMi0wLTU4MThjN2RjLTAtMzAyYzAyMTQ" +
        "yYTU1YjkzOWE3NDgxZDc0NmVmMjVjZmY5ZGVkNGNjYWExMmRjOWNlMDIxNDEzYzlmMTA3YWQ0MzQ1ZTdjYTg2NnU3";
    callValidateSetup(INVALID_API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidApiKeyError());
    expect(isApiKeySpy).toHaveBeenCalledWith(INVALID_API_KEY);
  });

  it("should throw error for invalid merchantRefNum", () => {
    options.merchantRefNum = null;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidMerchantRefNumberError());
    expect(isStringSpy).toHaveBeenCalledWith(null);
  });

  it("shouldn't throw error when merchantRefNum is of length 255", () => {
    const ref = generateStringOfLength(255);
    options.merchantRefNum = ref;
    validateSetup(API_KEY, options, CLOSE_CALLBACK);
    expect(isStringSpy).toHaveBeenCalledWith(ref);
  });

  it("should throw error for invalid merchantRefNum", () => {
    const ref = generateStringOfLength(256);
    options.merchantRefNum = ref;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidMerchantRefNumberError());
    expect(isStringSpy).toHaveBeenCalledWith(ref);
  });

  function generateStringOfLength(len: number) {
    let ref = "";
    for (let index = 0; index < len; index++) {
      ref += "A";
    }
    return ref;
  }

  it("should throw error for invalid close callback", () => {
    const INVALID_CLOSE_CALLBACK = "fuergydfgdf" as any;
    callValidateSetup(API_KEY, options, INVALID_CLOSE_CALLBACK, HostedError.createInvalidCloseCallbackError());
    expect(isOptionalFunctionSpy).toHaveBeenCalledWith(INVALID_CLOSE_CALLBACK);
  });

  it("should throw error for invalid setupOptions", () => {
    const INVALID_OPTIONS = 32147623523 as any;
    callValidateSetup(API_KEY, INVALID_OPTIONS, CLOSE_CALLBACK, HostedError.createInvalidOptionsArgumentError());
    expect(isObjectSpy).toHaveBeenCalledWith(INVALID_OPTIONS);
  });

  it("should throw error for invalid amount", () => {
    const INVALID_AMOUNT = "dfweyggfsdgf" as any;
    options.amount = INVALID_AMOUNT;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidAmountError());
    expect(isNumberSpy).toHaveBeenCalledWith(INVALID_AMOUNT);
  });

  it("should throw error when amount is not provided and canEditAmount is also false", () => {
    options.amount = undefined;
    options.canEditAmount = false;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidAmountConfiguration());
    expect(isProvidedSpy).toHaveBeenCalledWith(undefined);
  });

  it("should throw error when amount contains more than 11 digits", () => {
    const INVALID_AMOUNT = 123456789012;
    options.amount = INVALID_AMOUNT;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidAmountError());
    expect(isMaxElevenDigitsSpy).toHaveBeenCalledWith(INVALID_AMOUNT);
  });

  for (let invalidCurrency of [312423144214124, "usd"]) {
    it(`should throw error for invalid currency - ${invalidCurrency}`, () => {
      options.currency = invalidCurrency as any;
      callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidCurrencyError());
      expect(isStringSpy).toHaveBeenCalledWith(invalidCurrency);
    });
  }

  it("should throw error for invalid environment", () => {
    const INVALID_ENVIRONMENT = "mapr";
    const EXPECTED_ERROR = HostedError.createEnvironmentDoesntMatchError(INVALID_ENVIRONMENT);
    options.environment = INVALID_ENVIRONMENT;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, EXPECTED_ERROR);
    expect(environmentValidateSpy).toHaveBeenCalledWith(INVALID_ENVIRONMENT);
  });

  it("should throw error for invalid locale", () => {
    const INVALID_LOCALE = "123435423421321458";
    options.locale = INVALID_LOCALE;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidLocaleError());
    expect(isProvidedSpy).toHaveBeenCalledWith(INVALID_LOCALE);
  });

  for (let invalidConsumer of [12345, "", "longconsumeridstringlongconsumeridstringlongconsumeridstring"]) {
    it(`should throw error for invalid paysafecard consumer id - ${invalidConsumer}`, () => {
      options.paymentMethodDetails = {paysafecard: {consumerId: invalidConsumer as any}};
      callValidateSetup(API_KEY, options, CLOSE_CALLBACK,
        HostedError.createInvalidPaysafecardConsumerIdParameterError());
      expect(isProvidedSpy).toHaveBeenCalledWith(invalidConsumer);
    });
  }

  it("should throw error for invalid billingAddress", () => {
    const INVALID_BILLING_ADDRESS = "35t78hght465tb" as any;
    options.billingAddress = INVALID_BILLING_ADDRESS;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidBillingAddress());
    expect(isProvidedSpy).toHaveBeenCalledWith(INVALID_BILLING_ADDRESS);
    expect(isObjectSpy).toHaveBeenCalledWith(INVALID_BILLING_ADDRESS);
  });

  for (let invalidCity of [5235623542367467243, "sssssssssssssssssssssssssssssssssssssssss"]) {
    it(`should throw error for invalid city - ${invalidCity}`, () => {
      options.billingAddress.city = invalidCity as any;
      callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidBillingAddressCityError());
      expect(isStringSpy).toHaveBeenCalledWith(invalidCity);
    });
  }

  for (let invalidCountry of [56232314823157, "united states"]) {
    it(`should throw error for invalid country - ${invalidCountry}`, () => {
      options.billingAddress.country = invalidCountry as any;
      callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidBillingAddressCountryError());
      expect(isStringSpy).toHaveBeenCalledWith(invalidCountry);
    });
  }

  for (let invalidZip of [23271462323623, "", "10123112345"]) {
    it(`should throw error for invalid zip - ${invalidZip}`, () => {
      options.billingAddress.zip = invalidZip as any;
      callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidBillingAddressZipError());
      expect(isStringSpy).toHaveBeenCalledWith(invalidZip);
    });
  }

  for (let invalidStreet of [73256230742389147, "sssssssssssssssssssssssssssssssssssssssssssssssssss"]) {
    it(`should throw error for invalid street - ${invalidStreet}`, () => {
      options.billingAddress.street = invalidStreet as any;
      callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidBillingAddressStreetError());
      expect(isStringSpy).toHaveBeenCalledWith(invalidStreet);
    });
  }

  for (let invalidState of [23764237562342184, "sssssssssssssssssssssssssssssssssssssssss"]) {
    it(`should throw error for invalid state - ${invalidState}`, () => {
      options.billingAddress.state = invalidState as any;
      callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidBillingAddressStateError());
      expect(isStringSpy).toHaveBeenCalledWith(invalidState);
    });
  }

  it(`should throw error for invalid billing address nickName`, () => {
    const invalidNickName = 123 as any;
    options.billingAddress.nickName = invalidNickName;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidBillingAddressNickNameError());
    expect(isProvidedSpy).toHaveBeenCalledWith(invalidNickName);
    expect(isStringInvalidSpy).toHaveBeenCalledWith(invalidNickName, 50);
  });

  it("should throw error when nickname is longer than 50 characters", () => {
    const nickName = generateStringOfLength(51);
    options.billingAddress.nickName = nickName;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidBillingAddressNickNameError());
    expect(isProvidedSpy).toHaveBeenCalledWith(nickName);
    expect(isStringInvalidSpy).toHaveBeenCalledWith(nickName, 50);
  });

  it("shouldn't throw error when nickname is of length 50 characters", () => {
    const nickName = generateStringOfLength(50);
    options.billingAddress.nickName = nickName;
    validateSetup(API_KEY, options, CLOSE_CALLBACK);
    expect(isProvidedSpy).toHaveBeenCalledWith(nickName);
    expect(isStringInvalidSpy).toHaveBeenCalledWith(nickName, 50);
  });

  it("shouldn't throw error when nickname is not provided", () => {
    let address = options.billingAddress;
    delete address.nickName;
    options.billingAddress = address;
    validateSetup(API_KEY, options, CLOSE_CALLBACK);
    expect(isProvidedSpy).toHaveBeenCalledWith(undefined);
  });

  it("should throw error if checkout setup is invoked second time while loading", () => {
    let iframe = document.createElement("iframe");
    iframe.id = "preloaded-atlas-checkout";
    (iframe as any).isLoading = true;
    document.body.appendChild(iframe);
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createCheckoutAlreadyOpenedError());
  });

  it("should throw error for invalid customer value", () => {
    const invalidCustomer = "customer" as any;
    options.customer = invalidCustomer;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidCustomerOptionsError());
    expect(isProvidedSpy).toHaveBeenCalledWith(invalidCustomer);
    expect(isObjectSpy).toHaveBeenCalledWith(invalidCustomer);
  });

  it("should throw error for invalid customer firstName", () => {
    const invalidFirstName = 123 as any;
    options.customer.firstName = invalidFirstName;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidCustomerFirstNameError());
    expect(isStringSpy).toHaveBeenCalledWith(invalidFirstName);
  });

  it("should throw error when customer firstName is empty", () => {
    options.customer.firstName = "";
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidCustomerFirstNameError());
    expect(isStringSpy).toHaveBeenCalledWith("");
  });

  it("shouldn't throw error when customer firstName is of 40 characters", () => {
    const firstName = generateStringOfLength(40);
    options.customer.firstName = firstName;
    validateSetup(API_KEY, options, CLOSE_CALLBACK);
    expect(isStringSpy).toHaveBeenCalledWith(firstName);
  });

  it("should throw error when customer firstName exceeds 40 characters", () => {
    const firstName = generateStringOfLength(41);
    options.customer.firstName = firstName;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidCustomerFirstNameError());
    expect(isStringSpy).toHaveBeenCalledWith(firstName);
  });

  it("should throw error for invalid customer lastName", () => {
    const invalidLastName = 123 as any;
    options.customer.lastName = invalidLastName;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidCustomerLastNameError());
    expect(isStringSpy.calls.mostRecent().args).toEqual([invalidLastName]);
  });

  it("should throw error when customer lastName is empty", () => {
    options.customer.lastName = "";
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidCustomerLastNameError());
    expect(isStringSpy).toHaveBeenCalledWith("");
  });

  it("shouldn't throw error when customer lastName is of 40 characters", () => {
    const lastName = generateStringOfLength(40);
    options.customer.lastName = lastName;
    validateSetup(API_KEY, options, CLOSE_CALLBACK);
    expect(isStringSpy).toHaveBeenCalledWith(lastName);
  });

  it("should throw error when customer lastName exceeds 40 characters", () => {
    const lastName = generateStringOfLength(41);
    options.customer.lastName = lastName;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidCustomerLastNameError());
    expect(isStringSpy).toHaveBeenCalledWith(lastName);
  });

  it("should throw error for invalid customer email", () => {
    const invalidEmail = 123 as any;
    options.customer.email = invalidEmail;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidCustomerEmailError());
    expect(isEmailSpy).toHaveBeenCalledWith(invalidEmail);
  });

  it("should throw error for invalid customer email pattern", () => {
    const invalidEmail = "email";
    options.customer.email = invalidEmail;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidCustomerEmailError());
    expect(isEmailSpy).toHaveBeenCalledWith(invalidEmail);
  });

  it("should throw error when customer email exceeds 255 characters", () => {
    const emailSuffix = "@atlas.com";
    const email = generateStringOfLength(244);
    options.customer.email = email + emailSuffix;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidCustomerEmailError());
    expect(isStringSpy).toHaveBeenCalledWith(email + emailSuffix);
  });

  it("should throw error for invalid day value of customer dateOfBirth", () => {
    let invalidDay = 123 as any;
    options.customer.dateOfBirth.day = invalidDay;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidCustomerDateOfBirthDayError());
    expect(isNumberSpy).toHaveBeenCalledWith(invalidDay);
  });

  it("should throw error for invalid month value of customer dateOfBirth", () => {
    let invalidMonth = 123 as any;
    options.customer.dateOfBirth.month = invalidMonth;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidCustomerDateOfBirthMonthError());
    expect(isNumberSpy).toHaveBeenCalledWith(invalidMonth);
  });

  it("should throw error for invalid year value of customer dateOfBirth", () => {
    let invalidYear = 123 as any;
    options.customer.dateOfBirth.year = invalidYear;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidCustomerDateOfBirthYearError());
    expect(isNumberSpy).toHaveBeenCalledWith(invalidYear);
  });

  it("should ignore optional singleUseCustomerToken parameter", () => {
    options.singleUseCustomerToken = undefined;
    validateSetup(API_KEY, options, CLOSE_CALLBACK);
    expect(isOptionalStringSpy).toHaveBeenCalledWith(undefined);
  });

  it("should throw error for invalid singleUseCustomerToken value", () => {
    let invalidCustomerId = 123 as any;
    options.singleUseCustomerToken = invalidCustomerId;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidCustomerIdError());
    expect(isOptionalStringSpy).toHaveBeenCalledWith(invalidCustomerId);
  });

  it("should ignore optional skin parameter", () => {
    options.skin = undefined;
    validateSetup(API_KEY, options, CLOSE_CALLBACK);
    expect(isOptionalStringSpy).toHaveBeenCalledWith(undefined);
  });

  it("should throw error for invalid skin value", () => {
    let invalidSkin = 123 as any;
    options.skin = invalidSkin;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidSkinError());
    expect(isOptionalStringSpy).toHaveBeenCalledWith(invalidSkin);
  });

  it("should ignore optional canEditAmount parameter", () => {
    options.canEditAmount = undefined;
    validateSetup(API_KEY, options, CLOSE_CALLBACK);
    expect(isOptionalBooleanSpy).toHaveBeenCalledWith(undefined);
  });

  it("should throw error for invalid canEditAmount value", () => {
    let invalidCanEditAmount = 123 as any;
    options.canEditAmount = invalidCanEditAmount;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidCanEditAmountError());
    expect(isOptionalBooleanSpy).toHaveBeenCalledWith(invalidCanEditAmount);
  });

  it("should throw error when no consumer Id is provided in paysafecard", () => {
    options.paymentMethodDetails.paysafecard = {} as any;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK,
      HostedError.createInvalidPaysafecardConsumerIdParameterError());
  });

  it("should throw error when invalid paysafecard consumer Id is provided", () => {
    options.paymentMethodDetails.paysafecard.consumerId = "";
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK,
      HostedError.createInvalidPaysafecardConsumerIdParameterError());
  });

  it("should throw error when no consumer Id is provided in paysafecash", () => {
    options.paymentMethodDetails.paysafecash = {} as any;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK,
      HostedError.createInvalidPaysafecashConsumerIdParameterError());
  });

  it("should throw error when invalid paysafecash consumer Id is provided", () => {
    options.paymentMethodDetails.paysafecash.consumerId = "";
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK,
      HostedError.createInvalidPaysafecashConsumerIdParameterError());
  });

  it("should throw error when invalid dynamic Descriptor is provided", () => {
    options.merchantDescriptor.dynamicDescriptor = 123 as any;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK,
      HostedError.createInvalidDynamicDescriptorInMerchantDescriptorError());
  });

  it("should throw error when invalid phone in Merchant Descriptor is provided", () => {
    options.merchantDescriptor.phone = 123 as any;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK,
      HostedError.createInvalidPhoneInMerchantDescriptorError());
  });

  it("should throw error when invalid liveMode value is provided", () => {
    options.liveMode = 123 as any;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK,
      HostedError.createInvalidLiveModeError());
  });

  it("should throw error when invalid simulator value is provided", () => {
    options.simulator = 123 as any;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK,
      HostedError.createInvalidSimulatorError());
  });

  it("should throw not error when payout and payoutConfig are not provided", () => {
    validateSetup(API_KEY, options, CLOSE_CALLBACK);
    expect(isProvidedSpy).toHaveBeenCalledWith(undefined);
  });

  for (let val of [undefined, false]) {
    it("should throw not error when payout is not provided or false and payoutConfig is provided", () => {
      options.payout = val;
      options.payoutConfig = {} as any;
      validateSetup(API_KEY, options, CLOSE_CALLBACK);
      expect(isProvidedSpy).toHaveBeenCalledWith(val);
    });
  }

  for (let val of ["abcde", {}, 1234]) {
    it ("should throw an error when payout is not a boolean", () => {
      options.payout = val as any;
      callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidPayoutType());
      expect(isProvidedSpy).toHaveBeenCalledWith(val);
      expect(isBooleanSpy).toHaveBeenCalledWith(val);
    });
  }

  it("should throw an error when payoutConfig is not provided and payout is true", () => {
    options.payout = true;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createRequiredPayoutConfigParameter());
    expect(isProvidedSpy).toHaveBeenCalledWith(undefined);
  });

  for (let val of ["abcd", 123, true]) {
    it("should throw an error when payoutConfig is not an object", () => {
      options.payout = true;
      options.payoutConfig = val as any;
      callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidPayoutConfigType());
      expect(isObjectSpy).toHaveBeenCalledWith(val);
    });
  }

  for (let val of ["abcd", true, {}, undefined, null]) {
    it("should throw an error when payoutConfig.maximumAmount is not a number", () => {
      options.payout = true;
      options.payoutConfig = {
        maximumAmount: val as any
      };
      callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidMaximumAmountParameter(`1USD`));
      expect(isNumberSpy).toHaveBeenCalledWith(val);
    });
  }

  it("shouldn't throw an error when no amount is provided along with payoutConfig", () => {
    options.payout = true;
    options.payoutConfig = {
      maximumAmount: 123
    };
    options.amount = undefined;
    options.canEditAmount = true;
    validateSetup(API_KEY, options, CLOSE_CALLBACK);
  });

  it("shouldn't throw an error when amount is equal to payoutConfig maximumAmount", () => {
    options.payout = true;
    options.payoutConfig = {
      maximumAmount: 123
    };
    options.amount = 123;
    options.canEditAmount = false;
    validateSetup(API_KEY, options, CLOSE_CALLBACK);
  });

  it("should throw an error when amount is greather than payoutConfig maximumAmount", () => {
    options.payout = true;
    options.payoutConfig = {
      maximumAmount: 123
    };
    options.amount = 200;
    options.canEditAmount = true;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidPayoutConfigAmountParameters());
  });

  it("should not throw an error when correct payoutConfig parameters are passed", () => {
    options.payout = true;
    options.payoutConfig = {
      maximumAmount: 501
    };
    validateSetup(API_KEY, options, CLOSE_CALLBACK);
  });

  it("should not throw an error when instantach is not provided for payment checkout", () => {
    delete options.paymentMethodDetails["instantach"];
    validateSetup(API_KEY, options, CLOSE_CALLBACK);
  });

  it("should not validate instantach if it's provided for payment checkout", () => {
    options.paymentMethodDetails.instantach.consumerId = "";
    validateSetup(API_KEY, options, CLOSE_CALLBACK);
  });

  it("should not fail if instantach object is not provided for payout checkout", () => {
    options.payout = true;
    options.payoutConfig = {
      maximumAmount: 501
    };
    options.paymentMethodDetails.instantach = undefined;
    validateSetup(API_KEY, options, CLOSE_CALLBACK);
  });

  it("should validate instantach emailSubject value if it's not provided for payout checkout", () => {
    options.payout = true;
    options.payoutConfig = {
      maximumAmount: 501
    };
    options.paymentMethodDetails.instantach.emailSubject = undefined;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidInstantAchEmailSubjectError());
  });

  it("should validate instantach emailMessage value if it's not provided for payout checkout", () => {
    options.payout = true;
    options.payoutConfig = {
      maximumAmount: 501
    };
    options.paymentMethodDetails.instantach.emailMessage = undefined;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidInstantAchEmailMessageError());
  });

  it("should validate instantach consumerId value if it's not provided for payout checkout", () => {
    options.payout = true;
    options.payoutConfig = {
      maximumAmount: 501
    };
    options.paymentMethodDetails.instantach.consumerId = undefined;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidInstantACHConsumerIdParameterError());
  });

  it("should validate instantach consumerId length if it's provided for payout checkout", () => {
    options.payout = true;
    options.payoutConfig = {
      maximumAmount: 501
    };
    options.paymentMethodDetails.instantach.consumerId = generateStringOfLength(51);
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidInstantACHConsumerIdParameterError());
  });

  it("should validate instantach paymentId value if it's not provided for payout checkout", () => {
    options.payout = true;
    options.payoutConfig = {
      maximumAmount: 501
    };
    options.paymentMethodDetails.instantach.paymentId = undefined;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidInstantACHPaymentIdParameterError());
  });

  it("should not throw an error when neteller is not provided for checkout", () => {
    delete options.paymentMethodDetails["neteller"];
    validateSetup(API_KEY, options, CLOSE_CALLBACK);
  });

  it("should validate neteller if it's provided for checkout", () => {
    options.payout = true;
    options.paymentMethodDetails.neteller.consumerId = undefined;
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidNetellerConsumerIdParameterError());
  });

  it("should validate neteller consumerId length if it's provided for checkout", () => {
    options.payout = true;
    options.paymentMethodDetails.neteller.consumerId = generateStringOfLength(151);
    callValidateSetup(API_KEY, options, CLOSE_CALLBACK, HostedError.createInvalidNetellerConsumerIdParameterError());
  });

  it("should not throw an error if correct neteller object is provided for checkout", () => {
    options.paymentMethodDetails.neteller.consumerId = "abc@xyz.com";
    validateSetup(API_KEY, options, CLOSE_CALLBACK);
  });

  function callValidateSetup(apiKey: string,
                             setupOptions: SetupOptions,
                             closeCallback: CloseCallback,
                             expectedError: HostedErrorEntity): void {
    try {
      validateSetup(apiKey, setupOptions, closeCallback);
      fail("Should have thrown error.");
    } catch (actualError) {
      matchErrorResponse(actualError, expectedError);
    }
  }

  function matchErrorResponse(actual: any, expected: any): void {
    expect(actual.code).toEqual(expected.code);
    expect(actual.detailedMessage).toEqual(expected.detailedMessage);
    expect(actual.displayMessage).toEqual(expected.displayMessage);
  }
});

import { SetupOptions } from "../sdk/public-api";

declare var atlas: any;

describe("Setup", () => {

  const INVALID_NUMBER_OF_ARGUMENTS = "Invalid number of arguments.";
  const INVALID_API_KEY = "Invalid apiKey parameter.";
  const INVALID_CALLBACK = "Callback should be function.";
  const INVALID_CLOSE_CALLBACK = "Close callback should be function.";

  const INVALID_CURRENCY = "Invalid currency parameter.";
  const INVALID_COMPANY_NAME = "Invalid companyName parameter.";

  const INVALID_COUNTRY = "BillingAddress country should be valid country code.";
  const INVALID_ZIP = "BillingAddress zip should be valid zip code.";

  const INVALID_HOLDER_NAME = "HolderName should be valid.";
  const INVALID_ENVIRONMENT_TYPE = "Environment options is not a string neither an object.";
  const INVALID_ENVIRONMENT_VALUE
      = `Environment doesn't match any of the predefined values (possible: TEST, LIVE; actual: MAPR).`;
  const INVALID_IMAGE_URL = "Invalid imageUrl parameter.";
  const INVALID_ACCOUNTS = "Accounts should be object.";
  const INVALID_CARD_ACCOUNT_ID = "Invalid account ID for CC.";
  const INVALID_LOCALE = "Invalid locale parameter.";
  const INVALID_BILLING_ADDRESS = "BillingAddress should be object.";
  const INVALID_BUTTON_COLOR = "Invalid buttonColor parameter.";

  const INVALID_CITY = "BillingAddress city should be valid city.";
  const INVALID_STREET = "BillingAddress street should be valid street.";
  const INVALID_STREET2 = "BillingAddress street2 should be valid street.";
  const INVALID_STATE = "BillingAddress state should be valid state.";
  const INVALID_NICK_NAME = "BillingAddress nickName should be valid nickName.";

  const INVALID_PAYSAFECARD_CONSUMER_ID = "Invalid Paysafecard consumer id parameter.";

  const INVALID_SKIN = "Invalid skin value.";
  const INVALID_CUSTOMER_ID = "Customer Id should be a valid string.";
  const INVALID_CAN_EDIT_AMOUNT = "Invalid canEditAmount value.";
  const INVALID_CUSTOMER = "Customer options is not an object.";
  const INVALID_CUSTOMER_DATE_OF_BIRTH = "Customer dateOfBirth is not an object.";
  const INVALID_CUSTOMER_FIRST_NAME = "Customer firstName should be valid.";
  const INVALID_CUSTOMER_LAST_NAME = "Customer lastName should be valid.";
  const INVALID_CUSTOMER_EMAIL = "Customer email should be valid.";
  const INVALID_DAY_VALUE_OF_DATE_OF_BIRTH = "Customer dateOfBirth.day should be valid.";
  const INVALID_MONTH_VALUE_OF_DATE_OF_BIRTH = "Customer dateOfBirth.month should be valid.";
  const INVALID_YEAR_VALUE_OF_DATE_OF_BIRTH = "Customer dateOfBirth.year should be valid.";

  const API_KEY = "aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNz" +
      "Q4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh";
  const MINIMUM_OPTIONS = {
    amount: 500,
    currency: "USD",
    companyName: "Heavy Metal Ltd."
  };
  const ALL_REQUIRED_OPTIONS = {
    amount: 500,
    currency: "USD",
    companyName: "Heavy Metal Ltd.",
    billingAddress: {
      country: "BG",
      zip: "1000"
    }
  };
  const UUID_LENGTH = 36;

  let options: any;

  beforeEach(() => {
    options = {
      amount: 500,
      currency: "USD",
      companyName: "Heavy Metal Ltd.",
      holderName: "George Michael",
      environment: "LIVE",
      imageUrl: "https://example.com/favicon.ico",
      accounts: {
        CC: 1020
      },
      locale: "en_US",
      billingAddress: {
        nickName: "Jhon",
        city: "Varna",
        country: "BG",
        zip: "1000",
        street: "Vesko Marinov N1",
        street2: "Vesko Marinov N2",
        state: "Varna"
      },
      customer: {
        firstName: "Jhon",
        lastName: "Wick",
        email: "email@email.com",
        dateOfBirth: {
          day: 10,
          month: 11,
          year: 1980
        }
      },
      merchantRefNum: "11345561122334222",
      customerId: "11345561122334222",
      skin: "default",
      canEditAmount: false,
      preferredPaymentMethod: "cards"
    } as SetupOptions;
  });

  afterEach(() => {
    clearHtml();
  });

  it("should be available in global namespace", () => {
    expect(atlas.checkout.setup).toBeDefined();
  });

  it("should pass with minimum valid options", () => {
    let timeoutPassed = false;
    setTimeout(() => { timeoutPassed = true; }, 5000);
    atlas.checkout.setup(API_KEY, MINIMUM_OPTIONS, (instance: any, error: any) => {
      if (!timeoutPassed || error.detailedMessage !== "Failed to initialize Atlas Checkout iframe.") {
        fail("Result callback is invoked");
      }
    });
  });

  it("should pass with all required valid options", () => {
    let timeoutPassed = false;
    setTimeout(() => { timeoutPassed = true; }, 5000);
    atlas.checkout.setup(API_KEY, ALL_REQUIRED_OPTIONS, (instance: any, error: any) => {
      if (!timeoutPassed || error.detailedMessage !== "Failed to initialize Atlas Checkout iframe.") {
        fail("Result callback is invoked");
      }
    });
  });

  it("should pass with all possible valid options", () => {
    let timeoutPassed = false;
    setTimeout(() => { timeoutPassed = true; }, 5000);
    atlas.checkout.setup(API_KEY, options, (instance: any, error: any) => {
      if (!timeoutPassed || error.detailedMessage !== "Failed to initialize Atlas Checkout iframe.") {
        fail("Result callback is invoked");
      }
    }, () => {
      fail("Close callback is invoked");
    });
  });

  it("should pass for TEST environment", () => {
    options.environment = "TEST";

    let timeoutPassed = false;
    setTimeout(() => { timeoutPassed = true; }, 5000);

    atlas.checkout.setup(API_KEY, options, (instance: any, error: any) => {
      if (!timeoutPassed || error.detailedMessage !== "Failed to initialize Atlas Checkout iframe.") {
        fail("Result callback is invoked");
      }
    });
  });

  it("should pass for custom environment", () => {
    options.environment = {
      url: "http://localhost:9876",
      assetsUrl: "http://localhost:9876"
    };
    let timeoutPassed = false;
    setTimeout(() => { timeoutPassed = true; }, 5000);

    atlas.checkout.setup(API_KEY, options, (instance: any, error: any) => {
      if (!timeoutPassed || error.detailedMessage !== "Failed to initialize Atlas Checkout iframe.") {
        fail("Result callback is invoked");
      }
    });
  });

  it("should pass and ignore preferredPaymentMethod characters case", () => {
    options.preferredPaymentMethod = "CaRdS";
    let timeoutPassed = false;
    setTimeout(() => { timeoutPassed = true; }, 5000);
    atlas.checkout.setup(API_KEY, options, (instance: any, error: any) => {
      if (!timeoutPassed || error.detailedMessage !== "Failed to initialize Atlas Checkout iframe.") {
        fail("Result callback is invoked");
      }
    }, () => {
      fail("Close callback is invoked");
    });
  });

  it("should fail for invalid number of arguments", () => {
    try {
      atlas.checkout.setup(0);
      fail("Should have thrown error.");
    } catch (error) {
      matchError(error, INVALID_NUMBER_OF_ARGUMENTS);
    }
  });

  it("should fail for invalid API key - undefined", (done: DoneFn) => {
    atlas.checkout.setup(undefined, options, (instance: any, errorResponse: any, tokenizationResult: any) => {
      matchError(errorResponse, INVALID_API_KEY);
      done();
    });
  });

  it("should fail for invalid result callback parameter - number", () => {
    try {
      atlas.checkout.setup(API_KEY, options, 0);
      fail("Should have thrown error.");
    } catch (error) {
      matchError(error, INVALID_CALLBACK);
    }
  });

  it("should fail for invalid close callback parameter - number", (done: DoneFn) => {
    atlas.checkout.setup(API_KEY, options, (instance: any, errorResponse: any, tokenizationResult: any) => {
      matchError(errorResponse, INVALID_CLOSE_CALLBACK);
      done();
    }, 0);
  });

  for (let currency of [undefined, "eur"]) {
    it(`should fail for invalid currency - ${currency}`, (done: DoneFn) => {
      options.currency = currency;
      testSetupValidationViolation(options, INVALID_CURRENCY, done);
    });
  }

  it("should fail for invalid company name - undefined", (done: DoneFn) => {
    options.companyName = undefined;
    testSetupValidationViolation(options, INVALID_COMPANY_NAME, done);
  });

  for (let country of [undefined, "ca"]) {
    it(`should fail for invalid address country - ${country}`, (done: DoneFn) => {
      options.billingAddress.country = country;
      testSetupValidationViolation(options, INVALID_COUNTRY, done);
    });
  }

  for (let zip of [undefined, "00000111112"]) {
    it(`should fail for invalid address zip - ${zip}`, (done: DoneFn) => {
      options.billingAddress.zip = zip;
      testSetupValidationViolation(options, INVALID_ZIP, done);
    });
  }

  it("should fail for invalid holder name - function", (done: DoneFn) => {
    options.holderName = () => {};
    testSetupValidationViolation(options, INVALID_HOLDER_NAME, done);
  });

  it("should fail for invalid environment - function", (done: DoneFn) => {
    options.environment = () => {};
    testSetupValidationViolation(options, INVALID_ENVIRONMENT_TYPE, done);
  });

  it(`should fail for unsupported environment`, (done: DoneFn) => {
    options.environment = "MAPR";
    testSetupValidationViolation(options, INVALID_ENVIRONMENT_VALUE, done);
  });

  it("should fail for invalid image url - function", (done: DoneFn) => {
    options.imageUrl = () => {};
    testSetupValidationViolation(options, INVALID_IMAGE_URL, done);
  });

  it("should fail for invalid accounts - function", (done: DoneFn) => {
    options.accounts = () => {};
    testSetupValidationViolation(options, INVALID_ACCOUNTS, done);
  });

  it("should fail for invalid card account Id - function", (done: DoneFn) => {
    options.accounts = { CC: () => {} };
    testSetupValidationViolation(options, INVALID_CARD_ACCOUNT_ID, done);
  });

  it("should fail for invalid locale - function", (done: DoneFn) => {
    options.locale = () => {};
    testSetupValidationViolation(options, INVALID_LOCALE, done);
  });

  it("should fail for invalid billing address - function", (done: DoneFn) => {
    options.billingAddress = () => {};
    testSetupValidationViolation(options, INVALID_BILLING_ADDRESS, done);
  });

  for (let invalidConsumer of ["", "invalidconsumeridinvalidconsumeridinvalidconsumerwe"]) {
    it(`should fail for invalid paysafecard consumer id - ${invalidConsumer}.`, function (done) {
      options.paymentMethodDetails = {paysafecard: {consumerId: invalidConsumer}};
      testSetupValidationViolation(options, INVALID_PAYSAFECARD_CONSUMER_ID, done);
    });
  }

  for (let invalidCity of [() => {}, "cityyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy"]) {
    it(`should fail for invalid address city - ${invalidCity}`, (done: DoneFn) => {
      options.billingAddress.city = invalidCity;
      testSetupValidationViolation(options, INVALID_CITY, done);
    });
  }

  for (let invalidStreet of [() => {}, "streetttttttttttttttttttttttttttttttttttttttttttttt"]) {
    it(`should fail for invalid address street - ${invalidStreet}`, (done: DoneFn) => {
      options.billingAddress.street = invalidStreet;
      testSetupValidationViolation(options, INVALID_STREET, done);
    });
  }

  for (let invalidStreet2 of [() => {}, "streetttttttttttttttttttttttttttttttttttttttttttttt"]) {
    it(`should fail for invalid address street2 - ${invalidStreet2}`, (done: DoneFn) => {
      options.billingAddress.street2 = invalidStreet2;
      testSetupValidationViolation(options, INVALID_STREET2, done);
    });
  }

  for (let invalidState of [() => {}, "stateeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee"]) {
    it(`should fail for invalid address state - ${invalidState}`, (done: DoneFn) => {
      options.billingAddress.state = invalidState;
      testSetupValidationViolation(options, INVALID_STATE, done);
    });
  }

  for (let invalidNickName of [() => {}, 123]) {
    it(`should fail for invalid addresss nickName - ${invalidNickName}`, (done: DoneFn) => {
      options.billingAddress.nickName = invalidNickName;
      testSetupValidationViolation(options, INVALID_NICK_NAME, done);
    });
  }

  it("should fail for invalid button color - function", (done: DoneFn) => {
    options.buttonColor = () => {};
    testSetupValidationViolation(options, INVALID_BUTTON_COLOR, done);
  });

  it("should fail for invalid preferredPaymentMethod - function", (done: DoneFn) => {
    options.preferredPaymentMethod = () => {};
    testSetupValidationViolation(options, "Invalid payment method: function () { }.", done);
  });

  it("should fail for invalid preferredPaymentMethod - value", function (done) {
    options.preferredPaymentMethod = "DSK";
    testSetupValidationViolation(options, "Invalid payment method: DSK.", done);
  });

  for (let invalidCustomerId of [() => {}, 123]) {
    it(`should fail for invalid customerId - ${invalidCustomerId}`, (done: DoneFn) => {
      options.customerId = invalidCustomerId;
      testSetupValidationViolation(options, INVALID_CUSTOMER_ID, done);
    });
  }

  for (let invalidSkin of [() => {}, 123]) {
    it(`should fail for invalid skin - ${invalidSkin}`, (done: DoneFn) => {
      options.skin = invalidSkin;
      testSetupValidationViolation(options, INVALID_SKIN, done);
    });
  }

  for (let invalidCanEditAmount of [() => {}, 123]) {
    it(`should fail for invalid skin - ${invalidCanEditAmount}`, (done: DoneFn) => {
      options.canEditAmount = invalidCanEditAmount;
      testSetupValidationViolation(options, INVALID_CAN_EDIT_AMOUNT, done);
    });
  }

  for (let invalidCustomer of [() => {}, 123]) {
    it(`should fail for invalid customer - ${invalidCustomer}`, (done: DoneFn) => {
      options.customer = invalidCustomer;
      testSetupValidationViolation(options, INVALID_CUSTOMER, done);
    });
  }

  for (let invalidFirstName of [() => {}, 123]) {
    it(`should fail for invalid customer firstName - ${invalidFirstName}`, (done: DoneFn) => {
      options.customer.firstName = invalidFirstName;
      testSetupValidationViolation(options, INVALID_CUSTOMER_FIRST_NAME, done);
    });
  }

  for (let invalidLastName of [() => {}, 123]) {
    it(`should fail for invalid customer lastName - ${invalidLastName}`, (done: DoneFn) => {
      options.customer.lastName = invalidLastName;
      testSetupValidationViolation(options, INVALID_CUSTOMER_LAST_NAME, done);
    });
  }

  for (let invalidEmail of [() => {}, 123]) {
    it(`should fail for invalid customer email - ${invalidEmail}`, (done: DoneFn) => {
      options.customer.email = invalidEmail;
      testSetupValidationViolation(options, INVALID_CUSTOMER_EMAIL, done);
    });
  }

  for (let invalidDateOfBirth of [() => {}, 123]) {
    it(`should fail for invalid customer dateOfBirth - ${invalidDateOfBirth}`, (done: DoneFn) => {
      options.customer.dateOfBirth = invalidDateOfBirth;
      testSetupValidationViolation(options, INVALID_CUSTOMER_DATE_OF_BIRTH, done);
    });
  }

  for (let invalidDay of [() => {}, 123]) {
    it(`should fail for invalid day of dateOfBirth - ${invalidDay}`, (done: DoneFn) => {
      options.customer.dateOfBirth.day = invalidDay;
      testSetupValidationViolation(options, INVALID_DAY_VALUE_OF_DATE_OF_BIRTH, done);
    });
  }

  for (let invalidMonth of [() => {}, 123]) {
    it(`should fail for invalid month of dateOfBirth - ${invalidMonth}`, (done: DoneFn) => {
      options.customer.dateOfBirth.month = invalidMonth;
      testSetupValidationViolation(options, INVALID_MONTH_VALUE_OF_DATE_OF_BIRTH, done);
    });
  }

  for (let invalidYear of [() => {}, 123]) {
    it(`should fail for invalid year of dateOfBirth - ${invalidYear}`, (done: DoneFn) => {
      options.customer.dateOfBirth.year = invalidYear;
      testSetupValidationViolation(options, INVALID_YEAR_VALUE_OF_DATE_OF_BIRTH, done);
    });
  }

  it("should result with error when setup is invoked second time while checkout is loading", (done: DoneFn) => {
    atlas.checkout.setup(API_KEY, OPTIONS, () => {});
    atlas.checkout.setup(API_KEY, OPTIONS, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(errorResponse.code).toBe("9062");
      expect(errorResponse.detailedMessage).toBe("atlas Checkout already opened.");
      expect(errorResponse.message).toBe("There was an error (9062), please contact our support.");
      expect(errorResponse.correlationId.length).toEqual(UUID_LENGTH);
      done();
    });
  });

  for (let displayPaymentMethods of [123, "interac", () => {},
                                    {}, [], ["cards", "directdebit", "paypal", "interac", "paysafecard"]]) {
    it(`should fail for invalid displayPaymentMethods - ${displayPaymentMethods}`, (done: DoneFn) => {
      options.displayPaymentMethods = displayPaymentMethods;
      testSetupValidationViolation(options, "Invalid displayPaymentMethods parameter.", done);
    });
  }

  function testSetupValidationViolation(setupOptions: any, expectedError: any, done: DoneFn): void {
    atlas.checkout.setup(API_KEY, setupOptions, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(instance).toBeNull();
      expect(tokenizationResult).toBeNull();
      matchError(errorResponse, expectedError);
      done();
    });
  }

  function matchError(error: any, expectedMessage: string): void {
    expect(error).toBeDefined();
    expect(error.detailedMessage).toEqual(expectedMessage);
    expect(error.correlationId.length).toEqual(UUID_LENGTH);
  }

  function clearHtml(): void {
    /iPad|iPhone|iPod/.test(navigator.userAgent) ? document.documentElement.innerHTML = ""
      : document.body.innerHTML = "";
  }
});

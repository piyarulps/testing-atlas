export {};
declare let paysafe: any;

describe('[API TEST] Setup.', () => {
  const INVALID_AMOUNT = 'Invalid amount parameter.';
  const API_KEY
    = 'aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNz'
    + 'Q4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh';

  const UUID_LENGTH = 36;
  const noop: Function = (): void => { /** Empty Function */ };

  let options: any;
  let threeDS: any;

  beforeEach(() => {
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
      preferredPaymentMethod: 'cards',
      maskCvv: true,
    };

    threeDS = {
      authenticationPurpose: 'PAYMENT_TRANSACTION',
      maxAuthorizationsForInstalmentPayment: 2,
      billingCycle: {
        endDate: '2014-01-26',
        frequency: 1,
      },
      electronicDelivery: {
        email: 'example@example.com',
        isElectronicDelivery: true,
      },
      profile: {
        email: 'example@example.com',
        cellPhone: '+154657854697',
        phone: '+154657854697',
      },
      messageCategory: 'PAYMENT',
      requestorChallengePreference: 'NO_PREFERENCE',
      transactionIntent: 'GOODS_OR_SERVICE_PURCHASE',
      initialPurchaseTime: '2019-01-21T14:47:31Z',
      orderItemDetails: {
        preOrderItemAvailabilityDate: '2014-01-26',
        reorderItemsIndicator: 'FIRST_TIME_ORDER',
        shippingIndicator: 'SHIP_TO_BILLING_ADDRESS',
        preOrderPurchaseIndicator: 'MERCHANDISE_AVAILABLE',
      },
      purchasedGiftCardDetails: {
        amount: 1234,
        count: 2,
        currency: 'USD',
      },
      userAccountDetails: {
        addCardAttemptsForLastDay: 1,
        changedDate: '2014-01-26',
        changedRange: 'DURING_TRANSACTION',
        createdDate: '2014-01-26',
        createdRange: 'NO_ACCOUNT',
        passwordChangedDate: '2014-01-26',
        passwordChangedRange: 'NO_CHANGE',
        totalPurchasesSixMonthCount: 1,
        transactionCountForPreviousDay: 1,
        transactionCountForPreviousYear: 3,
        suspiciousAccountActivity: true,
        shippingDetailsUsage: {
          initialUsageDate: '2014-01-26',
          initialUsageRange: 'CURRENT_TRANSACTION',
          cardHolderNameMatch: true,
        },
        paymentAccountDetails: {
          createdDate: '2014-01-26',
          createdRange: 'NO_ACCOUNT',
        },
        userLogin: {
          data: 'Some up to 2048 bytes undefined data',
          authenticationMethod: 'NO_LOGIN',
          time: '2014-01-26T10:32:28Z',
        },
        travelDetails: {
          departureDate: '2014-01-26',
          passengerFirstName: 'John',
          passengerLastName: 'Smith',
          origin: 'BCN',
          destination: 'SOF',
          airlineCarrier: 'Wizz air',
          isAirTravel: true,
        },
        priorThreeDSAuthentication: {
          data: 'Some up to 2048 bytes undefined data',
          method: 'FRICTIONLESS_AUTHENTICATION',
          time: '2014-01-26T10:32:28Z',
          id: '123e4567-e89b-12d3-a456-426655440000',
        },
      },
    };
  });

  afterEach(() => {
    clearHtml();
  });

  it('should be available in global namespace', () => {
    expect(paysafe.checkout.setup).toBeDefined();
  });

  it('should pass with minimum valid options', () => {
    let timeoutPassed = false;
    setTimeout(() => {
      timeoutPassed = true;
    }, 5000);
    paysafe.checkout.setup(
      API_KEY,
      {
        amount: 500,
        currency: 'USD',
        companyName: 'Heavy Metal Ltd.',
      },
      (instance: any, error: any) => {
        if (!timeoutPassed || error.detailedMessage !== 'Failed to initialize Paysafe Checkout iframe.') {
          fail('Result callback is invoked');
        }
      },
    );
  });

  it('should pass with all required valid options', () => {
    let timeoutPassed = false;
    setTimeout(() => {
      timeoutPassed = true;
    }, 5000);
    paysafe.checkout.setup(
      API_KEY,
      {
        amount: 500,
        currency: 'USD',
        companyName: 'Heavy Metal Ltd.',
        billingAddress: {
          country: 'BG',
          zip: '1000',
        },
      },
      (instance: any, error: any) => {
        if (!timeoutPassed || error.detailedMessage !== 'Failed to initialize Paysafe Checkout iframe.') {
          fail('Result callback is invoked');
        }
      },
    );
  });

  it('should pass with all possible valid options', () => {
    let timeoutPassed = false;
    setTimeout(() => {
      timeoutPassed = true;
    }, 5000);
    paysafe.checkout.setup(
      API_KEY,
      options,
      (instance: any, error: any) => {
        if (!timeoutPassed || error.detailedMessage !== 'Failed to initialize Paysafe Checkout iframe.') {
          fail('Result callback is invoked');
        }
      },
      () => {
        fail('Close callback is invoked');
      },
    );
  });

  it('should pass for TEST environment', () => {
    options.environment = 'TEST';

    let timeoutPassed = false;
    setTimeout(() => {
      timeoutPassed = true;
    }, 5000);

    paysafe.checkout.setup(API_KEY, options, (instance: any, error: any) => {
      if (!timeoutPassed || error.detailedMessage !== 'Failed to initialize Paysafe Checkout iframe.') {
        fail('Result callback is invoked');
      }
    });
  });

  it('should pass for custom environment', () => {
    options.environment = {
      url: 'http://localhost:9876',
      assetsUrl: 'http://localhost:9876',
    };
    let timeoutPassed = false;
    setTimeout(() => {
      timeoutPassed = true;
    }, 5000);

    paysafe.checkout.setup(API_KEY, options, (instance: any, error: any) => {
      if (!timeoutPassed || error.detailedMessage !== 'Failed to initialize Paysafe Checkout iframe.') {
        fail('Result callback is invoked');
      }
    });
  });

  it('should pass and ignore preferredPaymentMethod characters case', () => {
    options.preferredPaymentMethod = 'CaRdS';
    let timeoutPassed = false;
    setTimeout(() => {
      timeoutPassed = true;
    }, 5000);
    paysafe.checkout.setup(
      API_KEY,
      options,
      (instance: any, error: any) => {
        if (!timeoutPassed || error.detailedMessage !== 'Failed to initialize Paysafe Checkout iframe.') {
          fail('Result callback is invoked');
        }
      },
      () => {
        fail('Close callback is invoked');
      },
    );
  });

  it('should pass for threeDS', () => {
    options.threeDS = {
      useThreeDSecureVersion2: true,
      authenticationPurpose: 'INSTALMENT_TRANSACTION',
      maxAuthorizationsForInstalmentPayment: 5,
      billingCycle: {
        endDate: '2019-12-31',
        frequency: 9999,
      },
    };
    let timeoutPassed = false;
    setTimeout(() => {
      timeoutPassed = true;
    }, 5000);

    paysafe.checkout.setup(API_KEY, options, (instance: any, error: any) => {
      if (!timeoutPassed || error.detailedMessage !== 'Failed to initialize Paysafe Checkout iframe.') {
        fail('Result callback is invoked');
      }
    });
  });

  it('should pass for empty threeDS object', () => {
    options.threeDS = {};
    let timeoutPassed = false;
    setTimeout(() => {
      timeoutPassed = true;
    }, 5000);

    paysafe.checkout.setup(API_KEY, options, (instance: any, error: any) => {
      if (!timeoutPassed || error.detailedMessage !== 'Failed to initialize Paysafe Checkout iframe.') {
        fail('Result callback is invoked');
      }
    });
  });

  it('should fail for invalid number of arguments', () => {
    try {
      paysafe.checkout.setup(0);
      fail('Should have thrown error.');
    } catch (error) {
      matchError(error, 'Invalid number of arguments.');
    }
  });

  it('should fail for invalid API key - undefined', (done: DoneFn) => {
    paysafe.checkout.setup(undefined, options, (instance: any, errorResponse: any) => {
      matchError(errorResponse, 'Invalid apiKey parameter.');
      done();
    });
  });

  it('should fail for invalid result callback parameter - number', () => {
    try {
      paysafe.checkout.setup(API_KEY, options, 0);
      fail('Should have thrown error.');
    } catch (error) {
      matchError(error, 'Callback should be function.');
    }
  });

  it('should fail for invalid close callback parameter - number', (done: DoneFn) => {
    paysafe.checkout.setup(
      API_KEY,
      options,
      (instance: any, errorResponse: any) => {
        matchError(errorResponse, 'Close callback should be function.');
        done();
      },
      0,
    );
  });

  it('should fail for invalid modify saved cards callback parameter - number', (done: DoneFn) => {
    paysafe.checkout.setup(
      API_KEY,
      options,
      (instance: any, errorResponse: any) => {
        matchError(errorResponse, 'Modify saved card callback should be function.');
        done();
      },
      noop,
      0,
    );
  });

  it('should fail for invalid amount - undefined', (done: DoneFn) => {
    options.amount = undefined;
    testSetupValidationViolation(options, INVALID_AMOUNT, done);
  });

  [undefined, 'eur'].forEach((currency) => {
    it(`should fail for invalid currency - ${currency}`, (done: DoneFn) => {
      options.currency = currency;
      testSetupValidationViolation(options, 'Invalid currency parameter.', done);
    });
  });

  it('should fail for invalid company name - undefined', (done: DoneFn) => {
    options.companyName = undefined;
    testSetupValidationViolation(options, 'Invalid companyName parameter.', done);
  });

  [undefined, 'ca'].forEach((country) => {
    it(`should fail for invalid address country - ${country}`, (done: DoneFn) => {
      options.billingAddress.country = country;
      testSetupValidationViolation(options, 'BillingAddress country should be valid country code.', done);
    });
  });

  [undefined, '00000111112'].forEach((zip) => {
    it(`should fail for invalid address zip - ${zip}`, (done: DoneFn) => {
      options.billingAddress.zip = zip;
      testSetupValidationViolation(options, 'BillingAddress zip should be valid zip code.', done);
    });
  });

  it('should fail for invalid holder name - function', (done: DoneFn) => {
    options.holderName = noop;
    testSetupValidationViolation(options, 'HolderName should be valid.', done);
  });

  it('should fail for invalid environment - function', (done: DoneFn) => {
    options.environment = noop;
    testSetupValidationViolation(options, 'Environment options is not a string neither an object.', done);
  });

  it('should fail for unsupported environment', (done: DoneFn) => {
    options.environment = 'MAPR';
    testSetupValidationViolation(
      options,
      "Environment doesn't match any of the predefined values (possible: TEST, LIVE; actual: MAPR).",
      done,
    );
  });

  it('should fail for invalid image url - function', (done: DoneFn) => {
    options.imageUrl = noop;
    testSetupValidationViolation(options, 'Invalid imageUrl parameter.', done);
  });

  it('should fail for invalid accounts - function', (done: DoneFn) => {
    options.accounts = noop;
    testSetupValidationViolation(options, 'Accounts should be object.', done);
  });

  it('should fail for invalid card account Id - function', (done: DoneFn) => {
    options.accounts = { CC: noop };
    testSetupValidationViolation(options, 'Invalid account ID for CC.', done);
  });

  it('should fail for invalid locale - function', (done: DoneFn) => {
    options.locale = noop;
    testSetupValidationViolation(options, 'Invalid locale parameter.', done);
  });

  ['', 'invalidconsumeridinvalidconsumeridinvalidconsumerwe'].forEach((invalidConsumer) => {
    it(`should fail for invalid paysafecard consumer id - ${invalidConsumer}.`, (done: DoneFn) => {
      options.paymentMethodDetails = { paysafecard: { consumerId: invalidConsumer } };
      testSetupValidationViolation(options, 'Invalid Paysafecard consumer id parameter.', done);
    });
  });

  ['', 'INVALID'].forEach((invalidShippingPreference) => {
    it(`should fail for invalid paypal shipping preference - ${invalidShippingPreference}.`, (done: DoneFn): void => {
      options.paymentMethodDetails = {
        paypal: { shippingPreference: invalidShippingPreference as string },
      };
      testSetupValidationViolation(options, 'Invalid PayPal shipping preference parameter.', done);
    });
  });

  it('should fail for invalid shipping address - function', (done: DoneFn) => {
    options.shippingAddress = noop;
    testSetupValidationViolation(options, 'ShippingAddress should be an object.', done);
  });

  [noop, 3, true].forEach((invalidRecipientName) => {
    it(`should fail for invalid Shipping Address recipient name - ${invalidRecipientName}`, (done: DoneFn) => {
      options.shippingAddress.recipientName = invalidRecipientName;
      testSetupValidationViolation(options, 'ShippingAddress recipientName should be a valid recipient name.', done);
    });
  });

  [noop, '', 'streetttttttttttttttttttttttttttttttttttttttttttttt'].forEach((invalidStreet) => {
    it(`should fail for invalid Shipping Address street - ${invalidStreet}`, (done: DoneFn) => {
      options.shippingAddress.street = invalidStreet;
      testSetupValidationViolation(options, 'ShippingAddress street should be a valid street.', done);
    });
  });

  [noop, 'streetttttttttttttttttttttttttttttttttttttttttttttt'].forEach((invalidStreet2) => {
    it(`should fail for invalid Shipping Address street2 - ${invalidStreet2}`, (done: DoneFn) => {
      options.shippingAddress.street2 = invalidStreet2;
      testSetupValidationViolation(options, 'ShippingAddress street2 should be a valid street.', done);
    });
  });

  [noop, 'cityyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy'].forEach((invalidCity) => {
    it(`should fail for invalid Shipping Address city - ${invalidCity}`, (done: DoneFn) => {
      options.shippingAddress.city = invalidCity;
      testSetupValidationViolation(options, 'ShippingAddress city should be a valid city.', done);
    });
  });

  [noop, 'stateeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee'].forEach((invalidState) => {
    it(`should fail for invalid Shipping Address state - ${invalidState}`, (done: DoneFn) => {
      options.shippingAddress.state = invalidState;
      testSetupValidationViolation(options, 'ShippingAddress state should be a valid state.', done);
    });
  });

  [undefined, '', 'XX'].forEach((country) => {
    it(`should fail for invalid Shipping Address country - ${country}`, (done: DoneFn) => {
      options.shippingAddress.country = country;
      testSetupValidationViolation(options, 'ShippingAddress country should be a valid country.', done);
    });
  });

  [undefined, '', '00000111112'].forEach((zip) => {
    it(`should fail for invalid Shipping Address zip - ${zip}`, (done: DoneFn) => {
      options.shippingAddress.zip = zip;
      testSetupValidationViolation(options, 'ShippingAddress zip should be a valid zip code.', done);
    });
  });

  it('should fail for invalid billing address - function', (done: DoneFn) => {
    options.billingAddress = noop;
    testSetupValidationViolation(options, 'BillingAddress should be object.', done);
  });

  [noop, 'cityyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy'].forEach((invalidCity) => {
    it(`should fail for invalid address city - ${invalidCity}`, (done: DoneFn) => {
      options.billingAddress.city = invalidCity;
      testSetupValidationViolation(options, 'BillingAddress city should be valid city.', done);
    });
  });

  [noop, 'streetttttttttttttttttttttttttttttttttttttttttttttt'].forEach((invalidStreet) => {
    it(`should fail for invalid address street - ${invalidStreet}`, (done: DoneFn) => {
      options.billingAddress.street = invalidStreet;
      testSetupValidationViolation(options, 'BillingAddress street should be valid street.', done);
    });
  });

  [noop, 'streetttttttttttttttttttttttttttttttttttttttttttttt'].forEach((invalidStreet2) => {
    it(`should fail for invalid address street2 - ${invalidStreet2}`, (done: DoneFn) => {
      options.billingAddress.street2 = invalidStreet2;
      testSetupValidationViolation(options, 'BillingAddress street2 should be valid street.', done);
    });
  });

  [noop, 'stateeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee'].forEach((invalidState) => {
    it(`should fail for invalid address state - ${invalidState}`, (done: DoneFn) => {
      options.billingAddress.state = invalidState;
      testSetupValidationViolation(options, 'BillingAddress state should be valid state.', done);
    });
  });

  [undefined, true, false].forEach((value) => {
    it(`should pass for valid useAsShippingAddress - ${JSON.stringify(value)}`, () => {
      options.shippingAddress = undefined;
      options.billingAddress.useAsShippingAddress = value;
      let timeoutPassed = false;
      setTimeout(() => {
        timeoutPassed = true;
      }, 5000);

      paysafe.checkout.setup(API_KEY, options, (instance: any, error: any) => {
        if (!timeoutPassed || error.detailedMessage !== 'Failed to initialize Paysafe Checkout iframe.') {
          fail('Result callback is invoked');
        }
      });
    });
  });

  [(): void => { /** Empty Function */ }, [], 1, 'test'].forEach((value) => {
    it(`should fail for invalid useAsShippingAddress - ${JSON.stringify(value)}`, (done: DoneFn) => {
      options.billingAddress.useAsShippingAddress = value;
      testSetupValidationViolation(options, 'BillingAddress useAsShippingAddress should be valid boolean.', done);
    });
  });

  ['N', 'T', 'C', 'O', 'S'].forEach((value) => {
    it(`should pass for valid shipMethod - ${JSON.stringify(value)}`, () => {
      options.shippingAddress.shipMethod = value;
      let timeoutPassed = false;
      setTimeout(() => {
        timeoutPassed = true;
      }, 5000);

      paysafe.checkout.setup(API_KEY, options, (instance: any, error: any) => {
        if (!timeoutPassed || error.detailedMessage !== 'Failed to initialize Paysafe Checkout iframe.') {
          fail('Result callback is invoked');
        }
      });
    });
  });

  it('should fail for invalid shipMethod - INVALID', (done: DoneFn) => {
    options.shippingAddress.shipMethod = 'INVALID';
    testSetupValidationViolation(
      options,
      "ShippingAddress shipMethod doesn't match any of the predefined values."
        + '(possible: N, T, C, O, S; actual: INVALID)',
      done,
    );
  });

  it('should fail for invalid button color - function', (done: DoneFn) => {
    options.buttonColor = noop;
    testSetupValidationViolation(options, 'Invalid buttonColor parameter.', done);
  });

  it('should fail for invalid button label - string', (done: DoneFn) => {
    options.buttonLabel = 'longlabelstringlonglabelstringlonglabelstring';
    testSetupValidationViolation(options, 'Invalid buttonLabel parameter.', done);
  });

  it('should fail for invalid preferredPaymentMethod - function', (done: DoneFn) => {
    options.preferredPaymentMethod = noop;
    testSetupValidationViolation(options, 'Invalid payment method: function () { }.', done);
  });

  it('should fail for invalid preferredPaymentMethod - value', (done: DoneFn) => {
    options.preferredPaymentMethod = 'DSK';
    testSetupValidationViolation(options, 'Invalid payment method: DSK.', done);
  });

  it('should result with error when setup is invoked second time while checkout is loading', (done: DoneFn) => {
    paysafe.checkout.setup(API_KEY, options, noop);
    paysafe.checkout.setup(API_KEY, options, (instance: any, errorResponse: any) => {
      expect(errorResponse.code).toBe('9062');
      expect(errorResponse.detailedMessage).toBe('Paysafe Checkout already opened.');
      expect(errorResponse.message).toBe('There was an error (9062), please contact our support.');
      expect(errorResponse.correlationId.length).toEqual(UUID_LENGTH);
      done();
    });
  });

  it('should result with error when setup is invoked with an invalid singleUseProfileToken', (done: DoneFn) => {
    options.singleUseProfileToken = 'invalid';
    testSetupValidationViolation(options, 'Invalid singleUseProfileToken parameter.', done);
  });

  it('should result with error when setup is invoked with invalid showSaveCardCheckboxes value', (done: DoneFn) => {
    options.showSaveCardCheckboxes = 'invalid';
    testSetupValidationViolation(options, 'Invalid showSaveCardCheckboxes value.', done);
  });

  it('should result with error when setup is invoked with invalid hideAmount value', (done: DoneFn) => {
    options.hideAmount = 'invalid';
    testSetupValidationViolation(options, 'Invalid hideAmount value.', done);
  });

  [123, 'interac', noop, {}, [], ['cards', 'directdebit', 'paypal', 'interac', 'paysafecard']].forEach(
    (displayPaymentMethods) => {
      it(`should fail for invalid displayPaymentMethods - ${displayPaymentMethods}`, (done: DoneFn) => {
        options.displayPaymentMethods = displayPaymentMethods;
        testSetupValidationViolation(options, 'Invalid displayPaymentMethods parameter.', done);
      });
    },
  );

  it('should fail for invalid threeDS.useThreeDSecureVersion2 - value', (done: DoneFn) => {
    options.threeDS = { useThreeDSecureVersion2: 'invalid' };

    testSetupValidationViolationForFieldError(options, done, [
      { field: 'threeDS.useThreeDSecureVersion2', message: 'should be a valid boolean' },
    ]);
  });

  it('should fail for invalid threeDS.force3DS1 - value', (done: DoneFn) => {
    options.threeDS = { force3DS1: 'invalid' };
    testSetupValidationViolationForFieldError(options, done, [
      { field: 'threeDS.force3DS1', message: 'should be a valid boolean' },
    ]);
  });

  it('should fail for invalid threeDS.authenticationPurpose - value', (done: DoneFn) => {
    options.threeDS = { authenticationPurpose: 'invalid' };

    testSetupValidationViolationForFieldError(options, done, [
      {
        field: 'threeDS.authenticationPurpose',
        message:
          "doesn't match any of the predefined values (possible: "
          + 'INSTALMENT_TRANSACTION, PAYMENT_TRANSACTION; actual: invalid)',
      },
    ]);
  });

  it('should fail for invalid threeDS.maxAuthorizationsForInstalmentPayment - value', (done: DoneFn) => {
    options.threeDS = { maxAuthorizationsForInstalmentPayment: 'invalid' };

    testSetupValidationViolationForFieldError(options, done, [
      {
        field: 'threeDS.maxAuthorizationsForInstalmentPayment',
        message: 'has to be a number between 1 and 999',
      },
    ]);
  });

  it('should fail for invalid threeDS.billingCycle.endDate - value', (done: DoneFn) => {
    options.threeDS = {
      billingCycle: {
        endDate: '2019-12-99',
        frequency: 1,
      },
    };

    testSetupValidationViolationForFieldError(options, done, [
      {
        field: 'threeDS.billingCycle.endDate',
        message: 'should be a valid ISO 8601 date format YYYY-MM-DD',
      },
    ]);
  });

  it('should fail for invalid threeDS.billingCycle.frequency - value', (done: DoneFn) => {
    options.threeDS = {
      billingCycle: {
        endDate: '2019-12-31',
        frequency: -1,
      },
    };

    testSetupValidationViolationForFieldError(options, done, [
      { field: 'threeDS.billingCycle.frequency', message: 'has to be a number between 0 and 9999' },
    ]);
  });

  it('should fail for required threeDS.maxAuthorizationsForInstalmentPayment - value', (done: DoneFn) => {
    options.threeDS = {
      authenticationPurpose: 'INSTALMENT_TRANSACTION',
      billingCycle: {
        endDate: '2019-12-31',
        frequency: 9999,
      },
    };

    testSetupValidationViolationForFieldError(options, done, [
      {
        field: 'threeDS.maxAuthorizationsForInstalmentPayment',
        message: 'required when authenticationPurpose is INSTALMENT_TRANSACTION',
      },
    ]);
  });

  it('should fail for required threeDS.billingCycle - value', (done: DoneFn) => {
    options.threeDS = {
      authenticationPurpose: 'INSTALMENT_TRANSACTION',
      maxAuthorizationsForInstalmentPayment: 5,
    };
    testSetupValidationViolationForFieldError(options, done, [
      {
        field: 'threeDS.billingCycle',
        message: 'required when authenticationPurpose is INSTALMENT_TRANSACTION',
      },
    ]);
  });

  it('should pass for full valid threeDs options', () => {
    options.threeDS = threeDS;
    let timeoutPassed = false;
    setTimeout(() => {
      timeoutPassed = true;
    }, 5000);

    paysafe.checkout.setup(API_KEY, options, (instance: any, error: any) => {
      if (!timeoutPassed || error.detailedMessage !== 'Failed to initialize Paysafe Checkout iframe.') {
        fail('Result callback is invoked');
      }
    });
  });

  it('should fail for invalid threeDs userAccountDetails', (done: DoneFn) => {
    options.threeDS = {
      userAccountDetails: 1,
    };

    testSetupValidationViolationForFieldError(options, done, [
      { field: 'threeDS.userAccountDetails', message: 'should be object' },
    ]);
  });

  it('should fail for passig billingAddress.useAsShippingAddress and shippingAddress in the same time', (done: DoneFn) => {
    options.billingAddress.useAsShippingAddress = true;
    testSetupValidationViolation(
      options,
      'BillingAddress.useAsShippingAddress and shippingAddress cannot be passed in the same time.',
      done,
    );
  });

  it('should fail for passing amount 0 and using 3DS V1', (done: DoneFn) => {
    options.amount = 0;
    testSetupValidationViolation(options, INVALID_AMOUNT, done);
  });

  it('should fail for passing amount 0 and no 3DS', (done: DoneFn) => {
    options.accounts = undefined;
    options.amount = 0;
    testSetupValidationViolation(options, INVALID_AMOUNT, done);
  });

  it('should fail for passing amount 0 and threeDS.useThreeDSecureVersion2 false', (done: DoneFn) => {
    options.threeDS = {
      useThreeDSecureVersion2: false,
    };
    options.amount = 0;
    testSetupValidationViolation(options, INVALID_AMOUNT, done);
  });

  ['string', [], 4, {}].forEach((maskCvv) => {
    it(`should fail for invalid maskCvv - ${maskCvv}`, (done: DoneFn) => {
      options.maskCvv = maskCvv;
      testSetupValidationViolation(options, 'Invalid fields: maskCvv.', done);
    });
  });

  function testSetupValidationViolation(setupOptions: any, expectedError: any, done: DoneFn): void {
    paysafe.checkout.setup(API_KEY, setupOptions, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(instance).toBeNull();
      expect(tokenizationResult).toBeNull();
      matchError(errorResponse, expectedError);
      done();
    });
  }

  function testSetupValidationViolationForFieldError(setupOptions: any, done: DoneFn, fieldErrors: any[]): void {
    paysafe.checkout.setup(API_KEY, setupOptions, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(instance).toBeNull();
      expect(tokenizationResult).toBeNull();
      matchInvalidFieldsError(errorResponse, fieldErrors);
      done();
    });
  }

  function matchInvalidFieldsError(error: any, fieldErrors: any[]): void {
    const fields: string = fieldErrors.map((fieldError: any) =>
      fieldError.field).toString();
    const message = `Invalid fields: ${fields}.`;
    matchError(error, message);
    expect(error.code).toEqual('9003');
    expect(error.detailedMessage).toEqual(message);
    expect(error.correlationId.length).toEqual(UUID_LENGTH);
    expect(error.fieldErrors).toBeDefined();
    expect(error.fieldErrors.length).toBe(fieldErrors.length);
    fieldErrors.forEach((fieldError: any, idx: number) => {
      expect(error.fieldErrors[idx].field).toBe(fieldError.field);
      expect(error.fieldErrors[idx].message).toBe(fieldError.message);
    });
  }

  function matchError(error: any, expectedMessage: string): void {
    expect(error).toBeDefined();
    expect(error.detailedMessage).toEqual(expectedMessage);
    expect(error.correlationId.length).toEqual(UUID_LENGTH);
  }

  function clearHtml(): void {
    if (/iPad|iPhone|iPod/.test(navigator.userAgent)) {
      document.documentElement.innerHTML = '';
      return;
    }
    document.body.innerHTML = '';
  }
});

import {
  createContainer,
  createProxyListener,
  emptyInput,
  enterInputValue,
  getContainerInput,
  matchError,
  matchInvalidFieldsError,
  ProxyListener,
  removeContainers,
} from '../api-component-util/test-util';

declare let paysafe: any;

const THREE_DS_DETAILS = {
  amount: 50,
  currency: 'EUR',
  accountId: 100707012,
};

const THREE_DS_V2_DETAILS = {
  amount: 50,
  currency: 'EUR',
  accountId: 100707012,
  useThreeDSecureVersion2: true,
  authenticationPurpose: 'PAYMENT_TRANSACTION',
  maxAuthorizationsForInstalmentPayment: 12,
  billingCycle: {
    endDate: '2020-09-21',
    frequency: 92,
  },
  profile: {
    email: 'test@test.com',
    phone: '0123456789',
    cellPhone: '0123456789',
  },
};

const OPTIONS_WITH_THREE_DS_V2 = {
  threeDS: THREE_DS_V2_DETAILS,
  vault: {
    holderName: 'John Smith',
  },
};

describe('[API Test] Tokenize.', () => {
  const CVV_ERROR_COMMUNICATING_WITH_SERVER = '900';
  const CVV_ERROR_TRANSACTION_DECLINED = '901';
  const CVV_ERROR_INVALID_EXPIRY_CVV = '902';
  const CVV_ERROR_INVALID_CARD = '903';
  const CVV_THREE_DS_SUCCESS = '555';
  const CVV_NOT_ENROLLED_CARD = '556';
  const CVV_THREE_DS_FAILED = '557';
  const ACCOUNT_ID_3DS_V2_ENABLED_MASTERCARD = 123456789;

  let cardNumberContainer: HTMLDivElement;
  let cardNumberInput: HTMLInputElement;
  let cvvContainer: HTMLDivElement;
  let cvvInput: HTMLInputElement;
  let expiryDateContainer: HTMLDivElement;
  let expiryDateInput: HTMLInputElement;

  const cardNumberValidProxy = createProxyListener();
  const cvvValidProxy = createProxyListener();
  const expiryDateValidProxy = createProxyListener();
  const cardNumberChangeProxy = createProxyListener();
  const cvvChangeProxy = createProxyListener();
  const expiryDateChangeProxy = createProxyListener();

  let instance: any;

  beforeAll((done: DoneFn) => {
    cardNumberContainer = createContainer('paysafe', 'card-number');
    cvvContainer = createContainer('paysafe', 'cvv');
    expiryDateContainer = createContainer('paysafe', 'expiry-date');

    const API_KEY
      = 'aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNz'
      + 'Q4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh';
    paysafe.fields.setup(API_KEY, (setupInstance: any, error: any): void => {
      expect(setupInstance).not.toBeNull();
      expect(error).toBeNull();
      if (setupInstance) {
        cardNumberInput = getContainerInput(cardNumberContainer);
        cvvInput = getContainerInput(cvvContainer);
        expiryDateInput = getContainerInput(expiryDateContainer);
        setupInstance.fields.cardNumber.valid(cardNumberValidProxy.callback);
        setupInstance.fields.cvv.valid(cvvValidProxy.callback);
        setupInstance.fields.expiryDate.valid(expiryDateValidProxy.callback);
        setupInstance.fields.cardNumber.fieldValueChange(cardNumberChangeProxy.callback);
        setupInstance.fields.cvv.fieldValueChange(cvvChangeProxy.callback);
        setupInstance.fields.expiryDate.fieldValueChange(expiryDateChangeProxy.callback);
        instance = setupInstance;
        enterValue(cardNumberInput, '4111111111111111', cardNumberValidProxy, () => {
          if (instance.fields.cardNumber.isValid() && instance.fields.expiryDate.isValid()) {
            setTimeout(done, 1);
          }
        });
        enterValue(expiryDateInput, '1030', expiryDateValidProxy, () => {
          if (instance.fields.cardNumber.isValid() && instance.fields.expiryDate.isValid()) {
            setTimeout(done, 1);
          }
        });
      } else {
        fail('Unable to obtain instance');
      }
    });
  });

  afterEach((done: DoneFn) => {
    emptyInput(cvvInput, cvvChangeProxy, () => {
      if (instance.fields.cvv.isEmpty()) {
        reinputExpiryDate(done);
        reinputCardNumer(done);
      }
    });
  });

  afterAll(() => {
    removeContainers(cardNumberContainer, cvvContainer, expiryDateContainer);
  });

  function reinputExpiryDate(done: DoneFn): void {
    emptyInput(expiryDateInput, expiryDateChangeProxy, () => {
      if (instance.fields.expiryDate.isEmpty()) {
        enterValue(expiryDateInput, '1030', expiryDateValidProxy, () => {
          if (instance.fields.cardNumber.isValid() && instance.fields.expiryDate.isValid()) {
            setTimeout(done, 1);
          }
        });
      }
    });
  }

  function reinputCardNumer(done: DoneFn): void {
    emptyInput(cardNumberInput, cardNumberChangeProxy, () => {
      if (instance.fields.cardNumber.isEmpty()) {
        enterValue(cardNumberInput, '4111111111111111', cardNumberValidProxy, () => {
          if (instance.fields.cardNumber.isValid() && instance.fields.expiryDate.isValid()) {
            setTimeout(done, 1);
          }
        });
      }
    });
  }

  function enterValue(input: HTMLInputElement, value: string, proxy: ProxyListener, callback: Function): void {
    proxy.listener = (): void => {
      proxy.listener = undefined;
      callback();
    };
    enterInputValue(input, value);
  }

  it('should result in payment token when invoked without 3DS details', (done: DoneFn) => {
    enterValue(cvvInput, '123', cvvValidProxy, () => {
      instance.tokenize((tokenizationInstance: any, tokenizationError: any, result: any) => {
        expect(tokenizationError).toBeNull();
        expect(tokenizationInstance).toBe(instance);
        expect(result.token).toEqual('4111111111111111');
        expect(result.threeDSError).toBeUndefined('threeDSError is defined');
        setTimeout(done, 1);
      });
    });
  });

  it('should result in payment token when card is not enrolled', (done: DoneFn) => {
    enterValue(cvvInput, CVV_NOT_ENROLLED_CARD, cvvValidProxy, () => {
      instance.tokenize(THREE_DS_DETAILS, (tokenizationInstance: any, tokenizationError: any, result: any) => {
        expect(tokenizationError).toBeNull();
        expect(tokenizationInstance).toBe(instance);
        expect(result.token).toEqual('4111111111111111');
        expect(result.threeDSError).toBeUndefined('threeDSError is defined');
        setTimeout(done, 1);
      });
    });
  });

  it('should result with payment token on successful authorization', (done: DoneFn) => {
    enterValue(cvvInput, CVV_THREE_DS_SUCCESS, cvvValidProxy, () => {
      instance.tokenize(THREE_DS_DETAILS, (tokenizationInstance: any, tokenizationError: any, result: any) => {
        expect(tokenizationError).toBeNull();
        expect(tokenizationInstance).toBe(instance);
        expect(result.token).toBe('d33tret4t');
        expect(result.threeDSError).toBeUndefined('threeDSError is defined');
        setTimeout(done, 1);
      });
    });
  });

  it('should result with no payment token with correct 3DS error on failed authorization', (done: DoneFn) => {
    enterValue(cvvInput, CVV_THREE_DS_FAILED, cvvValidProxy, () => {
      instance.tokenize(THREE_DS_DETAILS, (tokenizationInstance: any, tokenizationError: any, result: any) => {
        expect(tokenizationInstance).toBe(instance);
        matchError(tokenizationError, '9002', 'Error communicating with server.', 'Error communicating with server.');
        expect(result.token).toBeNull();
        setTimeout(done, 1);
      });
    });
  });

  it('should result in payment token when full vault information is passed', (done: DoneFn) => {
    const options = {
      threeDS: THREE_DS_DETAILS,
      vault: {
        holderName: 'John Smith',
        billingAddress: {
          country: 'CA',
          zip: 'M5H',
          state: 'ON',
          city: 'Smiths Falls',
          street: 'Aberdeen Ave',
          street2: 'No. 96',
          useAsShippingAddress: false,
        },
        shippingAddress: {
          street: '4th Floor',
          street2: 'Unit #34',
          city: 'San Jose',
          country: 'US',
          zip: '95131',
          state: 'CA',
          shipMethod: 'S',
        },
      },
    };
    enterValue(cvvInput, CVV_NOT_ENROLLED_CARD, cvvValidProxy, () => {
      instance.tokenize(options, (tokenizationInstance: any, tokenizationError: any, result: any) => {
        expect(tokenizationError).toBeNull();
        expect(tokenizationInstance).toBe(instance);
        expect(result.token).toEqual('4111111111111111');
        expect(result.threeDSError).toBeUndefined('threeDSError is defined');
        setTimeout(done, 1);
      });
    });
  });

  it('should result in payment token when minimal vault information is passed', (done: DoneFn) => {
    const options = {
      vault: {
        billingAddress: {
          country: 'CA',
          zip: 'M5H',
        },
      },
    };
    enterValue(cvvInput, CVV_NOT_ENROLLED_CARD, cvvValidProxy, () => {
      instance.tokenize(options, (tokenizationInstance: any, tokenizationError: any, result: any) => {
        expect(tokenizationError).toBeNull();
        expect(tokenizationInstance).toBe(instance);
        expect(result.token).toEqual('4111111111111111');
        expect(result.threeDSError).toBeUndefined('threeDSError is defined');
        setTimeout(done, 1);
      });
    });
  });

  it('should throw 9003', (done: DoneFn) => {
    instance.tokenize((tokenInstance: any, error: any) => {
      matchInvalidFieldsError(error, [{ field: 'cvv', message: 'invalid value' }]);
      setTimeout(done, 1);
    });
  });

  it('should throw 9002', (done: DoneFn) => {
    enterValue(cvvInput, CVV_ERROR_COMMUNICATING_WITH_SERVER, cvvValidProxy, () => {
      instance.tokenize((tokenInstance: any, error: any) => {
        matchError(error, '9002', 'Error communicating with server.', 'Error communicating with server.');
        setTimeout(done, 1);
      });
    });
  });

  it('should rethrow op error', (done: DoneFn) => {
    enterValue(cvvInput, CVV_ERROR_TRANSACTION_DECLINED, cvvValidProxy, () => {
      instance.tokenize((tokenInstance: any, error: any) => {
        matchError(error, '5021', 'Your transaction request has been declined.');
        setTimeout(done, 1);
      });
    });
  });

  it('should handle 5068 from customer vault', (done: DoneFn) => {
    enterValue(cvvInput, CVV_ERROR_INVALID_EXPIRY_CVV, cvvValidProxy, () => {
      instance.tokenize((tokenInstance: any, error: any) => {
        matchInvalidFieldsError(error, [
          { field: 'cvv', message: 'invalid value' },
          { field: 'expiry date', message: 'invalid value' },
        ]);
        expect(instance.fields.cvv.isValid()).toBeFalsy();
        expect(instance.fields.expiryDate.isValid()).toBeFalsy();
        setTimeout(done, 1);
      });
    });
  });

  it('should handle 7508 from customer vault', (done: DoneFn) => {
    enterValue(cvvInput, CVV_ERROR_INVALID_CARD, cvvValidProxy, () => {
      instance.tokenize((tokenInstance: any, error: any) => {
        matchInvalidFieldsError(error, [{ field: 'card number', message: 'invalid value' }]);
        expect(instance.fields.cardNumber.isValid()).toBeFalsy();
        setTimeout(done, 1);
      });
    });
  });

  [1234, 'callback', {}, [], null, undefined].forEach((invalidCallback) => {
    it(`should throw error if invalid callback parameter passed - '${JSON.stringify(invalidCallback)}'`, () => {
      try {
        instance.tokenize(invalidCallback);
        fail('Exception for invalid tokenization callback expected');
      } catch (error) {
        matchError(error, '9004', 'Callback should be function.');
      }
    });
  });

  it('should throw 9034', (done: DoneFn) => {
    instance.tokenize(
      { amount: 'invalidAmount', currency: 'USD', accountId: 313 },
      (tokenizationInstance: any, error: any) => {
        matchError(error, '9034', 'ThreeDS amount should be number.');
        setTimeout(done, 1);
      },
    );
  });

  it("should throw 9035 if currency is number '1234'", (done: DoneFn) => {
    instance.tokenize({ amount: 1, currency: 1234, accountId: 313 }, (tokenizationInstance: any, error: any) => {
      matchError(error, '9035', 'ThreeDS currency should be valid currency code.');
      setTimeout(done, 1);
    });
  });

  it('should throw 9036', (done: DoneFn) => {
    instance.tokenize(
      { amount: 1, currency: 'USD', accountId: 'invalidAccountId' },
      (tokenizationInstance: any, error: any) => {
        matchError(error, '9036', 'ThreeDS accountId should be number.');
        setTimeout(done, 1);
      },
    );
  });

  it('should throw 9044', (done: DoneFn) => {
    const options = {
      vault: {
        billingAddress: {},
      },
    };
    enterValue(cvvInput, CVV_NOT_ENROLLED_CARD, cvvValidProxy, () => {
      instance.tokenize(options, (tokenizationInstance: any, error: any) => {
        matchError(error, '9044', 'BillingAddress country should be valid country code.');
        setTimeout(done, 1);
      });
    });
  });

  it('should throw 9043', (done: DoneFn) => {
    const options = JSON.parse(JSON.stringify(OPTIONS_WITH_THREE_DS_V2));
    options.vault.holderName = '';
    enterValue(cvvInput, CVV_NOT_ENROLLED_CARD, cvvValidProxy, () => {
      instance.tokenize(options, (tokenizationInstance: any, error: any) => {
        matchError(error, '9043', 'HolderName should be valid.');
        setTimeout(done, 1);
      });
    });
  });

  const testCases = [
    {
      setupOptions: (options: any): void => {
        options.threeDS.electronicDelivery = { email: 'invalid_email' };
      },
      fieldError: { field: 'threeDS.electronicDelivery.email', message: 'should be a valid email' },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.electronicDelivery = { isElectronicDelivery: 'invalid_boolean' };
      },
      fieldError: { field: 'threeDS.electronicDelivery.isElectronicDelivery', message: 'should be a valid boolean' },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.profile = { email: 'invalid_email' };
      },
      fieldError: { field: 'threeDS.profile.email', message: 'should be a valid email' },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.profile.cellPhone = 1;
      },
      fieldError: { field: 'threeDS.profile.cellPhone', message: 'size must be between 0 and 40' },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.profile.phone = 1;
      },
      fieldError: { field: 'threeDS.profile.phone', message: 'size must be between 0 and 40' },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.messageCategory = 'invalid_message_category';
      },
      fieldError: {
        field: 'threeDS.messageCategory',
        message:
          "doesn't match any of the predefined values "
          + '(possible: PAYMENT, NON_PAYMENT; actual: invalid_message_category)',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.requestorChallengePreference = 'invalid_requestorChallengePreference';
      },
      fieldError: {
        field: 'threeDS.requestorChallengePreference',
        message:
          "doesn't match any of the predefined values "
          + '(possible: NO_PREFERENCE, CHALLENGE_REQUESTED, CHALLENGE_MANDATED; '
          + 'actual: invalid_requestorChallengePreference)',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.transactionIntent = 'invalid_transactionIntent';
      },
      fieldError: {
        field: 'threeDS.transactionIntent',
        message:
          "doesn't match any of the predefined values (possible: "
          + 'GOODS_OR_SERVICE_PURCHASE, CHECK_ACCEPTANCE, ACCOUNT_FUNDING, QUASI_CASH_TRANSACTION, PREPAID_ACTIVATION; '
          + 'actual: invalid_transactionIntent)',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.initialPurchaseTime = 'invalid_initialPurchaseTime';
      },
      fieldError: {
        field: 'threeDS.initialPurchaseTime',
        message: 'should be a valid ISO 8601 date time format, i.e., YYYY-MM-DDTHH:MM:SSZ',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.authenticationPurpose = 'INSTALMENT_TRANSACTION';
        options.threeDS.messageCategory = 'NON_PAYMENT';
      },
      fieldError: {
        field: 'threeDS.initialPurchaseTime',
        message:
          'required when authenticationPurpose is INSTALMENT_TRANSACTION and messageCategory is NON_PAYMENT',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.orderItemDetails = { preOrderItemAvailabilityDate: 'invalid_date' };
      },
      fieldError: {
        field: 'threeDS.orderItemDetails.preOrderItemAvailabilityDate',
        message: 'should be a valid ISO 8601 date format YYYY-MM-DD',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.orderItemDetails = { preOrderPurchaseIndicator: 'invalid_preOrderPurchaseIndicator' };
      },
      fieldError: {
        field: 'threeDS.orderItemDetails.preOrderPurchaseIndicator',
        message:
          "doesn't match any of the predefined values (possible: MERCHANDISE_AVAILABLE, FUTURE_AVAILABILITY; "
          + 'actual: invalid_preOrderPurchaseIndicator)',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.orderItemDetails = { reorderItemsIndicator: 'invalid_reorderItemsIndicator' };
      },
      fieldError: {
        field: 'threeDS.orderItemDetails.reorderItemsIndicator',
        message:
          "doesn't match any of the predefined values (possible: FIRST_TIME_ORDER, REORDER; "
          + 'actual: invalid_reorderItemsIndicator)',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.orderItemDetails = { shippingIndicator: 'invalid_shippingIndicator' };
      },
      fieldError: {
        field: 'threeDS.orderItemDetails.shippingIndicator',
        message:
          "doesn't match any of the predefined values (possible: SHIP_TO_BILLING_ADDRESS, "
          + 'SHIP_TO_VERIFIED_ADDRESS, SHIP_TO_DIFFERENT_ADDRESS, SHIP_TO_STORE, DIGITAL_GOODS, TRAVEL_AND_EVENT_TICKETS,'
          + ' OTHER; actual: invalid_shippingIndicator)',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.purchasedGiftCardDetails = { amount: -1 };
      },
      fieldError: {
        field: 'threeDS.purchasedGiftCardDetails.amount',
        message: 'has to be a number between 0 and 99999999999',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.purchasedGiftCardDetails = { count: -1 };
      },
      fieldError: {
        field: 'threeDS.purchasedGiftCardDetails.count',
        message: 'has to be a number between 0 and 99',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.purchasedGiftCardDetails = { currency: 'invalid_currency' };
      },
      fieldError: {
        field: 'threeDS.purchasedGiftCardDetails.currency',
        message: 'should be a valid currency',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { addCardAttemptsForLastDay: -1 };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.addCardAttemptsForLastDay',
        message: 'must be greater than or equal to 0 and less than or equal to 999',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { changedDate: 'invalid_date' };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.changedDate',
        message: 'should be a valid ISO 8601 date format YYYY-MM-DD',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { changedRange: 'invalid_changedRange' };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.changedRange',
        message:
          "doesn't match any of the predefined values (possible: DURING_TRANSACTION, LESS_THAN_THIRTY_DAYS, "
          + 'THIRTY_TO_SIXTY_DAYS, MORE_THAN_SIXTY_DAYS; actual: invalid_changedRange)',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { createdDate: 'invalid_date' };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.createdDate',
        message: 'should be a valid ISO 8601 date format YYYY-MM-DD',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { createdRange: 'invalid_createdRange' };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.createdRange',
        message:
          "doesn't match any of the predefined values (possible: DURING_TRANSACTION, LESS_THAN_THIRTY_DAYS, "
          + 'THIRTY_TO_SIXTY_DAYS, MORE_THAN_SIXTY_DAYS; actual: invalid_createdRange)',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { passwordChangedDate: 'invalid_date' };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.passwordChangedDate',
        message: 'should be a valid ISO 8601 date format YYYY-MM-DD',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { passwordChangedRange: 'invalid_passwordChangedRange' };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.passwordChangedRange',
        message:
          "doesn't match any of the predefined values (possible: NO_CHANGE, DURING_TRANSACTION, "
          + 'LESS_THAN_THIRTY_DAYS, THIRTY_TO_SIXTY_DAYS, MORE_THAN_SIXTY_DAYS; actual: invalid_passwordChangedRange)',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { totalPurchasesSixMonthCount: -1 };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.totalPurchasesSixMonthCount',
        message: 'must be greater than or equal to 0 and less than or equal to 9999',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { transactionCountForPreviousDay: -1 };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.transactionCountForPreviousDay',
        message: 'must be greater than or equal to 0 and less than or equal to 999',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { transactionCountForPreviousYear: -1 };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.transactionCountForPreviousYear',
        message: 'must be greater than or equal to 0 and less than or equal to 999',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { suspiciousAccountActivity: 'invalid_boolean' };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.suspiciousAccountActivity',
        message: 'should be a valid boolean',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { shippingDetailsUsage: { initialUsageDate: 'invalid_date' } };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.shippingDetailsUsage.initialUsageDate',
        message: 'should be a valid ISO 8601 date format YYYY-MM-DD',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = {
          shippingDetailsUsage: { initialUsageRange: 'invalid_initialUsageRange' },
        };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.shippingDetailsUsage.initialUsageRange',
        message:
          "doesn't match any of the predefined values (possible: CURRENT_TRANSACTION, LESS_THAN_THIRTY_DAYS, "
          + 'THIRTY_TO_SIXTY_DAYS, MORE_THAN_SIXTY_DAYS; actual: invalid_initialUsageRange)',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { shippingDetailsUsage: { cardHolderNameMatch: 'invalid_nameMatch' } };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.shippingDetailsUsage.cardHolderNameMatch',
        message: 'should be a valid boolean',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { paymentAccountDetails: { createdDate: 'invalid_date' } };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.paymentAccountDetails.createdDate',
        message: 'should be a valid ISO 8601 date format YYYY-MM-DD',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { paymentAccountDetails: { createdRange: 'invalid_createdRange' } };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.paymentAccountDetails.createdRange',
        message:
          "doesn't match any of the predefined values (possible: NO_ACCOUNT, DURING_TRANSACTION, "
          + 'LESS_THAN_THIRTY_DAYS, THIRTY_TO_SIXTY_DAYS, MORE_THAN_SIXTY_DAYS; actual: invalid_createdRange)',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { userLogin: { data: 1 } };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.userLogin.data',
        message: 'should be string with size must be between 0 and 2048',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { userLogin: { authenticationMethod: 'invalid_authenticationMethod' } };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.userLogin.authenticationMethod',
        message:
          "doesn't match any of the predefined values (possible: NO_LOGIN, INTERNAL_CREDENTIALS, FEDERATED_ID, "
          + 'ISSUER_CREDENTIALS, THIRD_PARTY_AUTHENTICATION, FIDO_AUTHENTICATOR; actual: invalid_authenticationMethod)',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { userLogin: { time: 'invalid_time' } };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.userLogin.time',
        message: 'should be a valid ISO 8601 date time format, i.e., YYYY-MM-DDTHH:MM:SSZ',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { travelDetails: { departureDate: 'invalid_departureDate' } };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.travelDetails.departureDate',
        message: 'should be a valid ISO 8601 date format YYYY-MM-DD',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { travelDetails: { passengerFirstName: 1 } };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.travelDetails.passengerFirstName',
        message: 'should be string with size must be between 0 and 99',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { travelDetails: { passengerLastName: 1 } };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.travelDetails.passengerLastName',
        message: 'should be string with size must be between 0 and 99',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { travelDetails: { origin: 1 } };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.travelDetails.origin',
        message: 'should be string with size must be between 0 and 5',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { travelDetails: { destination: 1 } };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.travelDetails.destination',
        message: 'should be string with size must be between 0 and 5',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { travelDetails: { airlineCarrier: 1 } };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.travelDetails.airlineCarrier',
        message: 'should be string with size must be between 0 and 256',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { travelDetails: { isAirTravel: 'invalid_boolean' } };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.travelDetails.isAirTravel',
        message: 'should be a valid boolean',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { priorThreeDSAuthentication: { data: 1 } };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.priorThreeDSAuthentication.data',
        message: 'should be string with size must be between 0 and 2048',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { priorThreeDSAuthentication: { method: 'invalid_method' } };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.priorThreeDSAuthentication.method',
        message:
          "doesn't match any of the predefined values (possible: FRICTIONLESS_AUTHENTICATION, ACS_CHALLENGE, "
          + 'AVS_VERIFIED, OTHER_ISSUER_METHOD; actual: invalid_method)',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { priorThreeDSAuthentication: { time: 'invalid_time' } };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.priorThreeDSAuthentication.time',
        message: 'should be a valid ISO 8601 date time format, i.e., YYYY-MM-DDTHH:MM:SSZ',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { priorThreeDSAuthentication: { id: 1 } };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.priorThreeDSAuthentication.id',
        message: 'should be string with size must be between 0 and 36',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = 1;
      },
      fieldError: {
        field: 'threeDS.userAccountDetails',
        message: 'should be object',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { shippingDetailsUsage: 1 };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.shippingDetailsUsage',
        message: 'should be object',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { paymentAccountDetails: 1 };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.paymentAccountDetails',
        message: 'should be object',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { userLogin: 1 };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.userLogin',
        message: 'should be object',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { travelDetails: 1 };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.travelDetails',
        message: 'should be object',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.userAccountDetails = { priorThreeDSAuthentication: 1 };
      },
      fieldError: {
        field: 'threeDS.userAccountDetails.priorThreeDSAuthentication',
        message: 'should be object',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.profile = 'invalid_profile';
      },
      fieldError: {
        field: 'threeDS.profile',
        message: 'should be object',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.electronicDelivery = 'invalid_electronic_delivery';
      },
      fieldError: {
        field: 'threeDS.electronicDelivery',
        message: 'should be object',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.orderItemDetails = 1;
      },
      fieldError: {
        field: 'threeDS.orderItemDetails',
        message: 'should be object',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.purchasedGiftCardDetails = 1;
      },
      fieldError: {
        field: 'threeDS.purchasedGiftCardDetails',
        message: 'should be object',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.useThreeDSecureVersion2 = 'invalid-use-three-ds-v-2';
      },
      fieldError: {
        field: 'threeDS.useThreeDSecureVersion2',
        message: 'should be a valid boolean',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.authenticationPurpose = 'invalid-authentication-purpose';
      },
      fieldError: {
        field: 'threeDS.authenticationPurpose',
        message:
          "doesn't match any of the predefined values (possible: INSTALMENT_TRANSACTION, PAYMENT_TRANSACTION; "
          + 'actual: invalid-authentication-purpose)',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.maxAuthorizationsForInstalmentPayment = 'invalid';
      },
      fieldError: {
        field: 'threeDS.maxAuthorizationsForInstalmentPayment',
        message: 'has to be a number between 1 and 999',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.authenticationPurpose = 'INSTALMENT_TRANSACTION';
        options.threeDS.maxAuthorizationsForInstalmentPayment = undefined;
      },
      fieldError: {
        field: 'threeDS.maxAuthorizationsForInstalmentPayment',
        message: 'required when authenticationPurpose is INSTALMENT_TRANSACTION',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.authenticationPurpose = 'INSTALMENT_TRANSACTION';
        options.threeDS.billingCycle = undefined;
      },
      fieldError: {
        field: 'threeDS.billingCycle',
        message: 'required when authenticationPurpose is INSTALMENT_TRANSACTION',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.billingCycle.endDate = 'invalid-date';
      },
      fieldError: {
        field: 'threeDS.billingCycle.endDate',
        message: 'should be a valid ISO 8601 date format YYYY-MM-DD',
      },
    },
    {
      setupOptions: (options: any): void => {
        options.threeDS.billingCycle.frequency = 'asd';
      },
      fieldError: {
        field: 'threeDS.billingCycle.frequency',
        message: 'has to be a number between 0 and 9999',
      },
    },
  ];
  testCases.forEach((testCase) => {
    it(`should throw 9003 for ${testCase.fieldError.field}`, (done: DoneFn) => {
      const options = JSON.parse(JSON.stringify(OPTIONS_WITH_THREE_DS_V2));
      testCase.setupOptions(options);
      enterValue(cvvInput, CVV_NOT_ENROLLED_CARD, cvvValidProxy, () => {
        instance.tokenize(options, (tokenizationInstance: any, error: any) => {
          matchInvalidFieldsError(error, [testCase.fieldError]);
          setTimeout(done, 1);
        });
      });
    });
  });

  [(): void => { /* empty function */ }, [], 1, 'test'].forEach((invalidBillingUseAsShippingAddress) => {
    it(`should throw 9183 for invalid billingAddress.useAsShippingAddress - ${invalidBillingUseAsShippingAddress}`, (done: DoneFn) => {
      const options = JSON.parse(JSON.stringify(OPTIONS_WITH_THREE_DS_V2));
      options.vault.billingAddress = {
        country: 'CA',
        zip: 'M5H',
        useAsShippingAddress: invalidBillingUseAsShippingAddress,
      };
      enterValue(cvvInput, CVV_NOT_ENROLLED_CARD, cvvValidProxy, () => {
        instance.tokenize(options, (tokenizationInstance: any, error: any) => {
          matchError(error, '9183', 'BillingAddress useAsShippingAddress should be valid boolean.');
          setTimeout(done, 1);
        });
      });
    });
  });

  [(): void => { /* empty function */ }, [], 1, 'test'].forEach((invalidShippingAddress) => {
    it(`should throw 9115 for invalid shippingAddress - ${invalidShippingAddress}`, (done: DoneFn) => {
      const options = JSON.parse(JSON.stringify(OPTIONS_WITH_THREE_DS_V2));
      options.vault.shippingAddress = invalidShippingAddress;
      enterValue(cvvInput, CVV_NOT_ENROLLED_CARD, cvvValidProxy, () => {
        instance.tokenize(options, (tokenizationInstance: any, error: any) => {
          matchError(error, '9115', 'ShippingAddress should be an object.');
          setTimeout(done, 1);
        });
      });
    });
  });

  [(): void => { /* empty function */ }, [], 1, ''].forEach((invalidShippingStreet) => {
    it(`should throw 9117 for invalid shippingAddress.street - ${invalidShippingStreet}`, (done: DoneFn) => {
      const options = JSON.parse(JSON.stringify(OPTIONS_WITH_THREE_DS_V2));
      options.vault.shippingAddress = {
        street: invalidShippingStreet,
      };
      enterValue(cvvInput, CVV_NOT_ENROLLED_CARD, cvvValidProxy, () => {
        instance.tokenize(options, (tokenizationInstance: any, error: any) => {
          matchError(error, '9117', 'ShippingAddress street should be a valid street.');
          setTimeout(done, 1);
        });
      });
    });
  });

  [(): void => { /* empty function */ }, [], 1, ''].forEach((invalidShippingStreet2) => {
    it(`should throw 9118 for invalid shippingAddress.street2 - ${invalidShippingStreet2}`, (done: DoneFn) => {
      const options = JSON.parse(JSON.stringify(OPTIONS_WITH_THREE_DS_V2));
      options.vault.shippingAddress = {
        street2: invalidShippingStreet2,
      };
      enterValue(cvvInput, CVV_NOT_ENROLLED_CARD, cvvValidProxy, () => {
        instance.tokenize(options, (tokenizationInstance: any, error: any) => {
          matchError(error, '9118', 'ShippingAddress street2 should be a valid street.');
          setTimeout(done, 1);
        });
      });
    });
  });

  [(): void => { /* empty function */ }, [], 1, ''].forEach((invalidShippingCity) => {
    it(`should throw 9119 for invalid shippingAddress.city - ${invalidShippingCity}`, (done: DoneFn) => {
      const options = JSON.parse(JSON.stringify(OPTIONS_WITH_THREE_DS_V2));
      options.vault.shippingAddress = {
        city: invalidShippingCity,
      };
      enterValue(cvvInput, CVV_NOT_ENROLLED_CARD, cvvValidProxy, () => {
        instance.tokenize(options, (tokenizationInstance: any, error: any) => {
          matchError(error, '9119', 'ShippingAddress city should be a valid city.');
          setTimeout(done, 1);
        });
      });
    });
  });

  [(): void => { /* empty function */ }, [], 1, ''].forEach((invalidShippingState) => {
    it(`should throw 9120 for invalid shippingAddress.state - ${invalidShippingState}`, (done: DoneFn) => {
      const options = JSON.parse(JSON.stringify(OPTIONS_WITH_THREE_DS_V2));
      options.vault.shippingAddress = {
        state: invalidShippingState,
      };
      enterValue(cvvInput, CVV_NOT_ENROLLED_CARD, cvvValidProxy, () => {
        instance.tokenize(options, (tokenizationInstance: any, error: any) => {
          matchError(error, '9120', 'ShippingAddress state should be a valid state.');
          setTimeout(done, 1);
        });
      });
    });
  });

  [(): void => { /* empty function */ }, [], 1, ''].forEach((invalidShippingCountry) => {
    it(`should throw 9121 for invalid shippingAddress.country - ${invalidShippingCountry}`, (done: DoneFn) => {
      const options = JSON.parse(JSON.stringify(OPTIONS_WITH_THREE_DS_V2));
      options.vault.shippingAddress = {
        country: invalidShippingCountry,
      };
      enterValue(cvvInput, CVV_NOT_ENROLLED_CARD, cvvValidProxy, () => {
        instance.tokenize(options, (tokenizationInstance: any, error: any) => {
          matchError(error, '9121', 'ShippingAddress country should be a valid country.');
          setTimeout(done, 1);
        });
      });
    });
  });

  [(): void => { /* empty function */ }, [], 1, ''].forEach((invalidShippingZip) => {
    it(`should throw 9122 for invalid shippingAddress.zip - ${invalidShippingZip}`, (done: DoneFn) => {
      const options = JSON.parse(JSON.stringify(OPTIONS_WITH_THREE_DS_V2));
      options.vault.shippingAddress = {
        zip: invalidShippingZip,
      };
      enterValue(cvvInput, CVV_NOT_ENROLLED_CARD, cvvValidProxy, () => {
        instance.tokenize(options, (tokenizationInstance: any, error: any) => {
          matchError(error, '9122', 'ShippingAddress zip should be a valid zip code.');
          setTimeout(done, 1);
        });
      });
    });
  });

  [(): void => { /* empty function */ }, [], 1, 'test'].forEach((invalidShippingShipMethod) => {
    it(`should throw 9185 for invalid shippingAddress.shipMethod - ${invalidShippingShipMethod}`, (done: DoneFn) => {
      const options = JSON.parse(JSON.stringify(OPTIONS_WITH_THREE_DS_V2));
      options.vault.shippingAddress = {
        shipMethod: invalidShippingShipMethod,
      };
      enterValue(cvvInput, CVV_NOT_ENROLLED_CARD, cvvValidProxy, () => {
        instance.tokenize(options, (tokenizationInstance: any, error: any) => {
          matchError(
            error,
            '9185',
            "ShippingAddress shipMethod doesn't match any of the predefined values."
              + `(possible: N, T, C, O, S; actual: ${invalidShippingShipMethod})`,
          );
          setTimeout(done, 1);
        });
      });
    });
  });

  it('should throw 9186 for passig billingAddress.useAsShippingAddress and shippingAddress in the same time', (done: DoneFn) => {
    const options = JSON.parse(JSON.stringify(OPTIONS_WITH_THREE_DS_V2));
    options.vault = {
      billingAddress: {
        country: 'CA',
        zip: 'M5H',
        useAsShippingAddress: true,
      },
      shippingAddress: {
        street: '4th Floor',
        street2: 'Unit #34',
        city: 'San Jose',
        country: 'US',
        zip: '95131',
        state: 'CA',
        shipMethod: 'S',
      },
    };
    enterValue(cvvInput, CVV_NOT_ENROLLED_CARD, cvvValidProxy, () => {
      instance.tokenize(options, (tokenizationInstance: any, error: any) => {
        matchError(
          error,
          '9186',
          'BillingAddress.useAsShippingAddress and shippingAddress cannot be passed in the same time.',
        );
        setTimeout(done, 1);
      });
    });
  });

  it('should result in payment token when shipping address fields with min length are passed', (done: DoneFn) => {
    const options = {
      vault: {
        shippingAddress: {
          street: 'a',
          street2: 'a',
          city: 'a',
          country: 'US',
          zip: 'a',
          state: 'a',
          shipMethod: 'S',
        },
      },
    };
    enterValue(cvvInput, CVV_NOT_ENROLLED_CARD, cvvValidProxy, () => {
      instance.tokenize(options, (tokenizationInstance: any, tokenizationError: any, result: any) => {
        expect(tokenizationError).toBeNull();
        expect(tokenizationInstance).toBe(instance);
        expect(result.token).toEqual('4111111111111111');
        expect(result.threeDSError).toBeUndefined('threeDSError is defined');
        setTimeout(done, 1);
      });
    });
  });

  it('should result in payment token when shipping address fields with max length are passed', (done: DoneFn) => {
    const options = {
      vault: {
        shippingAddress: {
          street: 'xkTuMaSsUTzImJ8C0hTJZIUnSg0NK86uxDJXkTHz8wy37TvUOD',
          street2: 'xkTuMaSsUTzImJ8C0hTJZIUnSg0NK86uxDJXkTHz8wy37TvUOD',
          city: 'IwnFbFdF2txLzSNsndrX4IhbqAX3FgUHZIfLB2NT',
          country: 'US',
          zip: 'Sr8bLGKRbs',
          state: 'IwnFbFdF2txLzSNsndrX4IhbqAX3FgUHZIfLB2NT',
          shipMethod: 'S',
        },
      },
    };
    enterValue(cvvInput, CVV_NOT_ENROLLED_CARD, cvvValidProxy, () => {
      instance.tokenize(options, (tokenizationInstance: any, tokenizationError: any, result: any) => {
        expect(tokenizationError).toBeNull();
        expect(tokenizationInstance).toBe(instance);
        expect(result.token).toEqual('4111111111111111');
        expect(result.threeDSError).toBeUndefined('threeDSError is defined');
        setTimeout(done, 1);
      });
    });
  });

  it('should throw 9034 for passig threeDs amount 0 and using 3DS V1', (done: DoneFn) => {
    const threeDsDetails = JSON.parse(JSON.stringify(THREE_DS_DETAILS));
    threeDsDetails.amount = 0;
    const options = {
      threeDS: threeDsDetails,
    };
    enterValue(cvvInput, CVV_NOT_ENROLLED_CARD, cvvValidProxy, () => {
      instance.tokenize(options, (tokenizationInstance: any, tokenizationError: any) => {
        matchError(tokenizationError, '9034', 'ThreeDS amount should be number.');
        setTimeout(done, 1);
      });
    });
  });

  it('should result in payment token when threeDs amount 1 is passed and using 3DS V1', (done: DoneFn) => {
    const threeDsDetails = JSON.parse(JSON.stringify(THREE_DS_DETAILS));
    threeDsDetails.amount = 1;
    const options = {
      threeDS: threeDsDetails,
    };
    enterValue(cvvInput, CVV_NOT_ENROLLED_CARD, cvvValidProxy, () => {
      instance.tokenize(options, (tokenizationInstance: any, tokenizationError: any, result: any) => {
        expect(tokenizationError).toBeNull();
        expect(tokenizationInstance).toBe(instance);
        expect(result.token).toEqual('4111111111111111');
        expect(result.threeDSError).toBeUndefined('threeDSError is defined');
        setTimeout(done, 1);
      });
    });
  });

  it('should result in payment token when threeDs amount 0 is passed and using 3DS V2', (done: DoneFn) => {
    const options = JSON.parse(JSON.stringify(OPTIONS_WITH_THREE_DS_V2));
    options.threeDS.amount = 0;
    options.threeDS.accountId = ACCOUNT_ID_3DS_V2_ENABLED_MASTERCARD;
    enterValue(cvvInput, CVV_NOT_ENROLLED_CARD, cvvValidProxy, () => {
      instance.tokenize(options, (tokenizationInstance: any, tokenizationError: any, result: any) => {
        expect(tokenizationError).toBeNull();
        expect(tokenizationInstance).toBe(instance);
        expect(result.token).toEqual('4111111111111111');
        expect(result.threeDSError).toBeUndefined('threeDSError is defined');
        setTimeout(done, 1);
      });
    });
  });

  it('should be locked until result callback is invoked', (done: DoneFn) => {
    enterValue(cvvInput, '123', cvvValidProxy, () => {
      instance.tokenize((tokenizationInstance: any, tokenizationError: any, result: any) => {
        expect(tokenizationError).toBeNull();
        expect(tokenizationInstance).toBe(instance);
        expect(result.token).toEqual('4111111111111111');
        expect(result.threeDSError).toBeUndefined('threeDSError is defined');
        setTimeout(done, 1);
      });
      instance.tokenize(() => {
        setTimeout(done.fail, 1);
      });
    });
  });
});

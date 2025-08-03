import { ThreeDSv2Options, ThreeDSv2Validation } from 'component-lib/3-d-secure-v2/three-ds-v2-validation';

describe('3DS V2 Validation', () => {
  const emptyFunc = (): void => {
    /* empty */
  };
  const stringLengthOver240 = `lengthover240lengthover240lengthover240lengthover240lengthover240lengthover240lengthover240
     lengthover240lengthover240lengthover240lengthover240lengthover240lengthover240lengthover240
     lengthover240lengthover240lengthover240lengthover240lengthover240`;

  const stringLengthOver40 = 'lengthover240lengthover240lengthover240le';

  for (const value of new Array<any>(false, true, undefined)) {
    it(`should not report error for valid useThreeDSecureVersion2 ${JSON.stringify(value)}.`, () => {
      const threeDsOptions: ThreeDSv2Options = { useThreeDSecureVersion2: value };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error).toBeUndefined();
    });
  }

  it('should not report error for valid authentication purpose PAYMENT_TRANSACTION.', () => {
    const threeDsOptions: ThreeDSv2Options = {
      authenticationPurpose: 'PAYMENT_TRANSACTION',
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  it('should not report error for valid authentication purpose INSTALMENT_TRANSACTION.', () => {
    const threeDsOptions: ThreeDSv2Options = {
      authenticationPurpose: 'INSTALMENT_TRANSACTION',
      maxAuthorizationsForInstalmentPayment: 5,
      billingCycle: {
        endDate: '2019-12-31',
        frequency: 9999,
      },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  it('should not report error for optional authentication purpose.', () => {
    const threeDsOptions: ThreeDSv2Options = {
      maxAuthorizationsForInstalmentPayment: 5,
      billingCycle: {
        endDate: '2019-12-31',
        frequency: 9999,
      },
    };

    const errors = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(errors).toBeUndefined();
  });

  for (const value of new Array<any>('2007-05-19', '2003-12-06', '0001-01-01', '9999-12-31')) {
    it(`should not report error for valid date ${value}.`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        authenticationPurpose: 'INSTALMENT_TRANSACTION',
        maxAuthorizationsForInstalmentPayment: 5,
        billingCycle: {
          endDate: value,
          frequency: 9999,
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error).toBeUndefined();
    });
  }

  for (const value of new Array<any>(emptyFunc, [], {}, '', '0', 7)) {
    it(`should fail if ${typeof value} (${value}) is provided for useThreeDSecureVersion2`, () => {
      const threeDsOptions = {
        useThreeDSecureVersion2: value,
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.useThreeDSecureVersion2.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.useThreeDSecureVersion2');
      expect(error.fieldErrors[0].message).toBe('should be a valid boolean');
    });
  }

  for (const value of new Array<any>(emptyFunc, false, '', '0', 7)) {
    it(`should fail if ${typeof value} (${value}) is provided to ThreeDSv2Validation.validateOptions`, () => {
      const error = ThreeDSv2Validation.validateOptions(value);
      expect(error.code).toBe('9050');
    });
  }

  for (const value of new Array<any>(emptyFunc, false, 'invalid purpose', '', '0', 7, [])) {
    it(`should create error for invalid authentication purpose: ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        authenticationPurpose: value,
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.authenticationPurpose.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.authenticationPurpose');
      expect(error.fieldErrors[0].message).toBe(
        "doesn't match any of the predefined values "
          + `(possible: INSTALMENT_TRANSACTION, PAYMENT_TRANSACTION; actual: ${value})`,
      );
    });
  }

  it('should create error for required maxAuthorizationsForInstalmentPayment', () => {
    const threeDsOptions: ThreeDSv2Options = {
      authenticationPurpose: 'INSTALMENT_TRANSACTION',
      billingCycle: {
        endDate: '2019-12-31',
        frequency: 9999,
      },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error.code).toBe('9003');
    expect(error.detailedMessage).toBe('Invalid fields: threeDS.maxAuthorizationsForInstalmentPayment.');
    expect(error.fieldErrors).toBeDefined();
    expect(error.fieldErrors.length).toBe(1);
    expect(error.fieldErrors[0].field).toBe('threeDS.maxAuthorizationsForInstalmentPayment');
    expect(error.fieldErrors[0].message).toBe('required when authenticationPurpose is INSTALMENT_TRANSACTION');
  });

  for (const value of new Array<any>(emptyFunc, false, 'invalid purpose', '', '0', 0, 1000, [])) {
    it(`should create error for invalid maxAuthorizationsForInstalmentPayment ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        authenticationPurpose: 'PAYMENT_TRANSACTION',
        maxAuthorizationsForInstalmentPayment: value,
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.maxAuthorizationsForInstalmentPayment.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.maxAuthorizationsForInstalmentPayment');
      expect(error.fieldErrors[0].message).toBe('has to be a number between 1 and 999');
    });
  }

  it('should create error for required billingCycle', () => {
    const threeDsOptions: ThreeDSv2Options = {
      authenticationPurpose: 'INSTALMENT_TRANSACTION',
      maxAuthorizationsForInstalmentPayment: 5,
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error.code).toBe('9003');
    expect(error.detailedMessage).toBe('Invalid fields: threeDS.billingCycle.');
    expect(error.fieldErrors).toBeDefined();
    expect(error.fieldErrors.length).toBe(1);
    expect(error.fieldErrors[0].field).toBe('threeDS.billingCycle');
    expect(error.fieldErrors[0].message).toBe('required when authenticationPurpose is INSTALMENT_TRANSACTION');
  });

  for (const value of new Array<any>(emptyFunc, false, '', '0', 7, [])) {
    it(`should fail if ${typeof value} (${value}) is provided as a billingCycle`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        authenticationPurpose: 'INSTALMENT_TRANSACTION',
        maxAuthorizationsForInstalmentPayment: 5,
      };
      threeDsOptions.billingCycle = value;

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.billingCycle.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.billingCycle');
      expect(error.fieldErrors[0].message).toBe('required when authenticationPurpose is INSTALMENT_TRANSACTION');
    });
  }

  for (const value of new Array<any>(
    emptyFunc,
    false,
    '2019-12-99',
    '2019-99-01',
    '01 Jan 1970 00:00:00 GMT',
    '2019-01-01T00:00:00.000Z',
    '2019-01-01T00:00:00.000+00:00',
    '23/25/2014',
    '2014-25-23',
    '10 06 2014',
    '201-12-31',
    '2019-12-99',
    '0',
    7,
    [],
  )) {
    it(`should create error for purpose INSTALMENT_TRANSACTION and invalid billingCycle.endDate ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        authenticationPurpose: 'INSTALMENT_TRANSACTION',
        maxAuthorizationsForInstalmentPayment: 5,
        billingCycle: {
          endDate: value,
          frequency: 56,
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.billingCycle.endDate.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.billingCycle.endDate');
      expect(error.fieldErrors[0].message).toBe('should be a valid ISO 8601 date format YYYY-MM-DD');
    });
  }

  for (const value of new Array<any>(null, undefined, emptyFunc, false, '', '0', -1, 10000, [])) {
    it(`should create error for purpose INSTALMENT_TRANSACTION and invalid billingCycle.frequency ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        authenticationPurpose: 'INSTALMENT_TRANSACTION',
        maxAuthorizationsForInstalmentPayment: 5,
        billingCycle: {
          endDate: '2019-12-31',
          frequency: value,
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.billingCycle.frequency.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.billingCycle.frequency');
      expect(error.fieldErrors[0].message).toBe('has to be a number between 0 and 9999');
    });
  }

  for (const value of new Array<any>(
    emptyFunc,
    false,
    '2019-12-99',
    '2019-99-01',
    '01 Jan 1970 00:00:00 GMT',
    '2019-01-01T00:00:00.000Z',
    '2019-01-01T00:00:00.000+00:00',
    '23/25/2014',
    '2014-25-23',
    '10 06 2014',
    '201-12-31',
    '2019-12-99',
    '0',
    7,
    [],
  )) {
    it(`should create error for purpose PAYMENT_TRANSACTION and invalid billingCycle.endDate ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        authenticationPurpose: 'PAYMENT_TRANSACTION',
        billingCycle: {
          endDate: value,
          frequency: 9999,
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.billingCycle.endDate.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.billingCycle.endDate');
      expect(error.fieldErrors[0].message).toBe('should be a valid ISO 8601 date format YYYY-MM-DD');
    });
  }

  for (const value of new Array<any>(emptyFunc, false, '', '0', -1, 10000, [])) {
    it(`should create error for purpose PAYMENT_TRANSACTION and invalid billingCycle.frequency ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        authenticationPurpose: 'PAYMENT_TRANSACTION',
        billingCycle: {
          endDate: '2019-12-31',
          frequency: value,
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.billingCycle.frequency.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.billingCycle.frequency');
      expect(error.fieldErrors[0].message).toBe('has to be a number between 0 and 9999');
    });
  }

  it('should not report error for valid electronic delivery email.', () => {
    const threeDsOptions: ThreeDSv2Options = {
      electronicDelivery: { email: 'john.doe@paysafe.com' },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(emptyFunc, stringLengthOver240, {}, false, '', '0', 0, 10000, [])) {
    it(`should create error for electronic delivery email ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = { electronicDelivery: { email: value } };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.electronicDelivery.email.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.electronicDelivery.email');
      expect(error.fieldErrors[0].message).toBe('should be a valid email');
    });
  }

  it('should not report error for valid electronic delivery flag.', () => {
    const threeDsOptions: ThreeDSv2Options = { electronicDelivery: { isElectronicDelivery: true } };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(emptyFunc, [], {}, '', '0', 7)) {
    it(`should create error for electronic delivery flag ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        electronicDelivery: { isElectronicDelivery: value },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.electronicDelivery.isElectronicDelivery.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.electronicDelivery.isElectronicDelivery');
      expect(error.fieldErrors[0].message).toBe('should be a valid boolean');
    });
  }

  it('should not report error for valid profile email.', () => {
    const threeDsOptions: ThreeDSv2Options = { profile: { email: 'john.doe@paysafe.com' } };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(emptyFunc, stringLengthOver240, {}, false, '', '0', 0, 10000, [])) {
    it(`should create error for profile email ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = { profile: { email: value } };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.profile.email.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.profile.email');
      expect(error.fieldErrors[0].message).toBe('should be a valid email');
    });
  }

  it('should not report error for valid profile cell phone.', () => {
    const threeDsOptions: ThreeDSv2Options = { profile: { cellPhone: '+154657854697' } };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(emptyFunc, stringLengthOver40, {}, false, 0, 10000, [])) {
    it(`should create error for profile cell phone ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = { profile: { cellPhone: value } };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.profile.cellPhone.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.profile.cellPhone');
      expect(error.fieldErrors[0].message).toBe('size must be between 0 and 40');
    });
  }

  it('should not report error for valid profile phone.', () => {
    const threeDsOptions: ThreeDSv2Options = { profile: { phone: '+154657854697' } };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(emptyFunc, stringLengthOver40, {}, false, 0, 10000, [])) {
    it(`should create error for profile phone ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = { profile: { phone: value } };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.profile.phone.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.profile.phone');
      expect(error.fieldErrors[0].message).toBe('size must be between 0 and 40');
    });
  }

  for (const value of new Array<any>('PAYMENT', 'NON_PAYMENT')) {
    it(`should not report error for valid message category ${value}.`, () => {
      const threeDsOptions: ThreeDSv2Options = { messageCategory: value };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error).toBeUndefined();
    });
  }

  for (const value of new Array<any>(emptyFunc, false, 'invalid message', '', '0', 7, [])) {
    it(`should create error for invalid message category: ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = { messageCategory: value };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.messageCategory.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.messageCategory');
      expect(error.fieldErrors[0].message).toBe(
        `doesn't match any of the predefined values (possible: PAYMENT, NON_PAYMENT; actual: ${value})`,
      );
    });
  }

  for (const value of new Array<any>('NO_PREFERENCE', 'CHALLENGE_REQUESTED', 'CHALLENGE_MANDATED')) {
    it(`should not report error for valid requestor challenge preference ${value}.`, () => {
      const threeDsOptions: ThreeDSv2Options = { requestorChallengePreference: value };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error).toBeUndefined();
    });
  }

  for (const value of new Array<any>(emptyFunc, false, 'invalid requestor', '', '0', 7, [])) {
    it(`should create error for invalid requestor challenge preference: ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = { requestorChallengePreference: value };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.requestorChallengePreference.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.requestorChallengePreference');
      expect(error.fieldErrors[0].message).toBe(
        "doesn't match any of the predefined values (possible: NO_PREFERENCE, "
          + `CHALLENGE_REQUESTED, CHALLENGE_MANDATED; actual: ${value})`,
      );
    });
  }

  for (const value of new Array<any>(
    'GOODS_OR_SERVICE_PURCHASE',
    'CHECK_ACCEPTANCE',
    'ACCOUNT_FUNDING',
    'QUASI_CASH_TRANSACTION',
    'PREPAID_ACTIVATION',
  )) {
    it(`should not report error for valid transaction intent ${value}.`, () => {
      const threeDsOptions: ThreeDSv2Options = { transactionIntent: value };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error).toBeUndefined();
    });
  }

  for (const value of new Array<any>(emptyFunc, false, 'invalid transaction intent', '', '0', 7, [])) {
    it(`should create error for invalid requestor challenge preference: ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = { transactionIntent: value };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.transactionIntent.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.transactionIntent');
      expect(error.fieldErrors[0].message).toBe(
        "doesn't match any of the predefined values (possible: "
          + 'GOODS_OR_SERVICE_PURCHASE, CHECK_ACCEPTANCE, ACCOUNT_FUNDING, QUASI_CASH_TRANSACTION, PREPAID_ACTIVATION; '
          + `actual: ${value})`,
      );
    });
  }

  it('should not report error for valid initial purchase time.', () => {
    const threeDsOptions: ThreeDSv2Options = { initialPurchaseTime: '2019-01-01T01:01:01Z' };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(emptyFunc, false, 'invalid initial purchase time', '', 7, [])) {
    it(`should create error for invalid initial purchase time: ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = { initialPurchaseTime: value };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.initialPurchaseTime.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.initialPurchaseTime');
      expect(error.fieldErrors[0].message).toBe(
        'should be a valid ISO 8601 date time format, i.e., YYYY-MM-DDTHH:MM:SSZ',
      );
    });
  }

  it('should create error for required initialPurchaseTime', () => {
    const threeDsOptions: ThreeDSv2Options = {
      authenticationPurpose: 'INSTALMENT_TRANSACTION',
      maxAuthorizationsForInstalmentPayment: 5,
      billingCycle: {
        endDate: '2019-12-31',
        frequency: 9999,
      },
      messageCategory: 'NON_PAYMENT',
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error.code).toBe('9003');
    expect(error.detailedMessage).toBe('Invalid fields: threeDS.initialPurchaseTime.');
    expect(error.fieldErrors).toBeDefined();
    expect(error.fieldErrors.length).toBe(1);
    expect(error.fieldErrors[0].field).toBe('threeDS.initialPurchaseTime');
    expect(error.fieldErrors[0].message).toBe(
      'required when authenticationPurpose is INSTALMENT_TRANSACTION and messageCategory is NON_PAYMENT',
    );
  });

  it('should not report error for required and valid initial purchase time.', () => {
    const threeDsOptions: ThreeDSv2Options = {
      initialPurchaseTime: '2019-01-01T01:01:01Z',
      authenticationPurpose: 'INSTALMENT_TRANSACTION',
      maxAuthorizationsForInstalmentPayment: 5,
      billingCycle: {
        endDate: '2019-12-31',
        frequency: 9999,
      },
      messageCategory: 'NON_PAYMENT',
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(
    emptyFunc,
    false,
    '2019-12-99',
    '2019-99-01',
    '01 Jan 1970 00:00:00 GMT',
    '2019-01-01T00:00:00.000Z',
    '2019-01-01T00:00:00.000+00:00',
    '23/25/2014',
    '2014-25-23',
    '10 06 2014',
    '201-12-31',
    '2019-12-99',
    '0',
    7,
    [],
  )) {
    it(`should create error for invalid orderItemDetails.preOrderItemAvailabilityDate ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        orderItemDetails: { preOrderItemAvailabilityDate: value },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.orderItemDetails.preOrderItemAvailabilityDate.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.orderItemDetails.preOrderItemAvailabilityDate');
      expect(error.fieldErrors[0].message).toBe('should be a valid ISO 8601 date format YYYY-MM-DD');
    });
  }

  it('should not report error for valid orderItemDetails.preOrderItemAvailabilityDate.', () => {
    const threeDsOptions: ThreeDSv2Options = {
      orderItemDetails: { preOrderItemAvailabilityDate: '2019-01-01' },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>('MERCHANDISE_AVAILABLE', 'FUTURE_AVAILABILITY')) {
    it(`should not report error for valid preOrderPurchaseIndicator ${value}.`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        orderItemDetails: { preOrderPurchaseIndicator: value },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error).toBeUndefined();
    });
  }

  for (const value of new Array<any>(emptyFunc, false, 'invalid pre order indicator', '', '0', 7, [])) {
    it(`should create error for invalid preOrderPurchaseIndicator: ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        orderItemDetails: { preOrderPurchaseIndicator: value },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.orderItemDetails.preOrderPurchaseIndicator.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.orderItemDetails.preOrderPurchaseIndicator');
      expect(error.fieldErrors[0].message).toBe(
        "doesn't match any of the predefined values (possible: "
          + `MERCHANDISE_AVAILABLE, FUTURE_AVAILABILITY; actual: ${value})`,
      );
    });
  }

  for (const value of new Array<any>('FIRST_TIME_ORDER', 'REORDER')) {
    it(`should not report error for valid reorderItemsIndicator ${value}.`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        orderItemDetails: { reorderItemsIndicator: value },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error).toBeUndefined();
    });
  }

  for (const value of new Array<any>(emptyFunc, false, 'invalid reorderItemsIndicator', '', '0', 7, [])) {
    it(`should create error for invalid reorderItemsIndicator: ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        orderItemDetails: { reorderItemsIndicator: value },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.orderItemDetails.reorderItemsIndicator.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.orderItemDetails.reorderItemsIndicator');
      expect(error.fieldErrors[0].message).toBe(
        `doesn't match any of the predefined values (possible: FIRST_TIME_ORDER, REORDER; actual: ${value})`,
      );
    });
  }

  for (const value of new Array<any>(
    'SHIP_TO_BILLING_ADDRESS',
    'SHIP_TO_VERIFIED_ADDRESS',
    'SHIP_TO_DIFFERENT_ADDRESS',
    'SHIP_TO_STORE',
    'DIGITAL_GOODS',
    'TRAVEL_AND_EVENT_TICKETS',
    'OTHER',
  )) {
    it(`should not report error for valid shippingIndicator ${value}.`, () => {
      const threeDsOptions: ThreeDSv2Options = { orderItemDetails: { shippingIndicator: value } };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error).toBeUndefined();
    });
  }

  for (const value of new Array<any>(emptyFunc, false, 'invalid shippingIndicator', '', '0', 7, [])) {
    it(`should create error for invalid reorderItemsIndicator: ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = { orderItemDetails: { shippingIndicator: value } };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.orderItemDetails.shippingIndicator.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.orderItemDetails.shippingIndicator');
      expect(error.fieldErrors[0].message).toBe(
        "doesn't match any of the predefined values (possible: "
          + 'SHIP_TO_BILLING_ADDRESS, SHIP_TO_VERIFIED_ADDRESS, SHIP_TO_DIFFERENT_ADDRESS, SHIP_TO_STORE, DIGITAL_GOODS, '
          + `TRAVEL_AND_EVENT_TICKETS, OTHER; actual: ${value})`,
      );
    });
  }

  for (const value of new Array<any>(emptyFunc, false, 'invalid gift amount', '', '0', -1, 100000000000, [])) {
    it(`should create error for invalid purchasedGiftCardDetails.amount ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = { purchasedGiftCardDetails: { amount: value } };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.purchasedGiftCardDetails.amount.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.purchasedGiftCardDetails.amount');
      expect(error.fieldErrors[0].message).toBe('has to be a number between 0 and 99999999999');
    });
  }

  it('should not report error for valid purchasedGiftCardDetails.amount.', () => {
    const threeDsOptions: ThreeDSv2Options = { purchasedGiftCardDetails: { amount: 99999999999 } };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(emptyFunc, false, 'invalid gift count', '', '0', -1, 100, [])) {
    it(`should create error for invalid purchasedGiftCardDetails.count ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = { purchasedGiftCardDetails: { count: value } };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.purchasedGiftCardDetails.count.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.purchasedGiftCardDetails.count');
      expect(error.fieldErrors[0].message).toBe('has to be a number between 0 and 99');
    });
  }

  it('should not report error for valid purchasedGiftCardDetails.count.', () => {
    const threeDsOptions: ThreeDSv2Options = { purchasedGiftCardDetails: { count: 99 } };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(emptyFunc, false, 'invalid gift currency', '', '0', 0, 100, [])) {
    it(`should create error for invalid purchasedGiftCardDetails.amount ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = { purchasedGiftCardDetails: { currency: value } };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.purchasedGiftCardDetails.currency.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.purchasedGiftCardDetails.currency');
      expect(error.fieldErrors[0].message).toBe('should be a valid currency');
    });
  }

  it('should not report error for valid purchasedGiftCardDetails.count.', () => {
    const threeDsOptions: ThreeDSv2Options = { purchasedGiftCardDetails: { currency: 'EUR' } };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>({}, undefined, null)) {
    it(`should not create error for valid profile ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = { profile: value };
      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);
      expect(error).toBeUndefined();
    });
  }

  for (const value of new Array<any>('test', 1, [])) {
    it(`should create error for invalid profile ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = { profile: value };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.profile.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.profile');
      expect(error.fieldErrors[0].message).toBe('should be object');
    });
  }

  for (const value of new Array<any>({}, undefined, null)) {
    it(`should not create error for valid orderItemDetails ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = { orderItemDetails: value };
      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);
      expect(error).toBeUndefined();
    });
  }

  for (const value of new Array<any>('test', 1, [])) {
    it(`should create error for invalid orderItemDetails ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = { orderItemDetails: value };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.orderItemDetails.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.orderItemDetails');
      expect(error.fieldErrors[0].message).toBe('should be object');
    });
  }

  for (const value of new Array<any>({}, undefined, null)) {
    it(`should not create error for valid purchasedGiftCardDetails ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = { purchasedGiftCardDetails: value };
      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);
      expect(error).toBeUndefined();
    });
  }

  for (const value of new Array<any>('test', 1, [])) {
    it(`should create error for invalid purchasedGiftCardDetails ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = { purchasedGiftCardDetails: value };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.purchasedGiftCardDetails.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.purchasedGiftCardDetails');
      expect(error.fieldErrors[0].message).toBe('should be object');
    });
  }

  it('should create error with multiple field errors if there are multiple 3ds v2 invalid fields', () => {
    const threeDsOptions: ThreeDSv2Options = { purchasedGiftCardDetails: 'a' as any };
    threeDsOptions.orderItemDetails = 'b' as any;

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error.code).toBe('9003');
    expect(error.detailedMessage).toBe('Invalid fields: threeDS.orderItemDetails,threeDS.purchasedGiftCardDetails.');
    expect(error.fieldErrors).toBeDefined();
    expect(error.fieldErrors.length).toBe(2);
    expect(error.fieldErrors[0].field).toBe('threeDS.orderItemDetails');
    expect(error.fieldErrors[0].message).toBe('should be object');
    expect(error.fieldErrors[1].field).toBe('threeDS.purchasedGiftCardDetails');
    expect(error.fieldErrors[1].message).toBe('should be object');
  });
});

import { ThreeDSv2Options, ThreeDSv2Validation } from 'component-lib/3-d-secure-v2/three-ds-v2-validation';

describe('3DS V2 User Account Details Validation', () => {
  const emptyFunc = (): void => {
    /* empty */
  };

  for (const value of new Array<any>(null, undefined, {})) {
    it(`should not create error for valid userAccountDetails ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = { userAccountDetails: value };
      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);
      expect(error).toBeUndefined();
    });
  }

  for (const value of new Array<any>(() =>
    '', [], 777)) {
    it(`should create error for invalid userAccountDetails ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = { userAccountDetails: value };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails');
      expect(error.fieldErrors[0].message).toBe('should be object');
    });
  }

  it('should not report error for valid userAccountDetails.addCardAttemptsForLastDay.', () => {
    const threeDsOptions: ThreeDSv2Options = {
      userAccountDetails: { addCardAttemptsForLastDay: 999 },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(emptyFunc, false, 'invalid addCardAttemptsForLastDay', '', '0', -1, 1000, [])) {
    it(`should create error for invalid userAccountDetails.addCardAttemptsForLastDay ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: { addCardAttemptsForLastDay: value },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.addCardAttemptsForLastDay.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.addCardAttemptsForLastDay');
      expect(error.fieldErrors[0].message).toBe('must be greater than or equal to 0 and less than or equal to 999');
    });
  }

  it('should not report error for valid userAccountDetails.changedDate', () => {
    const threeDsOptions: ThreeDSv2Options = { userAccountDetails: { changedDate: '2019-01-01' } };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(emptyFunc, false, 'invalid changed date', '', 7, [])) {
    it(`should create error for invalid changedDate: ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = { userAccountDetails: { changedDate: value } };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.changedDate.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.changedDate');
      expect(error.fieldErrors[0].message).toBe('should be a valid ISO 8601 date format YYYY-MM-DD');
    });
  }

  for (const value of new Array<any>(
    'DURING_TRANSACTION',
    'LESS_THAN_THIRTY_DAYS',
    'THIRTY_TO_SIXTY_DAYS',
    'MORE_THAN_SIXTY_DAYS',
  )) {
    it(`should not report error for valid changedRange ${value}.`, () => {
      const threeDsOptions: ThreeDSv2Options = { userAccountDetails: { changedRange: value } };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error).toBeUndefined();
    });
  }

  for (const value of new Array<any>(emptyFunc, false, 'invalid changedRange', '', '0', 7, [])) {
    it(`should create error for invalid changedRange: ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = { userAccountDetails: { changedRange: value } };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.changedRange.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.changedRange');
      expect(error.fieldErrors[0].message).toBe(
        "doesn't match any of the predefined values (possible: "
          + `DURING_TRANSACTION, LESS_THAN_THIRTY_DAYS, THIRTY_TO_SIXTY_DAYS, MORE_THAN_SIXTY_DAYS; actual: ${value})`,
      );
    });
  }

  it('should not report error for valid userAccountDetails.createdDate', () => {
    const threeDsOptions: ThreeDSv2Options = { userAccountDetails: { createdDate: '2019-01-01' } };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(emptyFunc, false, 'invalid created date', '', 7, [])) {
    it(`should create error for invalid createdDate: ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = { userAccountDetails: { createdDate: value } };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.createdDate.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.createdDate');
      expect(error.fieldErrors[0].message).toBe('should be a valid ISO 8601 date format YYYY-MM-DD');
    });
  }

  for (const value of new Array<any>(
    'NO_ACCOUNT',
    'DURING_TRANSACTION',
    'LESS_THAN_THIRTY_DAYS',
    'THIRTY_TO_SIXTY_DAYS',
    'MORE_THAN_SIXTY_DAYS',
  )) {
    it(`should not report error for valid createdRange ${value}.`, () => {
      const threeDsOptions: ThreeDSv2Options = { userAccountDetails: { createdRange: value } };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error).toBeUndefined();
    });
  }

  for (const value of new Array<any>(emptyFunc, false, 'invalid createdRange', '', '0', 7, [])) {
    it(`should create error for invalid createdRange: ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = { userAccountDetails: { createdRange: value } };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.createdRange.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.createdRange');
      expect(error.fieldErrors[0].message).toBe(
        "doesn't match any of the predefined values (possible: "
          + `DURING_TRANSACTION, LESS_THAN_THIRTY_DAYS, THIRTY_TO_SIXTY_DAYS, MORE_THAN_SIXTY_DAYS; actual: ${value})`,
      );
    });
  }

  it('should not report error for valid userAccountDetails.passwordChangedDate', () => {
    const threeDsOptions: ThreeDSv2Options = {
      userAccountDetails: { passwordChangedDate: '2019-01-01' },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(emptyFunc, false, 'invalid passwordChangedDate', '', 7, [])) {
    it(`should create error for invalid passwordChangedDate: ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: { passwordChangedDate: value },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.passwordChangedDate.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.passwordChangedDate');
      expect(error.fieldErrors[0].message).toBe('should be a valid ISO 8601 date format YYYY-MM-DD');
    });
  }

  for (const value of new Array<any>(
    'NO_CHANGE',
    'DURING_TRANSACTION',
    'LESS_THAN_THIRTY_DAYS',
    'THIRTY_TO_SIXTY_DAYS',
    'MORE_THAN_SIXTY_DAYS',
  )) {
    it(`should not report error for valid passwordChangedRange ${value}.`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: { passwordChangedRange: value },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error).toBeUndefined();
    });
  }

  for (const value of new Array<any>(emptyFunc, false, 'invalid passwordChangedRange', '', '0', 7, [])) {
    it(`should create error for invalid passwordChangedRange: ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: { passwordChangedRange: value },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.passwordChangedRange.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.passwordChangedRange');
      expect(error.fieldErrors[0].message).toBe(
        "doesn't match any of the predefined values (possible: NO_CHANGE, "
          + `DURING_TRANSACTION, LESS_THAN_THIRTY_DAYS, THIRTY_TO_SIXTY_DAYS, MORE_THAN_SIXTY_DAYS; actual: ${value})`,
      );
    });
  }

  it('should not report error for valid userAccountDetails.totalPurchasesSixMonthCount.', () => {
    const threeDsOptions: ThreeDSv2Options = {
      userAccountDetails: { totalPurchasesSixMonthCount: 9999 },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(emptyFunc, false, 'invalid totalPurchasesSixMonthCount', '', '0', -1, 10000, [])) {
    it(`should create error for invalid userAccountDetails.totalPurchasesSixMonthCount ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: { totalPurchasesSixMonthCount: value },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.totalPurchasesSixMonthCount.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.totalPurchasesSixMonthCount');
      expect(error.fieldErrors[0].message).toBe('must be greater than or equal to 0 and less than or equal to 9999');
    });
  }

  it('should not report error for valid userAccountDetails.transactionCountForPreviousDay.', () => {
    const threeDsOptions: ThreeDSv2Options = {
      userAccountDetails: { transactionCountForPreviousDay: 999 },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(
    emptyFunc,
    false,
    'invalid transactionCountForPreviousDay',
    '',
    '0',
    -1,
    1000,
    [],
  )) {
    it(`should create error for invalid userAccountDetails.transactionCountForPreviousDay ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: { transactionCountForPreviousDay: value },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.transactionCountForPreviousDay.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.transactionCountForPreviousDay');
      expect(error.fieldErrors[0].message).toBe('must be greater than or equal to 0 and less than or equal to 999');
    });
  }

  it('should not report error for valid userAccountDetails.transactionCountForPreviousYear.', () => {
    const threeDsOptions: ThreeDSv2Options = {
      userAccountDetails: { transactionCountForPreviousYear: 999 },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(
    emptyFunc,
    false,
    'invalid transactionCountForPreviousYear',
    '',
    '0',
    -1,
    1000,
    [],
  )) {
    it(`should create error for invalid userAccountDetails.transactionCountForPreviousYear ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: { transactionCountForPreviousYear: value },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.transactionCountForPreviousYear.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.transactionCountForPreviousYear');
      expect(error.fieldErrors[0].message).toBe('must be greater than or equal to 0 and less than or equal to 999');
    });
  }

  it('should not report error for valid userAccountDetails.suspiciousAccountActivity.', () => {
    const threeDsOptions: ThreeDSv2Options = {
      userAccountDetails: { suspiciousAccountActivity: true },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(emptyFunc, [], {}, '', '0', 7)) {
    it(`should create error for invalid userAccountDetails.suspiciousAccountActivity ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: { suspiciousAccountActivity: value },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.suspiciousAccountActivity.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.suspiciousAccountActivity');
      expect(error.fieldErrors[0].message).toBe('should be a valid boolean');
    });
  }

  it('should not report error for valid userAccountDetails.shippingDetailsUsage.initialUsageDate', () => {
    const threeDsOptions: ThreeDSv2Options = {
      userAccountDetails: {
        shippingDetailsUsage: {
          initialUsageDate: '2019-01-01',
        },
      },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(emptyFunc, false, 'invalid initialUsageDate', '', 7, [])) {
    it(`should create error for invalid userAccountDetails.shippingDetailsUsage.initialUsageDate: ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          shippingDetailsUsage: {
            initialUsageDate: value,
          },
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe(
        'Invalid fields: threeDS.userAccountDetails.shippingDetailsUsage.initialUsageDate.',
      );
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.shippingDetailsUsage.initialUsageDate');
      expect(error.fieldErrors[0].message).toBe('should be a valid ISO 8601 date format YYYY-MM-DD');
    });
  }

  for (const value of new Array<any>(
    'CURRENT_TRANSACTION',
    'LESS_THAN_THIRTY_DAYS',
    'THIRTY_TO_SIXTY_DAYS',
    'MORE_THAN_SIXTY_DAYS',
  )) {
    it(`should not report error for valid userAccountDetails.shippingDetailsUsage.initialUsageRange ${value}.`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          shippingDetailsUsage: {
            initialUsageRange: value,
          },
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error).toBeUndefined();
    });
  }

  for (const value of new Array<any>(emptyFunc, false, 'invalid initialUsageRange', '', '0', 7, [])) {
    it(`should create error for invalid passwordChangedRange: ${value}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          shippingDetailsUsage: {
            initialUsageRange: value,
          },
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe(
        'Invalid fields: threeDS.userAccountDetails.shippingDetailsUsage.initialUsageRange.',
      );
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.shippingDetailsUsage.initialUsageRange');
      expect(error.fieldErrors[0].message).toBe(
        "doesn't match any of the predefined values (possible: "
          + `CURRENT_TRANSACTION, LESS_THAN_THIRTY_DAYS, THIRTY_TO_SIXTY_DAYS, MORE_THAN_SIXTY_DAYS; actual: ${value})`,
      );
    });
  }

  it('should not report error for valid userAccountDetails.shippingDetailsUsage.cardHolderNameMatch.', () => {
    const threeDsOptions: ThreeDSv2Options = {
      userAccountDetails: {
        shippingDetailsUsage: {
          cardHolderNameMatch: true,
        },
      },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(emptyFunc, [], {}, '', '0', 7)) {
    it(`should create error for invalid cardHolderNameMatch ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          shippingDetailsUsage: {
            cardHolderNameMatch: value,
          },
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe(
        'Invalid fields: threeDS.userAccountDetails.shippingDetailsUsage.cardHolderNameMatch.',
      );
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.shippingDetailsUsage.cardHolderNameMatch');
      expect(error.fieldErrors[0].message).toBe('should be a valid boolean');
    });
  }

  it('should not report an error for a valid userAccountDetails.paymentAccountDetails', () => {
    const threeDsOptions: ThreeDSv2Options = {
      userAccountDetails: { paymentAccountDetails: {} },
    };
    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);
    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(() =>
    '', [], '0', 7)) {
    it(`should create error for invalid paymentAccountDetails ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          paymentAccountDetails: value,
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.paymentAccountDetails.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.paymentAccountDetails');
      expect(error.fieldErrors[0].message).toBe('should be object');
    });
  }

  for (const value of new Array<any>(
    'NO_ACCOUNT',
    'DURING_TRANSACTION',
    'LESS_THAN_THIRTY_DAYS',
    'THIRTY_TO_SIXTY_DAYS',
    'MORE_THAN_SIXTY_DAYS',
  )) {
    it(`should not create error for a valid paymentAccountDetails.createdRange ${JSON.stringify(value)}.`, () => {
      const threeDsOption: ThreeDSv2Options = {
        userAccountDetails: {
          paymentAccountDetails: {
            createdRange: value,
          },
        },
      };
      const error = ThreeDSv2Validation.validateOptions(threeDsOption);
      expect(error).toBeUndefined();
    });
  }

  for (const value of new Array<any>(() =>
    '', [], '0', 7)) {
    it(`should create error for invalid paymentAccountDetails ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          paymentAccountDetails: {
            createdRange: value,
          },
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe(
        'Invalid fields: threeDS.userAccountDetails.paymentAccountDetails.createdRange.',
      );
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.paymentAccountDetails.createdRange');
      expect(error.fieldErrors[0].message).toBe(
        "doesn't match any of the predefined values (possible: NO_ACCOUNT, "
          + `DURING_TRANSACTION, LESS_THAN_THIRTY_DAYS, THIRTY_TO_SIXTY_DAYS, MORE_THAN_SIXTY_DAYS; actual: ${value})`,
      );
    });
  }

  it('should not create error for a valid paymentAccountDetails.createdDate.', () => {
    const threeDsOption: ThreeDSv2Options = {
      userAccountDetails: {
        paymentAccountDetails: {
          createdDate: '2010-01-01',
        },
      },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOption);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(() =>
    '', [], '0', 7)) {
    it(`should create error for invalid paymentAccountDetails ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          paymentAccountDetails: {
            createdDate: value,
          },
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe(
        'Invalid fields: threeDS.userAccountDetails.paymentAccountDetails.createdDate.',
      );
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.paymentAccountDetails.createdDate');
      expect(error.fieldErrors[0].message).toBe('should be a valid ISO 8601 date format YYYY-MM-DD');
    });
  }

  for (const value of new Array<any>(() =>
    '', [], '0', 7)) {
    it(`should create error for invalid priorThreeDSAuthentication ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          priorThreeDSAuthentication: value,
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.priorThreeDSAuthentication.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.priorThreeDSAuthentication');
      expect(error.fieldErrors[0].message).toBe('should be object');
    });
  }

  it('should not create an error for a valid priorThreeDSAuthentication.', () => {
    const threeDsOptions: ThreeDSv2Options = {
      userAccountDetails: {
        priorThreeDSAuthentication: {},
      },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  it('should not create an error for a valid priorThreeDSAuthentication.data', () => {
    const threeDsOptions: ThreeDSv2Options = {
      userAccountDetails: {
        priorThreeDSAuthentication: {
          data: 'valid_data',
        },
      },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(() =>
    7, [], {})) {
    it(`should create an error for invalid priorThreeDSAuthentication.data ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          priorThreeDSAuthentication: {
            data: value,
          },
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.priorThreeDSAuthentication.data.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.priorThreeDSAuthentication.data');
      expect(error.fieldErrors[0].message).toBe('should be string with size must be between 0 and 2048');
    });
  }

  for (const value of new Array<any>(
    'FRICTIONLESS_AUTHENTICATION',
    'ACS_CHALLENGE',
    'AVS_VERIFIED',
    'OTHER_ISSUER_METHOD',
  )) {
    it('should not create an error for a valid priorThreeDSAuthentication.method', () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          priorThreeDSAuthentication: {
            method: value,
          },
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error).toBeUndefined();
    });
  }

  for (const value of new Array<any>(() =>
    7, [], {}, 'invalid_string')) {
    it(`should create an error for invalid priorThreeDSAuthentication.method value ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          priorThreeDSAuthentication: {
            method: value,
          },
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe(
        'Invalid fields: threeDS.userAccountDetails.priorThreeDSAuthentication.method.',
      );
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.priorThreeDSAuthentication.method');
      expect(error.fieldErrors[0].message).toBe(
        "doesn't match any of the predefined values (possible: "
          + `FRICTIONLESS_AUTHENTICATION, ACS_CHALLENGE, AVS_VERIFIED, OTHER_ISSUER_METHOD; actual: ${value})`,
      );
    });
  }

  it('should not create an error for a valid priorThreeDSAuthentication.id', () => {
    const threeDsOptions: ThreeDSv2Options = {
      userAccountDetails: {
        priorThreeDSAuthentication: {
          id: 'valid_id',
        },
      },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(() =>
    7, [], {}, 'string_longer_than_thirty_six_characters')) {
    it(`should create an error for invalid priorThreeDSAuthentication.id value ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          priorThreeDSAuthentication: {
            id: value,
          },
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.priorThreeDSAuthentication.id.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.priorThreeDSAuthentication.id');
      expect(error.fieldErrors[0].message).toBe('should be string with size must be between 0 and 36');
    });
  }

  it('should not create an error for a valid priorThreeDSAuthentication.time', () => {
    const threeDsOptions: ThreeDSv2Options = {
      userAccountDetails: {
        priorThreeDSAuthentication: {
          time: '2019-01-01T00:00:00Z',
        },
      },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(() =>
    7, [], {}, 'invalid_time')) {
    it(`should create an error for invalid priorThreeDSAuthentication.time value ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          priorThreeDSAuthentication: {
            time: value,
          },
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.priorThreeDSAuthentication.time.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.priorThreeDSAuthentication.time');
      expect(error.fieldErrors[0].message).toBe(
        'should be a valid ISO 8601 date time format, i.e., YYYY-MM-DDTHH:MM:SSZ',
      );
    });
  }

  it('should not create an error for a valid travelDetails.isAirTravel', () => {
    const threeDsOptions: ThreeDSv2Options = {
      userAccountDetails: {
        travelDetails: {
          isAirTravel: true,
        },
      },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(() =>
    7, [], {}, 'invalid_isAirTravel')) {
    it(`should create an error for invalid travelDetails.isAirTravel value ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          travelDetails: {
            isAirTravel: value,
          },
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.travelDetails.isAirTravel.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.travelDetails.isAirTravel');
      expect(error.fieldErrors[0].message).toBe('should be a valid boolean');
    });
  }

  it('should not create an error for a valid travelDetails.airlineCarrier', () => {
    const threeDsOptions: ThreeDSv2Options = {
      userAccountDetails: {
        travelDetails: {
          airlineCarrier: 'valid_airline_carrier',
        },
      },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(() =>
    7, [], {})) {
    it(`should create an error for invalid travelDetails.airlineCarrier value ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          travelDetails: {
            airlineCarrier: value,
          },
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.travelDetails.airlineCarrier.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.travelDetails.airlineCarrier');
      expect(error.fieldErrors[0].message).toBe('should be string with size must be between 0 and 256');
    });
  }

  it('should not create an error for a valid travelDetails.departureDate', () => {
    const threeDsOptions: ThreeDSv2Options = {
      userAccountDetails: {
        travelDetails: {
          departureDate: '2019-01-01',
        },
      },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(() =>
    7, [], {}, 'invalid_departureDate')) {
    it(`should create an error for invalid travelDetails.departureDate value ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          travelDetails: {
            departureDate: value,
          },
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.travelDetails.departureDate.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.travelDetails.departureDate');
      expect(error.fieldErrors[0].message).toBe('should be a valid ISO 8601 date format YYYY-MM-DD');
    });
  }

  it('should not create an error for a valid travelDetails.destination', () => {
    const threeDsOptions: ThreeDSv2Options = {
      userAccountDetails: {
        travelDetails: {
          destination: 'DEST',
        },
      },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(() =>
    7, [], {}, 'invalid_destination')) {
    it(`should create an error for invalid travelDetails.destination value ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          travelDetails: {
            destination: value,
          },
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.travelDetails.destination.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.travelDetails.destination');
      expect(error.fieldErrors[0].message).toBe('should be string with size must be between 0 and 5');
    });
  }

  it('should not create an error for a valid travelDetails.origin', () => {
    const threeDsOptions: ThreeDSv2Options = {
      userAccountDetails: {
        travelDetails: {
          origin: 'ORIG',
        },
      },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(() =>
    7, [], {}, 'invalid_origin')) {
    it(`should create an error for invalid travelDetails.origin value ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          travelDetails: {
            origin: value,
          },
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.travelDetails.origin.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.travelDetails.origin');
      expect(error.fieldErrors[0].message).toBe('should be string with size must be between 0 and 5');
    });
  }

  it('should not create an error for a valid travelDetails.passengerFirstName', () => {
    const threeDsOptions: ThreeDSv2Options = {
      userAccountDetails: {
        travelDetails: {
          passengerFirstName: 'John',
        },
      },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(() =>
    7, [], {})) {
    it(`should create an error for invalid travelDetails.passengerFirstName value ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          travelDetails: {
            passengerFirstName: value,
          },
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe(
        'Invalid fields: threeDS.userAccountDetails.travelDetails.passengerFirstName.',
      );
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.travelDetails.passengerFirstName');
      expect(error.fieldErrors[0].message).toBe('should be string with size must be between 0 and 99');
    });
  }

  it('should not create an error for a valid travelDetails.passengerLastName', () => {
    const threeDsOptions: ThreeDSv2Options = {
      userAccountDetails: {
        travelDetails: {
          passengerLastName: 'Smith',
        },
      },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(() =>
    7, [], {})) {
    it(`should create an error for invalid travelDetails.passengerLastName value ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          travelDetails: {
            passengerLastName: value,
          },
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.travelDetails.passengerLastName.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.travelDetails.passengerLastName');
      expect(error.fieldErrors[0].message).toBe('should be string with size must be between 0 and 99');
    });
  }

  for (const value of new Array<any>(
    'NO_LOGIN',
    'INTERNAL_CREDENTIALS',
    'FEDERATED_ID',
    'ISSUER_CREDENTIALS',
    'THIRD_PARTY_AUTHENTICATION',
    'FIDO_AUTHENTICATOR',
  )) {
    it('should not create an error for a valid userLogin.authenticationMethod', () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          userLogin: {
            authenticationMethod: value,
          },
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error).toBeUndefined();
    });
  }

  for (const value of new Array<any>(() =>
    7, [], {}, 'invalid_authentication_method')) {
    it(`should create an error for invalid userLogin.authenticationMethod value ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          userLogin: {
            authenticationMethod: value,
          },
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.userLogin.authenticationMethod.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.userLogin.authenticationMethod');
      expect(error.fieldErrors[0].message).toBe(
        "doesn't match any of the predefined values (possible: NO_LOGIN, "
          + 'INTERNAL_CREDENTIALS, FEDERATED_ID, ISSUER_CREDENTIALS, THIRD_PARTY_AUTHENTICATION, FIDO_AUTHENTICATOR; '
          + `actual: ${value})`,
      );
    });
  }

  it('should not create an error for a valid userLogin.data', () => {
    const threeDsOptions: ThreeDSv2Options = {
      userAccountDetails: {
        userLogin: {
          data: 'valid_data',
        },
      },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(() =>
    7, [], {})) {
    it(`should create an error for invalid userLogin.data value ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          userLogin: {
            data: value,
          },
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.userLogin.data.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.userLogin.data');
      expect(error.fieldErrors[0].message).toBe('should be string with size must be between 0 and 2048');
    });
  }

  it('should not create an error for a valid userLogin.time', () => {
    const threeDsOptions: ThreeDSv2Options = {
      userAccountDetails: {
        userLogin: {
          time: '2019-01-01T00:00:00Z',
        },
      },
    };

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error).toBeUndefined();
  });

  for (const value of new Array<any>(() =>
    7, [], {}, 'invalid_time')) {
    it(`should create an error for invalid userLogin.time value ${JSON.stringify(value)}`, () => {
      const threeDsOptions: ThreeDSv2Options = {
        userAccountDetails: {
          userLogin: {
            time: value,
          },
        },
      };

      const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

      expect(error.code).toBe('9003');
      expect(error.detailedMessage).toBe('Invalid fields: threeDS.userAccountDetails.userLogin.time.');
      expect(error.fieldErrors).toBeDefined();
      expect(error.fieldErrors.length).toBe(1);
      expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.userLogin.time');
      expect(error.fieldErrors[0].message).toBe(
        'should be a valid ISO 8601 date time format, i.e., YYYY-MM-DDTHH:MM:SSZ',
      );
    });
  }

  it('should create error with multiple fieldErrors if multiple invalid fields are passed', () => {
    const threeDsOptions: ThreeDSv2Options = {
      userAccountDetails: {
        userLogin: {
          time: 'a',
        },
      },
    };
    threeDsOptions.userAccountDetails.suspiciousAccountActivity = 'b' as any;

    const error = ThreeDSv2Validation.validateOptions(threeDsOptions);

    expect(error.code).toBe('9003');
    expect(error.detailedMessage).toBe(
      'Invalid fields: threeDS.userAccountDetails.suspiciousAccountActivity,'
        + 'threeDS.userAccountDetails.userLogin.time.',
    );
    expect(error.fieldErrors).toBeDefined();
    expect(error.fieldErrors.length).toBe(2);
    expect(error.fieldErrors[0].field).toBe('threeDS.userAccountDetails.suspiciousAccountActivity');
    expect(error.fieldErrors[0].message).toBe('should be a valid boolean');
    expect(error.fieldErrors[1].field).toBe('threeDS.userAccountDetails.userLogin.time');
    expect(error.fieldErrors[1].message).toBe(
      'should be a valid ISO 8601 date time format, i.e., YYYY-MM-DDTHH:MM:SSZ',
    );
  });
});

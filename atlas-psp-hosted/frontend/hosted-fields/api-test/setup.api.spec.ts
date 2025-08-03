import {
  createContainer,
  matchError,
  matchInvalidFieldsError,
  removeContainers,
} from '../api-component-util/test-util';

declare let paysafe: any;

describe('[API Test] Hosted Fields Setup.', () => {
  const API_KEY
    = 'aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNz'
    + 'Q4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh';
  let cardNumber: HTMLDivElement;
  let cvv: HTMLDivElement;
  let expiryDate: HTMLDivElement;
  let expiryMonth: HTMLDivElement;
  let expiryYear: HTMLDivElement;

  it('should setup iframes with default containers', (done: DoneFn) => {
    cardNumber = createContainer('paysafe', 'card-number');
    cvv = createContainer('paysafe', 'cvv');
    expiryDate = createContainer('paysafe', 'expiry-date');

    paysafe.fields.setup(API_KEY, (instance: any, error: any) => {
      expect(instance).toBeDefined();
      expect(error).toBeNull();
      expect(cardNumber.getElementsByTagName('iframe').length).toEqual(1);
      expect(cvv.getElementsByTagName('iframe').length).toEqual(1);
      expect(expiryDate.getElementsByTagName('iframe').length).toEqual(1);
      removeContainers(cardNumber, cvv, expiryDate);
      setTimeout(done, 1);
    });
  });

  it("shouldn't return value", () => {
    const returnValue = paysafe.fields.setup(
      'test',
      {
        fields: {
          cardNumber: { selector: '#cardNumber' },
          cvv: { selector: '#cvv' },
          expiryDate: { selector: '#expiryDate' },
        },
      },
      () => { /* empty function */ },
    );

    expect(returnValue).toBeUndefined();
  });

  describe('should throw error.', () => {
    it('for invalid number of arguments (1)', () => {
      try {
        paysafe.fields.setup();
        fail();
      } catch (error) {
        matchError(error, '9012', 'Invalid number of arguments.');
      }
    });

    it('for invalid number of arguments (4)', () => {
      try {
        paysafe.fields.setup(null, null, null, null);
        fail();
      } catch (error) {
        matchError(error, '9012', 'Invalid number of arguments.');
      }
    });

    it('if invalid callback parameter passed - {}', () => {
      let errorsCnt = 0;
      try {
        paysafe.fields.setup(API_KEY, {});
      } catch (error) {
        matchError(error, '9004', 'Callback should be function.');
        errorsCnt++;
      }

      try {
        paysafe.fields.setup(API_KEY, {}, {});
      } catch (error) {
        matchError(error, '9004', 'Callback should be function.');
        errorsCnt++;
      }

      expect(errorsCnt).toEqual(2);
    });
  });

  describe('should invoke callback with error.', () => {
    beforeEach(() => {
      cardNumber = createContainer('class', 'card-number');
      cvv = createContainer('class', 'cvv');
      expiryDate = createContainer('class', 'expiry-date');
      expiryMonth = createContainer('class', 'expiry-month');
      expiryYear = createContainer('class', 'expiry-year');
    });

    afterEach(() => {
      removeContainers(cardNumber, cvv, expiryDate, expiryMonth, expiryYear);
    });

    it('if invalid apiKey parameter passed - () => {}', (done: DoneFn) => {
      paysafe.fields.setup(
        () => { /* empty function */ },
        (instance: any, error: any) => {
          expect(instance).toBeNull();
          matchError(error, '9013', 'Invalid apiKey parameter.');
          setTimeout(done, 1);
        },
      );
    });

    it('if apiKey is invalid format - missing ":"', (done: DoneFn) => {
      const INVALID_API_KEY
        = 'aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGVCLXFhMi0wLTU4MThjN2RjLTAtMzAyYzAyMTQ'
        + 'yYTU1YjkzOWE3NDgxZDc0NmVmMjVjZmY5ZGVkNGNjYWExMmRjOWNlMDIxNDEzYzlmMTA3YWQ0MzQ1ZTdjYTg2NnU3';
      paysafe.fields.setup(INVALID_API_KEY, (instance: any, error: any) => {
        expect(instance).toBeNull();
        matchError(error, '9013', 'Invalid apiKey parameter.');
        setTimeout(done, 1);
      });
    });

    it("if number '1234' is passed as options parameter", (done: DoneFn) => {
      paysafe.fields.setup(API_KEY, 1234, (instance: any, error: any) => {
        matchError(error, '9015', 'Invalid options argument.');
        setTimeout(done, 1);
      });
    });

    it('if fields with wrong selectors are passed', (done: DoneFn) => {
      const optionsDate = {
        fields: {
          cardNumber: { selector: '.cXXard-number' },
          cvv: { selector: '.cXXvv' },
          expiryDate: { selector: '.eXXxpiry-date' },
        },
      };

      paysafe.fields.setup(API_KEY, optionsDate, (instance: any, error: any) => {
        matchError(error, '9023', 'No container element was found using card number selector.');
        setTimeout(done, 1);
      });
    });

    it('if no fields are passed and containers attributes are missing', (done: DoneFn) => {
      paysafe.fields.setup(API_KEY, {}, (instance: any, error: any) => {
        matchError(error, '9023', 'No container element was found using card number selector.');
        setTimeout(done, 1);
      });
    });

    it('if both expiryDate and expiryMonth and/or expiryYear are passed', (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: { selector: '.card-number' },
          cvv: { selector: '.cvv' },
          expiryDate: { selector: '.expiry-date' },
          expiryYear: { selector: '.expiry-year' },
          expiryMonth: { selector: '.expiry-month' },
        },
      };

      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        matchError(
          error,
          '9026',
          'Wrong expiry date field configuration! '
            + 'Either expiryDate or both expiryMonth and expiryYear should be set.',
        );
        setTimeout(done, 1);
      });
    });

    it('if multiple containers are found for selector', (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: { selector: 'div' },
        },
      };

      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        matchError(error, '9024', 'More than one container element was found using card number selector.');
        setTimeout(done, 1);
      });
    });

    it('if the same container is selected for more than one field', (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: { selector: '.cvv' },
          cvv: { selector: '.cvv' },
          expiryDate: { selector: '.expiry-date' },
        },
      };

      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        matchError(error, '9025', 'The same container was found for both cvv and card number.');
        setTimeout(done, 1);
      });
    });

    it("if invalid style is passed - 'abc'", (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: { selector: '.card-number' },
          cvv: { selector: '.cvv' },
          expiryDate: { selector: '.expiry-date' },
        },
        style: 'abc',
      };

      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        matchError(error, '9016', 'Invalid style options.');
        setTimeout(done, 1);
      });
    });

    it("if invalid style selector is passed - 'abc'", (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: { selector: '.card-number' },
          cvv: { selector: '.cvv' },
          expiryDate: { selector: '.expiry-date' },
        },
        style: {
          input: 'abc',
        },
      };

      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        matchError(error, '9021', 'CSS selector value for input is not an object.');
        setTimeout(done, 1);
      });
    });

    it("if invalid css property value is passed - '[]'", (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: { selector: '.card-number' },
          cvv: { selector: '.cvv' },
          expiryDate: { selector: '.expiry-date' },
        },
        style: {
          input: {
            color: [] as any,
          },
        },
      };

      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        matchError(error, '9022', 'The CSS property input.color should be string or number.');
        setTimeout(done, 1);
      });
    });

    const CUSTOM_ENVIRONMENT = { url: window.location.origin, assetsUrl: window.location.origin };
    ['TEST', 'LIVE', CUSTOM_ENVIRONMENT].forEach((validEnvironment) => {
      it(`if valid environment is passed then provide instance (${JSON.stringify(
        validEnvironment,
      )}`, (done: DoneFn) => {
        const passedOptions = {
          fields: {
            cardNumber: { selector: '.card-number' },
            cvv: { selector: '.cvv' },
            expiryDate: { selector: '.expiry-date' },
          },
          environment: validEnvironment,
        };

        paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
          expect(error).toBeNull();
          expect(instance).toBeDefined();
          setTimeout(done, 1);
        });
      });
    });

    it("if environment not string or object passed - '() => {}'", (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: { selector: '.card-number' },
          cvv: { selector: '.cvv' },
          expiryDate: { selector: '.expiry-date' },
        },
        environment: (): void => { /* empty function */ },
      };

      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        matchError(error, '9017', 'Environment options is not a string neither an object.');
        setTimeout(done, 1);
      });
    });

    it("if environment is not 'TEST' or 'LIVE'", (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: { selector: '.card-number' },
          cvv: { selector: '.cvv' },
          expiryDate: { selector: '.expiry-date' },
        },
        environment: 'invAlid',
      };

      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        matchError(
          error,
          '9018',
          'Environment doesn\'t match any of the predefined values (possible: TEST, LIVE; actual: invAlid).',
        );
        setTimeout(done, 1);
      });
    });

    it('if invalid environment.url passed - \'{}\'', (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: { selector: '.card-number' },
          cvv: { selector: '.cvv' },
          expiryDate: { selector: '.expiry-date' },
        },
        environment: {
          url: {},
        },
      };

      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        matchError(error, '9019', 'Environment url should be non empty string.');
        setTimeout(done, 1);
      });
    });

    it('if invalid environment.assertsUrl passed - \'{}\'', (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: { selector: '.card-number' },
          cvv: { selector: '.cvv' },
          expiryDate: { selector: '.expiry-date' },
        },
        environment: {
          url: 'http://localhost',
          assetsUrl: {},
        },
      };

      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        matchError(error, '9020', 'Environment assetsUrl should be non empty string.');
        setTimeout(done, 1);
      });
    });

    [-1, {}, (): void => { /* empty function */ }, 'asd'].forEach((timeout) => {
      it(`if initializationTimeout is - ${JSON.stringify(timeout)}`, (done: DoneFn) => {
        const passedOptions = {
          fields: {
            cardNumber: { selector: '.card-number' },
            cvv: { selector: '.cvv' },
            expiryDate: { selector: '.expiry-date' },
          },
          initializationTimeout: timeout,
        };

        paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
          matchError(error, '9082', 'initializationTimeout should be number greater than zero.');
          setTimeout(done, 1);
        });
      });
    });

    it('if custom initialization timeout is specified and the initialization does not complete on time', (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: { selector: '.card-number' },
          cvv: { selector: '.cvv' },
          expiryDate: { selector: '.expiry-date' },
        },
        environment: {
          url: window.location.origin,
          assetsUrl: 'http://invalid.url',
        },
        initializationTimeout: 1,
      };

      const startTime = new Date().getTime();
      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        const timeTaken = new Date().getTime() - startTime;
        expect(timeTaken).toBeLessThan(1000);
        matchError(error, '9028', 'Failed to initialize Paysafe.js iframes.');
        setTimeout(done, 1);
      });
    });

    it('if configuration is correct but iframes failed to initialize in 5 seconds', (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: { selector: '.card-number' },
          cvv: { selector: '.cvv' },
          expiryDate: { selector: '.expiry-date' },
        },
        environment: {
          url: window.location.origin,
          assetsUrl: 'http://invalid.url',
        },
      };

      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        matchError(error, '9028', 'Failed to initialize Paysafe.js iframes.');
        setTimeout(done, 1);
      });
    }, 6000);

    [10, [], (): void => { /* empty function */ }, 'asd'].forEach((optional) => {
      it(`if optional parameter is not boolean - ${optional}`, (done: DoneFn) => {
        const passedOptions = {
          fields: {
            cardNumber: { selector: '.card-number' },
            cvv: { selector: '.cvv', optional },
            expiryDate: { selector: '.expiry-date' },
          },
        };

        paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
          matchError(error, '9078', 'Invalid optional cvv parameter.');
          setTimeout(done, 1);
        });
      });
    });

    it('if optional parameter is in cardNumber field', (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: { selector: '.card-number', optional: true },
          cvv: { selector: '.cvv' },
          expiryDate: { selector: '.expiry-date' },
        },
      };

      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        matchError(error, '9079', 'card number cannot have optional parameter.');
        setTimeout(done, 1);
      });
    });

    it('if optional parameter is in expiryDate field', (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: { selector: '.card-number' },
          cvv: { selector: '.cvv' },
          expiryDate: { selector: '.expiry-date', optional: true },
        },
      };

      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        matchError(error, '9079', 'expiry date cannot have optional parameter.');
        setTimeout(done, 1);
      });
    });

    it('if optional parameter is in expiryMonth field', (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: { selector: '.card-number' },
          cvv: { selector: '.cvv' },
          expiryYear: { selector: '.expiry-year' },
          expiryMonth: { selector: '.expiry-month', optional: true },
        },
      };

      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        matchError(error, '9079', 'expiry month cannot have optional parameter.');
        setTimeout(done, 1);
      });
    });

    it('if optional parameter is in expiryYear field', (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: { selector: '.card-number' },
          cvv: { selector: '.cvv' },
          expiryYear: { selector: '.expiry-year', optional: true },
          expiryMonth: { selector: '.expiry-month' },
        },
      };

      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        matchError(error, '9079', 'expiry year cannot have optional parameter.');
        setTimeout(done, 1);
      });
    });

    [10, [], (): void => { /* empty function */ }, 'asd'].forEach((mask) => {
      it(`if mask parameter is not boolean - ${mask}`, (done: DoneFn) => {
        const passedOptions = {
          fields: {
            cardNumber: { selector: '.card-number' },
            cvv: { selector: '.cvv', mask },
            expiryDate: { selector: '.expiry-date' },
          },
        };

        paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
          matchInvalidFieldsError(error, [{ field: 'fields.cvv.mask', message: 'should be a valid boolean' }]);
          setTimeout(done, 1);
        });
      });
    });

    it('if mask parameter is in cardNumber field', (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: { selector: '.card-number', mask: true },
          cvv: { selector: '.cvv' },
          expiryDate: { selector: '.expiry-date' },
        },
      };

      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        matchError(error, '9079', 'card number cannot have mask parameter.');
        setTimeout(done, 1);
      });
    });

    it('if mask parameter is in expiryDate field', (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: { selector: '.card-number' },
          cvv: { selector: '.cvv' },
          expiryDate: { selector: '.expiry-date', mask: true },
        },
      };

      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        matchError(error, '9079', 'expiry date cannot have mask parameter.');
        setTimeout(done, 1);
      });
    });

    it('if mask parameter is in expiryMonth field', (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: { selector: '.card-number' },
          cvv: { selector: '.cvv' },
          expiryYear: { selector: '.expiry-year' },
          expiryMonth: { selector: '.expiry-month', mask: true },
        },
      };

      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        matchError(error, '9079', 'expiry month cannot have mask parameter.');
        setTimeout(done, 1);
      });
    });

    it('if mask parameter is in expiryYear field', (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: { selector: '.card-number' },
          cvv: { selector: '.cvv' },
          expiryYear: { selector: '.expiry-year', mask: true },
          expiryMonth: { selector: '.expiry-month' },
        },
      };

      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        matchError(error, '9079', 'expiry year cannot have mask parameter.');
        setTimeout(done, 1);
      });
    });
  });

  describe('should. ', () => {
    beforeEach(() => {
      cardNumber = createContainer('class', 'card-number');
      cvv = createContainer('class', 'cvv');
      expiryDate = createContainer('class', 'expiry-date');
    });

    afterEach(() => {
      removeContainers();
    });

    it("throw error if invalid separators is used '{}'", (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: {
            selector: '.card-number',
            separator: {},
          },
          cvv: { selector: '.cvv' },
          expiryDate: { selector: '.expiry-date' },
        },
      };
      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        matchError(error, '9030', 'Card number separator should be string.');
        setTimeout(done, 1);
      });
    });

    it('throw error if invalid separator is used - \'"someString"\'', (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: {
            selector: '.card-number',
            separator: 'someString',
          },
          cvv: { selector: '.cvv' },
          expiryDate: { selector: '.expiry-date' },
        },
      };
      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        matchError(error, '9031', 'Invalid card number separator.');
        setTimeout(done, 1);
      });
    });

    const validSeparators = ['-', ' ', '', null, undefined];
    validSeparators.forEach((validSeparator) => {
      it(`pass if valid separator is used - '${JSON.stringify(validSeparator)}'`, (done: DoneFn) => {
        const passedOptions = {
          fields: {
            cardNumber: {
              selector: '.card-number',
              separator: validSeparator,
            },
            cvv: { selector: '.cvv' },
            expiryDate: { selector: '.expiry-date' },
          },
        };
        paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
          expect(error).toBeNull();
          expect(instance).toBeDefined();
          setTimeout(done, 1);
        });
      });
    });

    it('throw error if selector is not specified on all fields', (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: {
            placeholder: 'Card number',
          },
          cvv: { selector: '.cvv' },
          expiryDate: { selector: '.expiry-date' },
        },
      };
      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        matchError(error, '9033', 'Selector should be set either on all fields or on none.');
        setTimeout(done, 1);
      });
    });

    it('if pass if optional parameter is valid', (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: { selector: '.card-number' },
          cvv: { selector: '.cvv', optional: true },
          expiryDate: { selector: '.expiry-date' },
        },
      };

      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        expect(error).toBeNull();
        expect(instance).toBeDefined();
        setTimeout(done, 1);
      });
    });

    it('if pass if mask parameter is valid', (done: DoneFn) => {
      const passedOptions = {
        fields: {
          cardNumber: { selector: '.card-number' },
          cvv: { selector: '.cvv', mask: true },
          expiryDate: { selector: '.expiry-date' },
        },
      };

      paysafe.fields.setup(API_KEY, passedOptions, (instance: any, error: any) => {
        expect(error).toBeNull();
        expect(instance).toBeDefined();
        setTimeout(done, 1);
      });
    });
  });
});

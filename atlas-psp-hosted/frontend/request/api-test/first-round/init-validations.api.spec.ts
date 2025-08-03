import { createError, matchError } from 'api-test/api-test-util';

declare let paysafe: any;

export function initValidationsDescribe(): void {
  describe('Paysafe Request init should throw error', () => {
    const API_KEY = 'T1QtMjA2OkItcDEtMC01ODUyOWM5NS0wLTMwMmMwMjE0MTdhMWY3'
      + 'NmJkOGU0NTQ5MWI0M2VkMWYzYTVmYzJmNGJhNzM5NmEzNTAyMTQxYzJlMjkyMzk4NTM3ZTljNDhmYmUwMThkNGYyZjM4ZDU2ZTQ2OWJl';
    const ALL_OPTIONS = {
      amount: 1232,
      currency: 'USD',
      country: 'US',
      environment: {
        url: `${document.location.protocol}//${document.location.host}`,
      },
      label: 'Label',
      requestShippingAddress: true,
      requestBillingAddress: true,
    };
    let options: any;

    beforeEach(() => {
      options = JSON.parse(JSON.stringify(ALL_OPTIONS));
    });

    it('if API key is undefined', (done: DoneFn) => {
      try {
        paysafe.request.init(undefined, options);
      } catch (error) {
        const expectedError = createError('9013', 'Invalid apiKey parameter.');
        matchError(error, expectedError);
        done();
      }
    });

    it('if options are undefined', (done: DoneFn) => {
      const expectedError = createError('9015', 'Invalid options argument.');
      testCreateFunctionValidation(undefined, expectedError, done);
    });

    it('if amount is string', (done: DoneFn) => {
      options.amount = '777';
      const expectedError = createError('9054', 'Invalid amount parameter.');
      testCreateFunctionValidation(options, expectedError, done);
    });

    it('if currency is invalid string', (done: DoneFn) => {
      options.currency = 'cad';
      const expectedError = createError('9055', 'Invalid currency parameter.');
      testCreateFunctionValidation(options, expectedError, done);
    });

    it('if country is function', (done: DoneFn) => {
      options.country = (): void => {
        fail("Shouln' have been invoked");
      };
      const expectedError = createError('9068', 'Invalid country parameter.');
      testCreateFunctionValidation(options, expectedError, done);
    });

    it('if environment is invalid - test', (done: DoneFn) => {
      options.environment = 'test';
      const expectedError = createError(
        '9018',
        "Environment doesn't match any of the predefined values (possible: TEST, LIVE; actual: test).",
      );
      testCreateFunctionValidation(options, expectedError, done);
    });

    it('if environment is function', (done: DoneFn) => {
      options.environment = (): void => {
        fail("Shouln' have been invoked");
      };
      const expectedError = createError('9017', 'Environment options is not a string neither an object.');
      testCreateFunctionValidation(options, expectedError, done);
    });

    it('if custom environment url is undefined', (done: DoneFn) => {
      options.environment.url = undefined;
      const expectedError = createError('9019', 'Environment url should be non empty string.');
      testCreateFunctionValidation(options, expectedError, done);
    });

    it('if requestShippingAddress is object', (done: DoneFn) => {
      options.requestShippingAddress = {};
      const expectedError = createError('9069', 'Invalid requestShippingAddress parameter.');
      testCreateFunctionValidation(options, expectedError, done);
    });

    it('if requestBillingAddress is object', (done: DoneFn) => {
      options.requestBillingAddress = {};
      const expectedError = createError('9070', 'Invalid requestBillingAddress parameter.');
      testCreateFunctionValidation(options, expectedError, done);
    });

    function testCreateFunctionValidation(createOptions: any, expectedError: any, done: DoneFn): void {
      try {
        paysafe.request.init(API_KEY, createOptions);
        fail('Should have thrown error.');
      } catch (error) {
        matchError(error, expectedError);
        done();
      }
    }
  });
}

import { createError, matchError } from 'api-test/api-test-util';

declare let paysafe: any;

export function updateOptionsDescribe(): void {
  describe('Paysafe Request updateOptions', () => {
    const REQUIRED_OPTIONS = {
      amount: 1232,
      currency: 'USD',
      country: 'US',
    };
    const ALL_OPTIONS = {
      amount: 1232,
      currency: 'USD',
      country: 'US',
      environment: {
        url: `${document.location.protocol}//${document.location.host}`,
      },
      requestBillingAddress: true,
      requestShippingAddress: true,
      label: 'Label',
    };
    let options: any;

    beforeEach(() => {
      options = JSON.parse(JSON.stringify(ALL_OPTIONS));
    });

    it('should pass with required valid options', () => {
      try {
        paysafe.request.updateOptions(REQUIRED_OPTIONS);
      } catch (error) {
        fail('Error was thrown');
      }
    });

    it('should pass with options undefined', () => {
      try {
        paysafe.request.updateOptions(undefined);
      } catch (error) {
        fail('Error was thrown');
      }
    });

    describe('should throw error', () => {
      it('if amount is string', (done: DoneFn) => {
        options.amount = '777';
        const expectedError = createError('9054', 'Invalid amount parameter.');
        testUpdateOptionsFunctionValidation(options, expectedError, done);
      });

      it('if currency is invalid string', (done: DoneFn) => {
        options.currency = 'cad';
        const expectedError = createError('9055', 'Invalid currency parameter.');
        testUpdateOptionsFunctionValidation(options, expectedError, done);
      });

      it('if country is function', (done: DoneFn) => {
        options.country = (): void => {
          fail("Shouldn't have been invoked");
        };
        const expectedError = createError('9068', 'Invalid country parameter.');
        testUpdateOptionsFunctionValidation(options, expectedError, done);
      });

      it('if environment is different from the initialization - TEST', (done: DoneFn) => {
        options.environment = 'TEST';
        const expectedError = createError('9093', 'Invalid environment. Can not be changed after setting.');
        testUpdateOptionsFunctionValidation(options, expectedError, done);
      });

      it('if label is number', (done: DoneFn) => {
        options.label = 777;
        const expectedError = createError('9066', 'Invalid label parameter.');
        testUpdateOptionsFunctionValidation(options, expectedError, done);
      });

      it('if requestShippingAddress is object', (done: DoneFn) => {
        options.requestShippingAddress = {};
        const expectedError = createError('9069', 'Invalid requestShippingAddress parameter.');
        testUpdateOptionsFunctionValidation(options, expectedError, done);
      });

      it('if requestBillingAddress is object', (done: DoneFn) => {
        options.requestBillingAddress = {};
        const expectedError = createError('9070', 'Invalid requestBillingAddress parameter.');
        testUpdateOptionsFunctionValidation(options, expectedError, done);
      });
    });

    function testUpdateOptionsFunctionValidation(updateOptions: any, expectedError: any, done: DoneFn): void {
      try {
        paysafe.request.updateOptions(updateOptions);
        fail('Should have thrown error');
      } catch (error) {
        matchError(error, expectedError);
        done();
      }
    }
  });
}

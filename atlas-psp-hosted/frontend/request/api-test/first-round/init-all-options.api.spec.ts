import { createError, matchError } from 'api-test/api-test-util';

declare let paysafe: any;

export function initAllOptionsDescribe(): void {
  describe('Paysafe Request Init', () => {
    const API_KEY = 'T1QtMjA2OkItcDEtMC01ODUyOWM5NS0wLTMwMmMwMjE0MTdhMWY3'
      + 'NmJkOGU0NTQ5MWI0M2VkMWYzYTVmYzJmNGJhNzM5NmEzNTAyMTQxYzJlMjkyMzk4NTM3ZTljNDhmYmUwMThkNGYyZjM4ZDU2ZTQ2OWJl';
    it('should pass with all valid options', () => {
      try {
        paysafe.request.init(API_KEY, {
          amount: 1232,
          currency: 'USD',
          country: 'US',
          environment: 'LIVE',
          label: 'Label',
          requestShippingAddress: true,
          requestBillingAddress: true,
        });
      } catch (error) {
        fail('Error was thrown');
      }
    });

    it('should throw error for second invocation if the first one was successful', () => {
      try {
        paysafe.request.init(API_KEY, {
          amount: 1232,
          currency: 'USD',
          country: 'US',
          environment: {
            url: `${document.location.protocol}//${document.location.host}`,
          },
          label: 'Label',
          requestShippingAddress: true,
          requestBillingAddress: true,
        });
        fail('Should have thrown error.');
      } catch (error) {
        matchError(error, createError('9071', 'Paysafe Request is already initialized.'));
      }
    });
  });
}

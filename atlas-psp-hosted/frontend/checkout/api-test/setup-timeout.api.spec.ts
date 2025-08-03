import { SetupOptions } from 'sdk/public-api';

export {};
declare let paysafe: any;

describe('[API TEST] Iframe initialize.', () => {
  const API_KEY = 'aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNz'
    + 'Q4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh';
  const UUID_LENGTH = 36;

  it('if configuration is correct but checkout iframe failed to initialize in 5 seconds', (done: DoneFn) => {
    const options: SetupOptions = {
      amount: 500,
      currency: 'USD',
      companyName: 'Heavy Metal Ltd.',
      environment: {
        url: 'http://invalid.url',
        assetsUrl: 'http://invalid.url',
      },
    };

    paysafe.checkout.setup(API_KEY, options, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(instance).toBeNull();
      expect(tokenizationResult).toBeNull();

      expect(errorResponse).toBeDefined();
      expect(errorResponse.detailedMessage).toEqual('Failed to initialize Paysafe Checkout iframe.');
      expect(errorResponse.correlationId.length).toEqual(UUID_LENGTH);
      done();
    });
  }, 6000);
});

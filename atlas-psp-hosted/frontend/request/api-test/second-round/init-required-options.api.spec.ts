declare let paysafe: any;

export function initDescribe(): void {
  describe('Paysafe Request Init', () => {
    const API_KEY = 'T1QtMjA2OkItcDEtMC01ODUyOWM5NS0wLTMwMmMwMjE0MTdhMWY3'
      + 'NmJkOGU0NTQ5MWI0M2VkMWYzYTVmYzJmNGJhNzM5NmEzNTAyMTQxYzJlMjkyMzk4NTM3ZTljNDhmYmUwMThkNGYyZjM4ZDU2ZTQ2OWJl';
    it('should pass with required valid options even if the first invocation has failed', () => {
      failInitWithInvalidParam();
      try {
        paysafe.request.init(API_KEY, {
          amount: 1232,
          currency: 'USD',
          country: 'US',
          label: 'Label',
        });
      } catch (error) {
        fail('Error was thrown.');
      }
    });

    function failInitWithInvalidParam(): void {
      try {
        paysafe.request.init(API_KEY);
        fail('Should have thrown error.');
      } catch (error) {
        expect(error).toBeDefined();
      }
    }
  });
}

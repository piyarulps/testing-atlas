import {
  createContainer,
  enterInputValue,
  getContainerInput,
  matchError,
  removeContainers,
} from '../api-component-util/test-util';

declare let paysafe: any;

const OPTIONS = {
  environment: {
    url: 'http://noConnection/',
    assetsUrl: window.location.origin,
  },
};

describe('[API Test] Tokenize.', () => {
  let cardNumberContainer: HTMLDivElement;
  let cvvContainer: HTMLDivElement;
  let expiryDateContainer: HTMLDivElement;

  let instance: any;

  beforeAll((done: DoneFn) => {
    cardNumberContainer = createContainer('paysafe', 'card-number');
    cvvContainer = createContainer('paysafe', 'cvv');
    expiryDateContainer = createContainer('paysafe', 'expiry-date');

    const API_KEY
      = 'aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNz'
      + 'Q4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh';
    paysafe.fields.setup(API_KEY, OPTIONS, (setupInstance: any, error: any): void => {
      expect(setupInstance).not.toBeNull();
      expect(error).toBeNull();
      if (setupInstance) {
        setupInstance.fields('cardNumber cvv expiryDate').on('valid', () => {
          if (setupInstance.areAllFieldsValid()) {
            instance = setupInstance;
            setTimeout(done, 1);
          }
        });
        const cardNumberInput = getContainerInput(cardNumberContainer);
        enterInputValue(cardNumberInput, '4111111111111111');
        const cvvInput = getContainerInput(cvvContainer);
        enterInputValue(cvvInput, '123');
        const expiryDateInput = getContainerInput(expiryDateContainer);
        enterInputValue(expiryDateInput, '1030');
      } else {
        fail('Unable to obtain instance');
      }
    });
  }, 5100);

  afterAll(() => {
    removeContainers(cardNumberContainer, cvvContainer, expiryDateContainer);
  });

  it('should throw 9001 on timeout', (done: DoneFn) => {
    instance.tokenize((tokenInstance: any, error: any) => {
      matchError(error, '9001', 'No connection to server.', 'No connection to server.');
      setTimeout(done, 1);
    });
  }, 41000);
});

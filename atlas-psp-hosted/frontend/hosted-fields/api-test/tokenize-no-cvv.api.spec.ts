import {
  createContainer, enterInputValue, getContainerInput, removeContainers,
} from '../api-component-util/test-util';

declare let paysafe: any;

const OPTIONS = {
  fields: {
    cardNumber: { selector: '.card-number' },
    cvv: { selector: '.cvv', optional: true },
    expiryDate: { selector: '.expiry-date' },
  },
};

describe('[API Test] Tokenize.', () => {
  let cardNumberContainer: HTMLDivElement;
  let cardNumberInput: HTMLInputElement;
  let cvvContainer: HTMLDivElement;
  let expiryDateContainer: HTMLDivElement;
  let expiryDateInput: HTMLInputElement;

  let instance: any;

  beforeAll((done: DoneFn) => {
    cardNumberContainer = createContainer('class', 'card-number');
    cvvContainer = createContainer('class', 'cvv');
    expiryDateContainer = createContainer('class', 'expiry-date');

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
        cardNumberInput = getContainerInput(cardNumberContainer);
        enterInputValue(cardNumberInput, '4111111111111111');
        expiryDateInput = getContainerInput(expiryDateContainer);
        enterInputValue(expiryDateInput, '1030');
      } else {
        fail('Unable to obtain instance');
      }
    });
  });

  afterAll(() => {
    removeContainers(cardNumberContainer, cvvContainer, expiryDateContainer);
  });

  it('should result in payment token when cvv is not provided', (done: DoneFn) => {
    instance.tokenize((tokenizationInstance: any, tokenizationError: any, result: any) => {
      expect(tokenizationError).toBeNull();
      expect(tokenizationInstance).toBe(instance);
      expect(result.token).toEqual('4111111111111111');
      expect(result.threeDSError).toBeUndefined('threeDSError is defined');
      setTimeout(done, 1);
    });
  });
});

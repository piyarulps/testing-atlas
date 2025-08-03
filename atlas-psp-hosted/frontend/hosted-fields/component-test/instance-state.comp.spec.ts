import {
  createContainer, enterInputValue, getContainerInput, removeContainers,
} from '../api-component-util/test-util';

declare let paysafe: any;

describe('[Component Test] Hosted fields instance state.', () => {
  let cardNumber: HTMLDivElement;
  let cvv: HTMLDivElement;
  let expiryDate: HTMLDivElement;

  beforeEach(() => {
    cardNumber = createContainer('paysafe', 'card-number');
    cvv = createContainer('paysafe', 'cvv');
    expiryDate = createContainer('paysafe', 'expiry-date');
  });

  afterEach(() => {
    removeContainers(cardNumber, cvv, expiryDate);
  });

  it('should honour validation change', (done: DoneFn) => {
    const API_KEY
      = 'aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNz'
      + 'Q4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh';
    paysafe.fields.setup(API_KEY, (instance: any, error: any): void => {
      expect(instance).not.toBeNull();
      expect(error).toBeNull(JSON.stringify(error));

      if (instance) {
        expect(instance.fields.cvv.isValid()).toBeFalsy();

        instance.fields('cvv').on('valid', (eventInstance: any): void => {
          expect(eventInstance).toBe(instance);
          expect(instance.fields.cvv.isValid()).toBeTruthy();
          setTimeout(done, 1);
        });

        const cvvInput = getContainerInput(cvv);
        enterInputValue(cvvInput, '123');
      } else {
        fail('Unable to obtain instance');
      }
    });
  });
});

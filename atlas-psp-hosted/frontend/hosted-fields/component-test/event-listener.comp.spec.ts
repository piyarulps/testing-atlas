import {
  createContainer,
  createProxyListener,
  dispatchBackspace,
  dispatchEnter,
  dispatchEvent,
  dispatchInputEvent,
  emptyInput,
  enterInputValue,
  getContainerHiddenInput,
  getContainerInput,
  removeContainers,
  waitForPatterns,
} from '../api-component-util/test-util';

declare let paysafe: any;

describe('[Component Test] Event listener functionality.', () => {
  let cardNumber: HTMLDivElement;
  let cardNumberInput: HTMLInputElement;
  let cvv: HTMLDivElement;
  let cvvInput: HTMLInputElement;
  let expiryDate: HTMLDivElement;
  let expiryDateInput: HTMLInputElement;

  const cvvFocusProxy = createProxyListener();
  const cvvChangeProxy = createProxyListener();
  const cvvBlurProxy = createProxyListener();
  const cvvValidProxy = createProxyListener();
  const cvvInvalidProxy = createProxyListener();
  const cvvInvalidCharacterProxy = createProxyListener();
  const cardNumberChangeProxy = createProxyListener();
  const expiryDateValidProxy = createProxyListener();
  const expiryDateChangeProxy = createProxyListener();
  const instanceSubmitProxy = createProxyListener();

  let instance: any;

  beforeAll((done: DoneFn) => {
    cardNumber = createContainer('paysafe', 'card-number');
    cvv = createContainer('paysafe', 'cvv');
    expiryDate = createContainer('paysafe', 'expiry-date');

    const API_KEY
      = 'aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNz'
      + 'Q4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh';
    paysafe.fields.setup(API_KEY, (setupInstance: any, error: any): void => {
      expect(setupInstance).not.toBeNull();
      expect(error).toBeNull(JSON.stringify(error));

      if (setupInstance) {
        instance = setupInstance;
        cardNumberInput = getContainerInput(cardNumber);
        cvvInput = getContainerInput(cvv);
        expiryDateInput = getContainerInput(expiryDate);
        instance.fields.cvv.focus(cvvFocusProxy.callback);
        instance.fields.cvv.fieldValueChange(cvvChangeProxy.callback);
        instance.fields.cvv.blur(cvvBlurProxy.callback);
        instance.fields.cvv.valid(cvvValidProxy.callback);
        instance.fields.cvv.invalid(cvvInvalidProxy.callback);
        instance.fields.cvv.invalidCharacter(cvvInvalidCharacterProxy.callback);
        instance.fields.cardNumber.fieldValueChange(cardNumberChangeProxy.callback);
        instance.fields.expiryDate.valid(expiryDateValidProxy.callback);
        instance.fields.expiryDate.fieldValueChange(expiryDateChangeProxy.callback);
        instance.submit(instanceSubmitProxy.callback);
        waitForPatterns(10, 1, () =>
          setTimeout(done, 1));
      } else {
        fail('Unable to obtain instance');
      }
    });
  });

  afterEach((done: DoneFn) => {
    const callback = (): void => {
      if (
        instance.fields.cvv.isEmpty()
        && instance.fields.cardNumber.isEmpty()
        && instance.fields.expiryDate.isEmpty()
      ) {
        setTimeout(done, 1);
      }
    };
    emptyInput(cardNumberInput, cardNumberChangeProxy, callback);
    emptyInput(cvvInput, cvvChangeProxy, callback);
    emptyInput(expiryDateInput, expiryDateChangeProxy, callback);
  });

  afterAll(() => {
    removeContainers(cardNumber, cvv, expiryDate);
  });

  it('should notify for focus', (done: DoneFn) => {
    cvvFocusProxy.listener = (eventInstance: any, event: any): void => {
      cvvFocusProxy.listener = undefined;
      expect(eventInstance).toBe(instance);
      expect(event.type).toEqual('Focus');
      setTimeout(done, 1);
    };

    if (!dispatchEvent(cvvInput, 'focus')) {
      cvvInput.focus();
    }
  });

  it('should notify for blur', (done: DoneFn) => {
    cvvBlurProxy.listener = (eventInstance: any, event: any): void => {
      cvvBlurProxy.listener = undefined;
      expect(eventInstance).toBe(instance);
      expect(event.type).toEqual('Blur');
      setTimeout(done, 1);
    };

    if (!dispatchEvent(cvvInput, 'blur')) {
      cvvInput.blur();
    }
  });

  it('should notify for valid', (done: DoneFn) => {
    cvvValidProxy.listener = (eventInstance: any, event: any): void => {
      cvvValidProxy.listener = undefined;
      expect(eventInstance).toBe(instance);
      expect(event.type).toEqual('Valid');
      setTimeout(done, 1);
    };

    enterInputValue(cvvInput, '123');
  });

  it('should notify for invalid', (done: DoneFn) => {
    cvvInvalidProxy.listener = (eventInstance: any, event: any): void => {
      cvvInvalidProxy.listener = undefined;
      expect(eventInstance).toBe(instance);
      expect(event.type).toEqual('Invalid');
      setTimeout(done, 1);
    };

    enterInputValue(cvvInput, '123');
    dispatchBackspace(cvvInput);
  });

  it('should notify for field value change', (done: DoneFn) => {
    cvvChangeProxy.listener = (eventInstance: any, event: any): void => {
      cvvChangeProxy.listener = undefined;
      expect(eventInstance).toBe(instance);
      expect(event.type).toEqual('FieldValueChange');
      setTimeout(done, 1);
    };

    enterInputValue(cvvInput, '1');
  });

  it('should notify for invalid character', (done: DoneFn) => {
    cvvInvalidCharacterProxy.listener = (eventInstance: any, event: any): void => {
      cvvInvalidCharacterProxy.listener = undefined;
      expect(eventInstance).toBe(instance);
      expect(event.type).toEqual('InvalidCharacter');
      setTimeout(done, 1);
    };

    enterInputValue(cvvInput, 'Z');
  });

  it('should notify for invalid cvv on card brand change with different cvv length', (done: DoneFn) => {
    cvvValidProxy.listener = (): void => {
      cvvValidProxy.listener = undefined;
      enterInputValue(cardNumberInput, '41'); // VISA 3 digit CVV
      cvvInvalidProxy.listener = (eventInstance: any, event: any): void => {
        cvvInvalidProxy.listener = undefined;
        expect(eventInstance).toBe(instance);
        expect(event.type).toEqual('Invalid');
        setTimeout(done, 1);
      };
      emptyInput(cardNumberInput, cardNumberChangeProxy, () => {
        enterInputValue(cardNumberInput, '34'); // AMEX 4 digit CVV
      });
    };

    enterInputValue(cvvInput, '123');
  });

  it('should notify for submit', (done: DoneFn) => {
    instanceSubmitProxy.listener = (eventInstance: any, event: any): void => {
      instanceSubmitProxy.listener = undefined;
      expect(eventInstance).toBe(instance);
      expect(event.type).toEqual('Submit');
      setTimeout(done, 1);
    };

    dispatchEnter(cvvInput);
  });

  describe('Autofill related.', () => {
    it('should notify for valid expiry date from internal autofill event', (done: DoneFn) => {
      if (isMicrosoftBrowser()) {
        done();
      } else {
        expiryDateValidProxy.listener = (eventInstance: any, event: any): void => {
          expiryDateValidProxy.listener = undefined;
          expect(eventInstance).toBe(instance);
          expect(event.type).toEqual('Valid');
          expect(expiryDateInput.value).toEqual('11 / 30');
          setTimeout(done, 1);
        };

        const hiddenInput = getContainerHiddenInput(cardNumber);
        hiddenInput.value = '11/2030';
        dispatchInputEvent(hiddenInput, undefined);
      }
    });

    it('should notify for field value change expiry date from internal autofill event', (done: DoneFn) => {
      if (isMicrosoftBrowser()) {
        done();
      } else {
        expiryDateChangeProxy.listener = (eventInstance: any, event: any): void => {
          expiryDateChangeProxy.listener = undefined;
          expect(eventInstance).toBe(instance);
          expect(event.type).toEqual('FieldValueChange');
          expect(expiryDateInput.value).toEqual('12 / 25');
          setTimeout(done, 1);
        };

        const hiddenInput = getContainerHiddenInput(cardNumber);
        hiddenInput.value = '2025-12';
        dispatchInputEvent(hiddenInput, undefined);
      }
    });

    it('should notify for valid expiry date from autofill event', (done: DoneFn) => {
      if (isMicrosoftBrowser()) {
        done();
      } else {
        expiryDateValidProxy.listener = (eventInstance: any, event: any): void => {
          expiryDateValidProxy.listener = undefined;
          expect(eventInstance).toBe(instance);
          expect(event.type).toEqual('Valid');
          expect(expiryDateInput.value).toEqual('02 / 30');
          setTimeout(done, 1);
        };

        expiryDateInput.value = '2/2030';
        dispatchInputEvent(expiryDateInput, undefined);
      }
    });

    it('should notify for field value change expiry date from autofill event', (done: DoneFn) => {
      if (isMicrosoftBrowser()) {
        done();
      } else {
        expiryDateChangeProxy.listener = (eventInstance: any, event: any): void => {
          expiryDateChangeProxy.listener = undefined;
          expect(eventInstance).toBe(instance);
          expect(event.type).toEqual('FieldValueChange');
          expect(expiryDateInput.value).toEqual('02 / 23');
          setTimeout(done, 1);
        };

        expiryDateInput.value = '02/2023';
        dispatchInputEvent(expiryDateInput, undefined);
      }
    });

    function isMicrosoftBrowser(): boolean {
      return (document as any).documentMode || /Edge/.test(navigator.userAgent);
    }
  });
});

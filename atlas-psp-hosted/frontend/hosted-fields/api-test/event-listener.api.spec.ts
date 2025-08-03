import {
  createContainer,
  dispatchEvent,
  getContainerInput,
  matchError,
  removeContainers,
} from '../api-component-util/test-util';

declare let paysafe: any;

describe('[API Test] Event listen functionality.', () => {
  let cardNumber: HTMLDivElement;
  let cvv: HTMLDivElement;
  let expiryDate: HTMLDivElement;

  let instance: any;
  let fields: any;

  beforeAll((done: DoneFn) => {
    cardNumber = createContainer('paysafe', 'card-number');
    cvv = createContainer('paysafe', 'cvv');
    expiryDate = createContainer('paysafe', 'expiry-date');

    const API_KEY
      = 'aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNz'
      + 'Q4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh';
    paysafe.fields.setup(API_KEY, (setupInstance: any, error: any) => {
      expect(error).toBeNull('setup error is not null');
      expect(setupInstance).toBeDefined('instance is not defined');
      expect(setupInstance.fields).toBeDefined('instance fields is not defined');
      instance = setupInstance;
      fields = setupInstance.fields;
      setTimeout(done, 1);
    });
  });

  afterAll(() => {
    removeContainers(cardNumber, cvv, expiryDate);
  });

  it('should have on method to fields', () => {
    expect(fields.cardNumber.on).toBeDefined('card number on is undefined');
    expect(fields.cvv.on).toBeDefined('cvv on is undefined');
    expect(fields.expiryDate.on).toBeDefined('expiry date on is undefined');
    expect(fields('cardNumber cvv expiryDate').on).toBeDefined('multiple fields on is undefined');
  });

  it('should accept event names and callback as paremeters to on method', () => {
    expect(() => {
      fields.cardNumber.on('focus', () => { /* empty function */ });
    }).not.toThrow();
    expect(() => {
      fields.cvv.on('focus', () => { /* empty function */ });
    }).not.toThrow();
    expect(() => {
      fields.expiryDate.on('focus', () => { /* empty function */ });
    }).not.toThrow();
    expect(() => {
      fields('cardNumber cvv expiryDate').on('focus', () => { /* empty function */ });
    }).not.toThrow();
  });

  [
    'focus',
    'blur',
    'valid',
    'invalid',
    'fieldValueChange',
    'invalidCharacter',
    'focus blur valid invalid fieldValueChange invalidCharacter',
  ].forEach((eventName) => {
    it(`should accept ${eventName}`, () => {
      expect(() => {
        fields.cvv.on(eventName, () => { /* empty function */ });
      }).not.toThrow();
    });
  });

  it('should return the same instance', () => {
    const returnValue = fields.cvv.on('focus', () => { /* empty function */ });
    expect(returnValue).toBe(fields.cvv);
  });

  ['focus', 'blur', 'valid', 'invalid', 'fieldValueChange', 'invalidCharacter'].forEach((eventName) => {
    it(`should have shorthand registration method for ${eventName}`, () => {
      expect(fields('cardNumber cvv')[eventName]).toBeDefined(`multiple fields ${eventName}`);
      expect(fields('cvv')[eventName]).toBeDefined(`single field ${eventName}`);
    });

    it(`should accept callback as paremeter to ${eventName} method`, () => {
      expect(() => {
        fields.cvv[eventName](() => { /* empty function */ });
      }).not.toThrow();
    });

    it(`should return the same instance from ${eventName} method`, () => {
      const returnValue = fields.cvv[eventName](() => { /* empty function */ });
      expect(returnValue).toBe(fields.cvv, `${eventName} have not returned instance`);
    });
  });

  ['cardBrandRecognition', 'submit'].forEach((event) => {
    it(`should not have shorthand registration method for ${event}`, () => {
      expect(fields('cardNumber cvv')[event]).toBeUndefined('multiple fields');
      expect(fields('cvv')[event]).toBeUndefined('single field');
    });
  });

  ['cardBrandRecognition', 'submit'].forEach((event) => {
    it(`should not accept event name ${event}`, () => {
      expect(() => {
        fields('cardNumber cvv').on(event, () => { /* empty function */ });
      }).toThrow();
      expect(() => {
        fields('cvv').on(event, () => { /* empty function */ });
      }).toThrow();
    });
  });

  it('should throw invalid callback parameter if callback is not a function', () => {
    try {
      fields.cvv.on('valid', 3);
      fail();
    } catch (error) {
      matchError(error, '9004', 'Callback should be function.');
    }
  });

  it('should throw invalid events parameter if events is not a string', () => {
    try {
      fields.cvv.on(3, () => { /* empty function */ });
      fail();
    } catch (error) {
      matchError(error, '9005', 'Events should be string.');
    }
  });

  it('should throw invalid events parameter if events is empty string', () => {
    try {
      fields.cvv.on('', () => { /* empty function */ });
      fail();
    } catch (error) {
      matchError(error, '9008', 'Missing events configuration.');
    }
  });

  it('should throw invalid event with name darthVaderEntered is not supported if events is not a known event', () => {
    try {
      fields.cvv.on('darthVaderEntered', () => { /* empty function */ });
      fail();
    } catch (error) {
      matchError(error, '9009', 'Event with name darthVaderEntered is not supported.');
    }
  });

  it('should notify callback with correct parameters', (done: DoneFn) => {
    fields.cvv.on('Focus', (eventInstance: any, event: any) => {
      expect(eventInstance).toBe(instance);
      expect(event.type).toEqual('Focus');
      expect(event.target.fieldName).toEqual('Cvv');
      expect(event.target.containerElement).toBe(cvv);
      expect(event.data.isEmpty).toBeTruthy();
      expect(event.data.cardBrand).toBeUndefined();
      setTimeout(done, 1);
    });

    const cvvInput = getContainerInput(cvv);
    if (!dispatchEvent(cvvInput, 'focus')) {
      cvvInput.focus();
    }
  });

  it('should throw unsupported event if darthVaderEntered is passed to instance on', () => {
    try {
      instance.on('darthVaderEntered', () => { /* empty function */ });
      fail();
    } catch (error) {
      matchError(error, '9009', 'Event with name darthVaderEntered is not supported.');
    }
  });

  it('should throw missing event configuration if empty value is passed to instance on', () => {
    try {
      instance.on('', () => { /* empty function */ });
      fail();
    } catch (error) {
      matchError(error, '9008', 'Missing events configuration.');
    }
  });
});

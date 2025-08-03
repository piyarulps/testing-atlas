import { createContainer, matchError, removeContainers } from '../api-component-util/test-util';

declare let paysafe: any;

describe('[API Test] Fields.', () => {
  let dateCardNumber: HTMLDivElement;
  let dateCvv: HTMLDivElement;
  let dateExpiryDate: HTMLDivElement;

  let monthYearCardNumber: HTMLDivElement;
  let monthYearCvv: HTMLDivElement;
  let monthYearExpiryYear: HTMLDivElement;
  let monthYearExpiryMonth: HTMLDivElement;

  let dateInstance: any;
  let monthYearInstance: any;

  beforeAll((done: DoneFn) => {
    dateCardNumber = createContainer('paysafe', 'card-number');
    dateCvv = createContainer('paysafe', 'cvv');
    dateExpiryDate = createContainer('paysafe', 'expiry-date');

    monthYearCardNumber = createContainer('class', 'cardNumber');
    monthYearCvv = createContainer('class', 'cvv');
    monthYearExpiryYear = createContainer('class', 'expiryYear');
    monthYearExpiryMonth = createContainer('class', 'expiryMonth');

    const API_KEY
      = 'aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNz'
      + 'Q4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh';
    paysafe.fields.setup(API_KEY, (setupInstance: any, error: any) => {
      expect(error).toBeNull('setup date error is not null');
      expect(setupInstance).toBeDefined('date instance is not defined');
      dateInstance = setupInstance;
      if (monthYearInstance) {
        setTimeout(done, 1);
      }
    });

    paysafe.fields.setup(
      API_KEY,
      {
        fields: {
          cardNumber: { selector: '.cardNumber' },
          cvv: { selector: '.cvv' },
          expiryMonth: { selector: '.expiryMonth' },
          expiryYear: { selector: '.expiryYear' },
        },
      },
      (setupInstance: any, error: any) => {
        expect(error).toBeNull('setup month and year error is not null');
        expect(setupInstance).toBeDefined('month and year instance is not defined');
        monthYearInstance = setupInstance;
        if (dateInstance) {
          setTimeout(done, 1);
        }
      },
    );
  });

  afterAll(() => {
    removeContainers(
      dateCardNumber,
      dateCvv,
      dateExpiryDate,
      monthYearCardNumber,
      monthYearCvv,
      monthYearExpiryYear,
      monthYearExpiryMonth,
    );
  });

  it('should be available in hosted fields instance', () => {
    expect(dateInstance.fields).toBeDefined('date instance fields is undefined');
    expect(monthYearInstance.fields).toBeDefined('month and year instance fields is undefined');
  });

  it('should have shorthand members for the used fields in date instance', () => {
    expect(dateInstance.fields.cardNumber).toBeDefined('card number is not defined');
    expect(dateInstance.fields.cvv).toBeDefined('cvv is not defined');
    expect(dateInstance.fields.expiryDate).toBeDefined('expiry date is not defined');
    expect(dateInstance.fields.expiryYear).toBeUndefined('expiry year is defined');
    expect(dateInstance.fields.expiryMonth).toBeUndefined('expiry month is defined');
  });

  it('should have shorthand members for the used fields in year and month instance', () => {
    expect(monthYearInstance.fields.cardNumber).toBeDefined('card number is not defined');
    expect(monthYearInstance.fields.cvv).toBeDefined('cvv is not defined');
    expect(monthYearInstance.fields.expiryYear).toBeDefined('expiry year is not defined');
    expect(monthYearInstance.fields.expiryMonth).toBeDefined('expiry month is not defined');
    expect(monthYearInstance.fields.expiryDate).toBeUndefined('expiry date is defined');
  });

  ['cardNumber', 'cvv', 'expiryDate', 'cardNumber cvv expiryDate'].forEach((selector) => {
    it(`should be able to return fields handler by selector '${selector}'`, () => {
      const handler = dateInstance.fields(selector);
      expect(handler).toBeDefined(`handler for ${selector} is not defined`);
    });
  });

  ['cardNumber', 'cvv', 'expiryYear', 'expiryMonth', 'cardNumber cvv expiryYear expiryMonth'].forEach((selector) => {
    it(`should be able to return fields handler by selector '${selector}'`, () => {
      const handler = monthYearInstance.fields(selector);
      expect(handler).toBeDefined(`handler for ${selector} is not defined`);
    });
  });

  it('should be able to return fields handler out of the instance context', () => {
    const { fields } = dateInstance;
    const handler = fields('cardNumber cvv expiryDate');
    expect(handler).toBeDefined('handler is not defined');
  });

  it("should throw selector should be string if number '3' is passed", () => {
    try {
      dateInstance.fields(3);
      fail();
    } catch (error) {
      matchError(error, '9027', 'Selectors should be string.');
    }
  });

  it('should throw no fields specified if empty string is passed', () => {
    try {
      dateInstance.fields('');
      fail();
    } catch (error) {
      matchError(error, '9011', 'No fields specified, at least one should be present.');
    }
  });

  it('should throw field not supported if field out of the instance is specified - someUnexistingField', () => {
    try {
      dateInstance.fields('someUnexistingField');
      fail();
    } catch (error) {
      matchError(error, '9006', "Field with name 'someUnexistingField' is not supported.");
    }
  });

  it('should throw field not supported if field out of the instance is specified - expiryMonth', () => {
    try {
      dateInstance.fields('expiryMonth');
      fail();
    } catch (error) {
      matchError(error, '9007', "Field with name 'expiryMonth' is not available in this instance.");
    }
  });
});

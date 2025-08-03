import { BasicValidation } from 'component-lib/basic-validation';

describe('Basic validation.', () => {
  const origAtob = window.atob;

  afterEach(() => {
    window.atob = origAtob;
  });

  for (const value of ['', 'abc', '3']) {
    it(`should pass if string (${value}) is provided to isString`, () => {
      expect(BasicValidation.isString(value)).toBeTruthy();
    });
  }

  for (const value of [NaN, null, undefined, {}, [], (): void => { /* empty */ }, false, 3, 0]) {
    it(`should fail if ${typeof value} (${JSON.stringify(value)}) is provided to isString`, () => {
      expect(BasicValidation.isString(value)).toBeFalsy();
    });
  }

  for (const value of [null, undefined, '', 'abc', '3']) {
    it(`should pass if ${typeof value} (${JSON.stringify(
      value,
    )}) is provided to isOptionalString`, () => {
      expect(BasicValidation.isOptionalString(value)).toBeTruthy();
    });
  }

  for (const value of [NaN, {}, [], (): void => { /* empty */ }, false, 3, 0]) {
    it(`should fail if ${typeof value} (${JSON.stringify(
      value,
    )}) is provided to isOptionalString`, () => {
      expect(BasicValidation.isOptionalString(value)).toBeFalsy();
    });
  }

  for (const value of [0, 7, -3, NaN]) {
    it(`should pass if number (${value}) is provided to isNumber`, () => {
      expect(BasicValidation.isNumber(value)).toBeTruthy();
    });
  }

  for (const value of [null, undefined, {}, [], (): void => { /* empty */ }, false, '', '0']) {
    it(`should fail if ${typeof value} (${value}) is provided to isNumber`, () => {
      expect(BasicValidation.isNumber(value)).toBeFalsy();
    });
  }

  for (const value of [null, undefined, 0, 7, -3, NaN]) {
    it(`should pass if ${typeof value} (${value}) is provided to isOptionalNumber`, () => {
      expect(BasicValidation.isOptionalNumber(value)).toBeTruthy();
    });
  }

  for (const value of [{}, [], (): void => { /* empty */ }, false, '', '0']) {
    it(`should fail if ${typeof value} (${value}) is provided to isOptionalNumber`, () => {
      expect(BasicValidation.isOptionalNumber(value)).toBeFalsy();
    });
  }

  for (const value of [(): void => { /* empty */ }, String]) {
    it(`should pass if function (${value}) is provided to isFunction`, () => {
      expect(BasicValidation.isFunction(value)).toBeTruthy();
    });
  }

  for (const value of [null, undefined, {}, [], false, '', '0', 7]) {
    it(`should fail if ${typeof value} (${value}) is provided to isFunction`, () => {
      expect(BasicValidation.isFunction(value)).toBeFalsy();
    });
  }

  for (const value of [null, undefined, (): void => { /* empty */ }, String]) {
    it(`should pass if ${typeof value} (${value}) is provided to isOptionalFunction`, () => {
      expect(BasicValidation.isOptionalFunction(value)).toBeTruthy();
    });
  }

  for (const value of [{}, [], false, '', '0', 7]) {
    it(`should fail if ${typeof value} (${value}) is provided to isOptionalFunction`, () => {
      expect(BasicValidation.isOptionalFunction(value)).toBeFalsy();
    });
  }

  // eslint-disable-next-line
  for (const value of [{}, new String()]) {
    it(`should pass if object (${value}) is provided to isObject`, () => {
      expect(BasicValidation.isObject(value)).toBeTruthy();
    });
  }

  for (const value of [null, undefined, (): void => { /* empty */ }, false, '', '0', 7]) {
    it(`should fail if ${typeof value} (${value}) is provided to isObject`, () => {
      expect(BasicValidation.isObject(value)).toBeFalsy();
    });
  }

  // eslint-disable-next-line
  for (const value of [null, undefined, {}, new String('5')]) {
    it(`should pass if ${typeof value} (${value}) is provided to isOptionalObject`, () => {
      expect(BasicValidation.isOptionalObject(value)).toBeTruthy();
    });
  }

  for (const value of [(): void => { /* empty */ }, false, '', '0', 7]) {
    it(`should fail if ${typeof value} (${value}) is provided to isOptionalObject`, () => {
      expect(BasicValidation.isOptionalObject(value)).toBeFalsy();
    });
  }

  for (const value of [0, 2, NaN, [], {}, (): void => { /* empty */ }, '', '123', false, true]) {
    it(`should pass if ${typeof value} (${JSON.stringify(
      value,
    )}) is provided to isProvided`, () => {
      expect(BasicValidation.isProvided(value)).toBeTruthy();
    });
  }

  for (const value of new Array<any>(null, undefined)) {
    it(`should fail if ${typeof value} (${JSON.stringify(
      value,
    )}) is provided to isProvided`, () => {
      expect(BasicValidation.isProvided(value)).toBeFalsy();
    });
  }

  it('should pass if valid apiKey is provided to isApiKey', () => {
    const API_KEY
      = 'aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNz'
      + 'Q4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh';
    expect(BasicValidation.isApiKey(API_KEY)).toBeTruthy();
  });

  for (const value of [
    '',
    '0',
    'abc:bca',
    'aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGVCLXFhMi0wLTU4MThjN'
      + '2RjLTAtMzAyYzAyMTQyYTU1YjkzOWE3NDgxZDc0NmVmMjVjZmY5ZGVkNGNjYWExMmRjOWNlMDIxNDEzYzlmMTA3YWQ0MzQ1ZTdjYTg2NnU3',
  ]) {
    it(`should pass when window.atob() is not a function(IE9) if ${typeof value} (${JSON.stringify(
      value,
    )})
     is provided to isApiKey`, () => {
      window.atob = undefined;
      expect(BasicValidation.isApiKey(value)).toBeTruthy();
    });
  }

  for (const value of [
    NaN,
    null,
    undefined,
    {},
    [],
    (): void => { /* empty */ },
    false,
    3,
    0,
    '',
    '0',
    7,
    'abc:bca',
    'aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGVCLXFhMi0wLTU4MThjN2RjLTAtMzAyYzAyMTQ'
      + 'yYTU1YjkzOWE3NDgxZDc0NmVmMjVjZmY5ZGVkNGNjYWExMmRjOWNlMDIxNDEzYzlmMTA3YWQ0MzQ1ZTdjYTg2NnU3',
  ]) {
    it(`should fail if ${typeof value} (${JSON.stringify(value)}) is provided to isApiKey`, () => {
      expect(BasicValidation.isApiKey(value)).toBeFalsy();
    });
  }

  const failApiKey = new Array<any>(NaN, null, undefined, {}, [], (): void => { /** */ }, false, 3);
  for (const value of failApiKey) {
    it(`should fail when window.atob() is not a function(IE9) if ${typeof value} (${JSON.stringify(
      value,
    )}) is provided to isApiKey`, () => {
      window.atob = undefined;
      expect(BasicValidation.isApiKey(value)).toBeFalsy();
    });
  }

  const invalidCountryInput = ['Test1', 'Test2', 'Test3', 'Test4', 'Test5'];
  for (const value of invalidCountryInput) {
    it('should return invalid result for invalid input', () => {
      const isValid = BasicValidation.isCountryValid(value);
      expect(isValid).toBeFalsy();
    });
  }

  const invalidCurrencyInput = ['Test11', 'Test22', 'Test33', 'Test44', 'Test55'];
  for (const value of invalidCurrencyInput) {
    it('should return invalid result for invalid input', () => {
      const isValid = BasicValidation.isCurrencyValid(value);
      expect(isValid).toBeFalsy();
    });
  }

  const validCountryInput = ['AE', 'PS', 'LB', 'YE', 'CZ'];
  for (const value of validCountryInput) {
    it('should return valid result for valid input', () => {
      const isValid = BasicValidation.isCountryValid(value);
      expect(isValid).toBeTruthy();
    });
  }

  const validCurrencyInput = ['PEN', 'CHF', 'AUD', 'UAH', 'BGN'];
  for (const value of validCurrencyInput) {
    it('should return valid result for valid input', () => {
      const isValid = BasicValidation.isCurrencyValid(value);
      expect(isValid).toBeTruthy();
    });
  }

  for (const value of [NaN, null, undefined, {}, [], (): void => { /* empty */ }, false, 3, 0]) {
    it(`should fail if ${typeof value} (${JSON.stringify(
      value,
    )}) is provided to isCountryValid`, () => {
      expect(BasicValidation.isCountryValid(value)).toBeFalsy();
    });
  }

  for (const value of [NaN, null, undefined, {}, [], (): void => { /* empty */ }, false, 3, 0]) {
    it(`should fail if ${typeof value} (${JSON.stringify(
      value,
    )}) is provided to isCurrencyValid`, () => {
      expect(BasicValidation.isCurrencyValid(value)).toBeFalsy();
    });
  }

  const validRangeInput = [1, 300, 999];
  for (const value of validRangeInput) {
    it('should return valid result for valid number input range', () => {
      const isValid = BasicValidation.isNumberInRange(value, 1, 999);
      expect(isValid).toBeTruthy();
    });
  }

  const invalidRangeInput = [0, 1000, NaN];
  for (const value of invalidRangeInput) {
    it('should return invalid result for invalid number input range', () => {
      const isValid = BasicValidation.isNumberInRange(value, 1, 999);
      expect(isValid).toBeFalsy();
    });
  }

  it('should return invalid result for invalid start and end range', () => {
    const startValue = BasicValidation.isNumberInRange(2, NaN, 999);
    expect(startValue).toBeFalsy();

    const endValue = BasicValidation.isNumberInRange(2, 1, NaN);
    expect(endValue).toBeFalsy();
  });

  for (const value of [null, undefined, 1234567890, false, 'test', 1]) {
    it(`should fail if (${value}) is provided to isAmountValid`, () => {
      expect(BasicValidation.isAmountValid(value as number, 2)).toBeFalsy();
    });
  }

  it('should pass if valid amount is provided to isAmountValid', () => {
    expect(BasicValidation.isAmountValid(2, 1)).toBeTruthy();
  });
});

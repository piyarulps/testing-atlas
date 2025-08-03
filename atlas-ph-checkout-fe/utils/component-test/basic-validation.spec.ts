import { BasicValidation } from "../component-lib/basic-validation";

describe("Basic validation", () => {
  const origAtob = window.atob;

  afterEach( () => {
    window.atob = origAtob;
  });

  for (let value of ["", "abc", "3"]) {
    it(`should pass if string (${value}) is provided to isString`, () => {
      expect(BasicValidation.isString(value)).toBeTruthy();
    });
  }

  for (let value of [NaN, null, undefined, {}, [], () => {}, false, 3, 0]) {
    it(`should fail if ${typeof value} (${JSON.stringify(value)}) is provided to isString`, () => {
      expect(BasicValidation.isString(value)).toBeFalsy();
    });
  }

  for (let value of [null, undefined, "", "abc", "3"]) {
    it(`should pass if ${typeof value} (${JSON.stringify(value)}) is provided to isOptionalString`, () => {
      expect(BasicValidation.isOptionalString(value)).toBeTruthy();
    });
  }

  for (let value of [NaN, {}, [], () => {}, false, 3, 0]) {
    it(`should fail if ${typeof value} (${JSON.stringify(value)}) is provided to isOptionalString`, () => {
      expect(BasicValidation.isOptionalString(value)).toBeFalsy();
    });
  }

  for (let value of [0, 7, -3, NaN]) {
    it(`should pass if number (${value}) is provided to isNumber`, () => {
      expect(BasicValidation.isNumber(value)).toBeTruthy();
    });
  }

  for (let value of [null, undefined, {}, [], () => {}, false, "", "0"]) {
    it(`should fail if ${typeof value} (${value}) is provided to isNumber`, () => {
      expect(BasicValidation.isNumber(value)).toBeFalsy();
    });
  }

  for (let value of [null, undefined, 0, 7, -3, NaN]) {
    it(`should pass if ${typeof value} (${value}) is provided to isOptionalNumber`, () => {
      expect(BasicValidation.isOptionalNumber(value)).toBeTruthy();
    });
  }

  for (let value of [{}, [], () => {}, false, "", "0"]) {
    it(`should fail if ${typeof value} (${value}) is provided to isOptionalNumber`, () => {
      expect(BasicValidation.isOptionalNumber(value)).toBeFalsy();
    });
  }

  for (let value of [() => {}, String]) {
    it(`should pass if function (${value}) is provided to isFunction`, () => {
      expect(BasicValidation.isFunction(value)).toBeTruthy();
    });
  }

  for (let value of [null, undefined, {}, [], false, "", "0", 7]) {
    it(`should fail if ${typeof value} (${value}) is provided to isFunction`, () => {
      expect(BasicValidation.isFunction(value)).toBeFalsy();
    });
  }

  for (let value of [null, undefined, () => {}, String]) {
    it(`should pass if ${typeof value} (${value}) is provided to isOptionalFunction`, () => {
      expect(BasicValidation.isOptionalFunction(value)).toBeTruthy();
    });
  }

  for (let value of [{}, [], false, "", "0", 7]) {
    it(`should fail if ${typeof value} (${value}) is provided to isOptionalFunction`, () => {
      expect(BasicValidation.isOptionalFunction(value)).toBeFalsy();
    });
  }

  for (let value of [{}, new String()]) {
    it(`should pass if object (${value}) is provided to isObject`, () => {
      expect(BasicValidation.isObject(value)).toBeTruthy();
    });
  }

  for (let value of new Array<any>(null, undefined, () => {}, false, "", "0", 7)) {
    it(`should fail if ${typeof value} (${value}) is provided to isObject`, () => {
      expect(BasicValidation.isObject(value)).toBeFalsy();
    });
  }

  for (let value of [null, undefined, {}, new String("5")]) {
    it(`should pass if ${typeof value} (${value}) is provided to isOptionalObject`, () => {
      expect(BasicValidation.isOptionalObject(value)).toBeTruthy();
    });
  }

  for (let value of new Array<any>(() => {}, false, "", "0", 7)) {
    it(`should fail if ${typeof value} (${value}) is provided to isOptionalObject`, () => {
      expect(BasicValidation.isOptionalObject(value)).toBeFalsy();
    });
  }

  for (let value of [0, 2, NaN, [], {}, () => {}, "", "123", false, true]) {
    it(`should pass if ${typeof value} (${JSON.stringify(value)}) is provided to isProvided`, () => {
      expect(BasicValidation.isProvided(value)).toBeTruthy();
    });
  }

  for (let value of new Array<any>(null, undefined)) {
    it(`should fail if ${typeof value} (${JSON.stringify(value)}) is provided to isProvided`, () => {
      expect(BasicValidation.isProvided(value)).toBeFalsy();
    });
  }

  it(`should pass if valid apiKey is provided to isApiKey`, () => {
    const API_KEY = "aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNz" +
        "Q4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh";
    expect(BasicValidation.isApiKey(API_KEY)).toBeTruthy();
  });

  for (let value of new Array<any>("", "0", "abc:bca", "aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGVCLXFhMi0wLTU4MThjN" +
      "2RjLTAtMzAyYzAyMTQyYTU1YjkzOWE3NDgxZDc0NmVmMjVjZmY5ZGVkNGNjYWExMmRjOWNlMDIxNDEzYzlmMTA3YWQ0MzQ1ZTdjYTg2NnU3")) {
    it(`should pass when window.atob() is not a function(IE9) if ${typeof value} (${JSON.stringify(value)})
     is provided to isApiKey`, () => {
      window.atob = undefined;
      expect(BasicValidation.isApiKey(value)).toBeTruthy();
    });
  }

  for (let value of new Array<any>(NaN, null, undefined, {}, [], () => {}, false, 3, 0, "", "0", 7, "abc:bca",
      "aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGVCLXFhMi0wLTU4MThjN2RjLTAtMzAyYzAyMTQ" +
      "yYTU1YjkzOWE3NDgxZDc0NmVmMjVjZmY5ZGVkNGNjYWExMmRjOWNlMDIxNDEzYzlmMTA3YWQ0MzQ1ZTdjYTg2NnU3")) {
    it(`should fail if ${typeof value} (${JSON.stringify(value)}) is provided to isApiKey`, () => {
      expect(BasicValidation.isApiKey(value)).toBeFalsy();
    });
  }

  for (let value of new Array<any>(NaN, null, undefined, {}, [], () => {}, false, 3)) {
    it(`should fail when window.atob() is not a function(IE9) if ${typeof value} (${JSON.stringify(value)}) is
     provided to isApiKey`, () => {
      window.atob = undefined;
      expect(BasicValidation.isApiKey(value)).toBeFalsy();
    });
  }

  it("should pass if valid email is provided to isEmail", () => {
    const EMAIL = "email@email.com";
    expect(BasicValidation.isEmail(EMAIL)).toBeTruthy();
  });

  it("should fail if invalid email is provided to isEmail", () => {
    const EMAIL = "emailemail@com";
    expect(BasicValidation.isEmail(EMAIL)).toBeFalsy();
  });

});

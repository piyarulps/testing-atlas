export namespace BasicValidation {
  export function isString(value: any): boolean {
    return typeof value === "string";
  }

  export function isOptionalString(value: any): boolean {
    return !isProvided(value) || isString(value);
  }

  export function isStringInvalid(value: string, maxLength: number): boolean {
    return !isProvided(value) || (!isString(value) || value.length > maxLength);
  }

  export function isNumber(value: any): boolean {
    return typeof value === "number";
  }

  export function isOptionalNumber(value: any): boolean {
    return !isProvided(value) || isNumber(value);
  }

  export function isFunction(value: any): boolean {
    return typeof value === "function";
  }

  export function isEmail(value: any): boolean {
    return /\S+@\S+\.\S+/.test(value);
  }

  export function isOptionalFunction(value: any): boolean {
    return !isProvided(value) || isFunction(value);
  }

  export function isObject(value: any): boolean {
    return typeof value === "object" && value !== null && Object.prototype.toString.call(value) !== "[object Array]";
  }

  export function isOptionalObject(value: any): boolean {
    return !isProvided(value) || isObject(value);
  }

  export function isArray(value: any): boolean {
    return Object.prototype.toString.call(value) === "[object Array]";
  }

  export function isOptionalArray(value: any): boolean {
    return !isProvided(value) || isArray(value);
  }

  export function isProvided(value: any): boolean {
    return value !== undefined && value !== null;
  }

  export function isBoolean(value: any): boolean {
    return typeof value === "boolean";
  }

  export function isOptionalBoolean(value: any): boolean {
    return !isProvided(value) || isBoolean(value);
  }

  export function isApiKey(value: any): boolean {
    try {
      return (isString(value) && !isFunction(window.atob) || window.atob(value).indexOf(":") !== -1);
    } catch (e) {}
    return false;
  }

  export function isMaxElevenDigits(value: number): boolean {
    return /^\d{0,11}$/.test(value.toString(10));
  }
}

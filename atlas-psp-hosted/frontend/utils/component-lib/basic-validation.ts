export class BasicValidation {
  private static countries = ['AF', 'AX', 'AL', 'DZ', 'AS', 'AD', 'AO', 'AI', 'AQ', 'AG',
    'AR', 'AM', 'AW', 'AU', 'AT', 'AZ', 'BS', 'BH', 'BD', 'BB', 'BY', 'BE', 'BZ', 'BJ',
    'BM', 'BT', 'BO', 'BQ', 'BA', 'BW', 'BV', 'BR', 'IO', 'BN', 'BG', 'BF', 'BI', 'KH',
    'CM', 'CA', 'CV', 'KY', 'CF', 'TD', 'CL', 'CN', 'CX', 'CC', 'CO', 'KM', 'CG', 'CD',
    'CK', 'CR', 'CI', 'HR', 'CU', 'CW', 'CY', 'CZ', 'DK', 'DJ', 'DM', 'DO', 'EC', 'EG',
    'SV', 'GQ', 'ER', 'EE', 'ET', 'FK', 'FO', 'FJ', 'FI', 'FR', 'GF', 'PF', 'TF', 'GA',
    'GM', 'GE', 'DE', 'GH', 'GI', 'GR', 'GL', 'GD', 'GP', 'GU', 'GT', 'GG', 'GN', 'GW',
    'GY', 'HT', 'HM', 'HN', 'HK', 'HU', 'IS', 'IN', 'ID', 'IR', 'IQ', 'IE', 'IM', 'IL',
    'IT', 'JM', 'JP', 'JE', 'JO', 'KZ', 'KE', 'KI', 'KP', 'KR', 'KW', 'KG', 'LA', 'LV',
    'LB', 'LS', 'LR', 'LY', 'LI', 'LT', 'LU', 'MO', 'MK', 'MG', 'MW', 'MY', 'MV', 'ML',
    'MT', 'MH', 'MQ', 'MR', 'MU', 'YT', 'MX', 'FM', 'MD', 'MC', 'MN', 'ME', 'MS', 'MA',
    'MZ', 'MM', 'NA', 'NR', 'NP', 'NC', 'NZ', 'NI', 'NE', 'NG', 'NU', 'NF', 'MP', 'NO',
    'OM', 'PK', 'PW', 'PS', 'PA', 'PG', 'PY', 'PE', 'PH', 'PN', 'PL', 'PT', 'PR', 'QA',
    'RE', 'RO', 'RU', 'RW', 'BL', 'SH', 'KN', 'LC', 'MF', 'VC', 'WS', 'SM', 'ST', 'SA',
    'SN', 'RS', 'SC', 'SL', 'SG', 'SX', 'SK', 'SI', 'SB', 'SO', 'ZA', 'GS', 'SS', 'ES',
    'LK', 'PM', 'SD', 'SR', 'SJ', 'SZ', 'SE', 'CH', 'SY', 'TW', 'TJ', 'TZ', 'TH', 'NL',
    'TL', 'TG', 'TK', 'TO', 'TT', 'TN', 'TR', 'TM', 'TC', 'TV', 'UG', 'UA', 'AE', 'GB',
    'US', 'UM', 'UY', 'UZ', 'VU', 'VA', 'VE', 'VN', 'VG', 'VI', 'WF', 'EH', 'YE', 'ZM',
    'ZW'];

  public static isString(value: any): boolean {
    return typeof value === 'string';
  }

  public static isOptionalString(value: any): boolean {
    return !BasicValidation.isProvided(value) || BasicValidation.isString(value);
  }

  public static isStringInvalid(value: string, maxLength: number): boolean {
    return !BasicValidation.isProvided(value) || !BasicValidation.isString(value) || value.length > maxLength;
  }

  public static isNumber(value: any): boolean {
    return typeof value === 'number';
  }

  public static isOptionalNumber(value: any): boolean {
    return !BasicValidation.isProvided(value) || BasicValidation.isNumber(value);
  }

  public static isFunction(value: any): boolean {
    return typeof value === 'function';
  }

  public static isOptionalFunction(value: any): boolean {
    return !BasicValidation.isProvided(value) || BasicValidation.isFunction(value);
  }

  public static isObject(value: any): boolean {
    return typeof value === 'object' && value !== null && Object.prototype.toString.call(value) !== '[object Array]';
  }

  public static isOptionalObject(value: any): boolean {
    return !BasicValidation.isProvided(value) || BasicValidation.isObject(value);
  }

  public static isArray(value: any): boolean {
    return Object.prototype.toString.call(value) === '[object Array]';
  }

  public static isOptionalArray(value: any): boolean {
    return !BasicValidation.isProvided(value) || BasicValidation.isArray(value);
  }

  public static isProvided(value: any): boolean {
    return value !== undefined && value !== null;
  }

  public static isBoolean(value: any): boolean {
    return typeof value === 'boolean';
  }

  public static isOptionalBoolean(value: any): boolean {
    return !BasicValidation.isProvided(value) || BasicValidation.isBoolean(value);
  }

  public static isApiKey(value: any): boolean {
    try {
      return (
        (BasicValidation.isString(value) && !BasicValidation.isFunction(window.atob))
          || window.atob(value).indexOf(':') !== -1
      );
    } catch (e) {
      return false;
    }
  }

  public static isSingleUseProfileToken(value: any): boolean {
    try {
      return /^[0-9a-zA-Z]{16}$/.test(value);
    } catch (e) {
      return false;
    }
  }

  public static isNumberInRange(value: number, start: number, end: number): boolean {
    return (
      BasicValidation.isNumber(value)
        && BasicValidation.isNumber(start)
        && BasicValidation.isNumber(end)
        && start <= value
        && value <= end
    );
  }

  public static isMaxNineDigits(value: number): boolean {
    return /^\d{0,9}$/.test(value.toString(10));
  }

  public static isCountryValid(value: any): boolean {
    const countryPattern = '^[A-Z]{2}$';
    return (
      BasicValidation.isString(value) && value.match(countryPattern) && BasicValidation.countries.indexOf(value) > -1
    );
  }

  public static isCurrencyValid(value: any): boolean {
    const currencyPattern = '^[A-Z]{3}$';
    return (BasicValidation.isString(value) && value.match(currencyPattern));
  }

  public static isDateValid(value: string): boolean {
    const dateRegExp = /^\d{4}-\d{2}-\d{2}$/;
    // eslint-disable-next-line
      return BasicValidation.isString(value) && dateRegExp.test(value) && !isNaN(Date.parse(value));
  }

  public static isDateTimeValid(value: string): boolean {
    const dateTimeRegExp = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;

    if (!BasicValidation.isProvided(value)) {
      return true;
    }

    // eslint-disable-next-line
      return BasicValidation.isString(value) && dateTimeRegExp.test(value) && !isNaN(Date.parse(value));
  }

  public static containsString(array: string[], value: string): boolean {
    return BasicValidation.isString(value) && array.indexOf(value) !== -1;
  }

  public static isOptionalArrayElement(values: Array<string>, value: string): boolean {
    return !BasicValidation.isProvided(value) || BasicValidation.containsString(values, value);
  }

  public static isOptionalNumberInRange(value: number, min: number, max: number): boolean {
    return !BasicValidation.isProvided(value) || BasicValidation.isNumberInRange(value, min, max);
  }

  public static isOptionalDateValid(value: string): boolean {
    return !BasicValidation.isProvided(value) || BasicValidation.isDateValid(value);
  }

  public static isAmountValid(amount: number, minAmount: number): boolean {
    return BasicValidation.isNumber(amount) && amount >= minAmount && BasicValidation.isMaxNineDigits(amount);
  }
}

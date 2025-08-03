import {
  APPLEPAY, BUTTON_COLORS, ButtonOption, Options, PAYMENT_METHODS, WHITE_OUTLINE_COLOR,
} from 'sdk/public-api';
import {
  BasicValidation, Environment, HostedError, HostedErrorEntity,
} from 'hosted-utils';
import { generateRandomString, matchError } from 'common/test-util';
import {
  isEnvironmentValid,
  validateButtonOptionsList,
  validateOptions,
  validateUpdateEnvironment,
} from 'sdk/options-validation';

const MAX_INPUT_LENGTH = 1024;
const INVALID_OBJECT_PARAMETERS: Array<any> = [
  '',
  [],
  null,
  undefined,
  0,
  (): void => { /* empty function */ },
];
const INVALID_STRING_PARAMETERS: Array<any> = [
  [],
  null,
  undefined,
  0,
  {},
  (): void => { /* empty function */ },
];
const PROVIDED_INVALID_PARAMETERS: Array<any> = [
  [],
  0,
  {},
  (): void => { /* empty function */ },
];

describe('Options validation', () => {
  let isStringSpy: jasmine.Spy;
  let isNumberSpy: jasmine.Spy;
  let isObjectSpy: jasmine.Spy;
  let isOptionalBooleanSpy: jasmine.Spy;
  let isStringInvalidSpy: jasmine.Spy;
  let options: Options;
  let expectedOptions: Options;

  beforeEach(() => {
    isStringSpy = spyOn(BasicValidation, 'isString').and.callThrough();
    isNumberSpy = spyOn(BasicValidation, 'isNumber').and.callThrough();
    spyOn(BasicValidation, 'isOptionalString').and.callThrough();
    isObjectSpy = spyOn(BasicValidation, 'isObject').and.callThrough();
    spyOn(BasicValidation, 'isProvided').and.callThrough();
    spyOn(BasicValidation, 'isApiKey').and.callThrough();
    isOptionalBooleanSpy = spyOn(BasicValidation, 'isOptionalBoolean').and.callThrough();
    spyOn(BasicValidation, 'isArray').and.callThrough();
    spyOn(BasicValidation, 'isOptionalArray').and.callThrough();
    isStringInvalidSpy = spyOn(BasicValidation, 'isStringInvalid').and.callThrough();
    spyOn(BasicValidation, 'isBoolean').and.callThrough();
    spyOn(Environment, 'validateRequest').and.callThrough();

    options = {
      currency: 'USD',
      amount: 1234,
      country: 'US',
      label: 'Label',
      requestShippingAddress: true,
      requestBillingAddress: true,
      environment: {
        url: 'example.com',
      },
    };

    expectedOptions = JSON.parse(JSON.stringify(options));
  });

  it('should not throw error for full valid options', () => {
    validateOptions(options);

    expect(isObjectSpy).toHaveBeenCalledWith(expectedOptions);
    expect(isStringSpy).toHaveBeenCalledWith(expectedOptions.currency);
    expect(isNumberSpy).toHaveBeenCalledWith(expectedOptions.amount);
    expect(isStringSpy).toHaveBeenCalledWith(expectedOptions.country);
    expect(isStringInvalidSpy).toHaveBeenCalledWith(expectedOptions.label, MAX_INPUT_LENGTH);
    expect(isOptionalBooleanSpy).toHaveBeenCalledWith(expectedOptions.requestShippingAddress);
    expect(isOptionalBooleanSpy).toHaveBeenCalledWith(expectedOptions.requestBillingAddress);
  });

  it('should not throw error for minimal valid options', () => {
    options = {
      currency: 'USD',
      amount: 1234,
      country: 'US',
      label: 'My eStore',
    };
    validateOptions(options);
  });

  INVALID_OBJECT_PARAMETERS.forEach((invalidOptions) => {
    it(`should throw error for invalid options - ${JSON.stringify(invalidOptions)}`, () => {
      options = invalidOptions;
      expectValidationError(options, HostedError.createInvalidOptionsArgumentError());
    });
  });

  INVALID_STRING_PARAMETERS.concat('ASDD').forEach((invalidCurrency) => {
    it(`should throw error for invalid currency - ${JSON.stringify(invalidCurrency)}`, () => {
      options.currency = invalidCurrency;
      expectValidationError(options, HostedError.createInvalidCurrencyError());
    });
  });

  INVALID_STRING_PARAMETERS.concat('123.123.123')
    .concat(-12333)
    .concat(1234567890)
    .forEach((invalidAmount) => {
      it(`should throw error for invalid amount - ${JSON.stringify(invalidAmount)}`, () => {
        options.amount = invalidAmount;
        expectValidationError(options, HostedError.createInvalidAmountError());
      });
    });

  INVALID_STRING_PARAMETERS.concat('ASD').forEach((invalidCountry) => {
    it(`should throw error for invalid amount - ${JSON.stringify(invalidCountry)}`, () => {
      options.country = invalidCountry;
      expectValidationError(options, HostedError.createInvalidCountryError());
    });
  });

  INVALID_STRING_PARAMETERS.concat(generateRandomString(MAX_INPUT_LENGTH + 1)).forEach((invalidLabel) => {
    it(`should throw error for invalid label - ${JSON.stringify(invalidLabel)}`, () => {
      options.label = invalidLabel;
      expectValidationError(options, HostedError.createInvalidLabelError());
    });
  });

  PROVIDED_INVALID_PARAMETERS.concat('true').forEach((invalidValue) => {
    it(`should throw error for invalid requestShippingAddress - ${JSON.stringify(invalidValue)}`, () => {
      options.requestShippingAddress = invalidValue;
      expectValidationError(options, HostedError.createInvalidRequestShippingAddressProvidedError());
    });
  });

  PROVIDED_INVALID_PARAMETERS.concat('true').forEach((invalidValue) => {
    it(`should throw error for invalid requestBillingAddress - ${JSON.stringify(invalidValue)}`, () => {
      options.requestBillingAddress = invalidValue;
      expectValidationError(options, HostedError.createInvalidRequestBillingAddressProvidedError());
    });
  });

  it('should throw error for invalid environment', () => {
    options.environment = 'qa';
    testValidationError(
      isEnvironmentValid,
      options,
      HostedError.createEnvironmentDoesntMatchError(options.environment),
    );
  });
});

describe('Button options validation', () => {
  let isStringSpy: jasmine.Spy;
  let isOptionalStringSpy: jasmine.Spy;
  let isObjectSpy: jasmine.Spy;
  let isProvidedSpy: jasmine.Spy;
  let isArraySpy: jasmine.Spy;
  let buttonOptions: ButtonOption[];

  beforeEach(() => {
    buttonOptions = [
      {
        paymentMethod: APPLEPAY,
        selector: '123',
        color: WHITE_OUTLINE_COLOR,
      },
    ];

    isStringSpy = spyOn(BasicValidation, 'isString').and.callThrough();
    isOptionalStringSpy = spyOn(BasicValidation, 'isOptionalString').and.callThrough();
    isObjectSpy = spyOn(BasicValidation, 'isObject').and.callThrough();
    isProvidedSpy = spyOn(BasicValidation, 'isProvided').and.callThrough();
    isArraySpy = spyOn(BasicValidation, 'isArray').and.callThrough();
  });

  it('should not throw error for full valid button options', () => {
    validateButtonOptionsList(buttonOptions);
    expect(isArraySpy).toHaveBeenCalled();
    expect(isObjectSpy).toHaveBeenCalled();
    expect(isStringSpy).toHaveBeenCalled();
    expect(isOptionalStringSpy).toHaveBeenCalled();
    expect(isProvidedSpy).toHaveBeenCalled();
  });

  for (const buttonOption of [null, undefined, '', 4, {}, [1, 2, 3]]) {
    it(`should throw error for '${JSON.stringify(buttonOption)}' button options`, () => {
      expectButtonsValidationError(buttonOption as ButtonOption[], HostedError.createInvalidOptionsArgumentError());
    });
  }

  it('should not throw error if color is missing in button options', () => {
    const colorlessOptions = buttonOptions.map((x) => {
      x.color = null;
      return x;
    });
    validateButtonOptionsList(colorlessOptions);
  });

  BUTTON_COLORS.forEach((color) => {
    it(`should not throw error for '${color}' button color`, () => {
      const colorlessOptions = buttonOptions.map((x) => {
        x.color = color;
        return x;
      });
      validateButtonOptionsList(colorlessOptions);
    });
  });

  ['red', 'blue', 'orange', 'default', 'undefined', '', '123'].forEach((color) => {
    it(`should throw error for '${color}' button color`, () => {
      const colorlessOptions = buttonOptions.map((x) => {
        x.color = color;
        return x;
      });
      expectButtonsValidationError(colorlessOptions, HostedError.createInvalidButtonColorError());
    });
  });

  PAYMENT_METHODS.forEach((paymentMethod) => {
    it(`should not throw error for '${paymentMethod}' payment method`, () => {
      const paymentMethods = buttonOptions.map((x) => {
        x.paymentMethod = paymentMethod;
        return x;
      });
      validateButtonOptionsList(paymentMethods);
    });
  });

  ['samsung', 'goole', 'googlepay', 'applepay', 'undefined', '', '123', [1, 2, 3]].forEach((paymentMethod) => {
    it(`should throw error for '${paymentMethod}' payment method`, () => {
      const paymentMethods: ButtonOption[] = buttonOptions.map((x) => {
        x.paymentMethod = paymentMethod as string;
        return x;
      });
      expectButtonsValidationError(
        paymentMethods,
        HostedError.createInvalidPaymentMethodError(paymentMethod as string),
      );
    });
  });

  it('should throw error for undefined selector in button options', () => {
    const invalidCorrelationIds = buttonOptions.map((x) => {
      x.selector = null;
      return x;
    });
    expectButtonsValidationError(invalidCorrelationIds, HostedError.createInvalidContainerIdError());
  });

  ['buy', 'pay', 'donate', undefined].forEach((buttonType) => {
    it(`should not throw for ${buttonType} button type`, () => {
      const validButtonOptions = buttonOptions.map((x) => {
        x.type = buttonType;
        return x;
      });
      validateButtonOptionsList(validButtonOptions);
    });
  });

  PROVIDED_INVALID_PARAMETERS.forEach((buttonType) => {
    it(`should throw error for ${buttonType} button type`, () => {
      const invalidButtonOptions: ButtonOption[] = buttonOptions.map((x) => {
        x.type = buttonType as string;
        return x;
      });
      expectButtonsValidationError(invalidButtonOptions, HostedError.createInvalidButtonTypeError());
    });
  });

  [
    ['master card'],
    [12],
    [undefined],
    [null],
    [(): void => { /* empty function */ }],
    [{}],
  ].forEach((supportedNetworks) => {
    it(`should throw error for invalid supportedNetworks - ${supportedNetworks}`, () => {
      (buttonOptions[0] as any).supportedNetworks = supportedNetworks;
      expectButtonsValidationError(
        buttonOptions,
        HostedError.createTokenizeInvalidFieldsError([
          {
            field: 'supportedNetworks',
            message:
              "doesn't match any of the predefined values "
              + `(possible: amex, discover, mastercard, visa, interac; actual: ${supportedNetworks})`,
          },
        ]),
      );
    });
  });

  [123, 'visa', (): void => { /* empty function */ }, {}, []].forEach((supportedNetworks) => {
    it(`should throw error for invalid supportedNetworks array - ${supportedNetworks}`, () => {
      (buttonOptions[0] as any).supportedNetworks = supportedNetworks;
      expectButtonsValidationError(
        buttonOptions,
        HostedError.createTokenizeInvalidFieldsError([
          {
            field: 'supportedNetworks',
            message: 'should be a valid array of strings with length between 1 and 5',
          },
        ]),
      );
    });
  });

  it('should pass for valid supportedNetworks', () => {
    const VALID_SUPPORTED_NETWORKS = ['VISA', 'mastercard', 'AmEx', 'Discover'];
    buttonOptions[0].supportedNetworks = VALID_SUPPORTED_NETWORKS;
    validateButtonOptionsList(buttonOptions);
    expect(isProvidedSpy).toHaveBeenCalledWith(VALID_SUPPORTED_NETWORKS);
    expect(isArraySpy).toHaveBeenCalledWith(VALID_SUPPORTED_NETWORKS);
    VALID_SUPPORTED_NETWORKS.forEach((network) => {
      expect(isStringSpy).toHaveBeenCalledWith(network);
    });
  });
});

describe('Update options environment validation', () => {
  let isProvidedSpy: jasmine.Spy;
  let isStringSpy: jasmine.Spy;

  beforeEach(() => {
    isProvidedSpy = spyOn(BasicValidation, 'isProvided').and.callThrough();
    isStringSpy = spyOn(BasicValidation, 'isString').and.callThrough();
  });

  it('should not throw error for valid environments', () => {
    validateUpdateEnvironment('TEST', 'TEST');

    expect(isProvidedSpy).toHaveBeenCalledTimes(2);
    expect(isProvidedSpy.calls.allArgs()).toEqual([['TEST'], ['TEST']]);
    expect(isStringSpy).toHaveBeenCalledWith('TEST');
  });

  it('should not throw error for valid environments', () => {
    validateUpdateEnvironment({ url: 'PROD' }, { url: 'PROD' });
  });

  [
    { currentEnvironment: undefined as any, updateEnvironment: undefined as any },
    { currentEnvironment: null, updateEnvironment: null },
    { currentEnvironment: undefined, updateEnvironment: null },
    { currentEnvironment: null, updateEnvironment: undefined },
  ].forEach((context) => {
    it(
      `should not throw error for currentEnvironment=${JSON.stringify(context.currentEnvironment)};`
        + `updateEnvironment=${JSON.stringify(context.updateEnvironment)}`,
      () => {
        validateUpdateEnvironment(context.currentEnvironment, context.updateEnvironment);
      },
    );
  });

  [
    { currentEnvironment: 'TEST', updateEnvironment: 'PROD' },
    { currentEnvironment: { url: 'TEST' }, updateEnvironment: { url: 'PROD' } },
    { currentEnvironment: { url: 'TEST' }, updateEnvironment: 'TEST' },
    { currentEnvironment: 'TEST', updateEnvironment: { url: 'TEST' } },
    { currentEnvironment: undefined, updateEnvironment: 'TEST' },
    { currentEnvironment: null, updateEnvironment: { url: 'TEST' } },
    {
      currentEnvironment: 'TEST',
      updateEnvironment: {
        toString(): string {
          return 'TEST';
        },
      },
    },
  ].forEach((context) => {
    it(
      `should throw error for currentEnvironment=${context.currentEnvironment} and `
        + `updateEnvironment=${context.updateEnvironment}`,
      () => {
        testValidateUpdateEnvironmentError(context.currentEnvironment, context.updateEnvironment);
      },
    );
  });

  function testValidateUpdateEnvironmentError(currentEnvironment: any, updateEnvironment: any): void {
    try {
      validateUpdateEnvironment(currentEnvironment, updateEnvironment);
      fail('Should have thrown error.');
    } catch (error) {
      matchError(error, HostedError.createEnvironmentCantBeChangedError());
    }
  }
});

function expectValidationError(options: any, expectedError: HostedErrorEntity): void {
  testValidationError(validateOptions, options, expectedError);
}

function expectButtonsValidationError(options: ButtonOption[], expectedError: HostedErrorEntity): void {
  testValidationError(validateButtonOptionsList, options, expectedError);
}

function testValidationError(func: (options: any) => void, options: any, expectedError: HostedErrorEntity): void {
  try {
    func(options);
    fail(`Should have thrown '${expectedError.message}' error!`);
  } catch (actualError) {
    matchError(actualError, expectedError);
  }
}

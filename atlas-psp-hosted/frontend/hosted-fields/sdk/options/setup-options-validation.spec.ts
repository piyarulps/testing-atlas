import { HostedFieldsOptions } from 'sdk/options/setup-options';
import { validateSetupOptions } from 'sdk/options/setup-options-validation';
import {
  BasicValidation, Environment, HostedError, HostedErrorEntity, Style,
} from 'hosted-utils';
import { createContainers, matchErrorResponse } from 'sdk/spec-util.spec';
import { HostedFieldsOptionsWrapper, FIELD_CONTAINER_ATTRIBUTE as PAYSAFE_ATTRIBUTE } from 'sdk/options/setup-options-wrapper';

describe('[UNIT TEST] Validate setup options.', () => {
  const optionsDate: HostedFieldsOptions = {
    fields: {
      cardNumber: { selector: '.card-number' },
      cvv: { selector: '.cvv' },
      expiryDate: { selector: '.expiry-date' },
    },
  };
  const optionsYearAndMonth: HostedFieldsOptions = {
    fields: {
      cardNumber: { selector: '.card-number' },
      cvv: { selector: '.cvv' },
      expiryYear: { selector: '.expiry-year' },
      expiryMonth: { selector: '.expiry-month' },
    },
  };

  let isObjectSpy: jasmine.Spy;
  let isOptionalStringSpy: jasmine.Spy;
  let isOptionalNumberSpy: jasmine.Spy;
  let isStringSpy: jasmine.Spy;
  let environmentValidateSpy: jasmine.Spy;
  let isOptionalBooleanSpy: jasmine.Spy;

  beforeEach(() => {
    isObjectSpy = spyOn(BasicValidation, 'isObject').and.callThrough();
    isOptionalStringSpy = spyOn(BasicValidation, 'isOptionalString').and.callThrough();
    isOptionalNumberSpy = spyOn(BasicValidation, 'isOptionalNumber').and.callThrough();
    isStringSpy = spyOn(BasicValidation, 'isString').and.callThrough();
    environmentValidateSpy = spyOn(Environment, 'validate').and.callThrough();
    isOptionalBooleanSpy = spyOn(BasicValidation, 'isOptionalBoolean').and.callThrough();
  });

  afterEach(() =>
    $('body').empty());

  it('should throw HostedFieldsError if options is 1234', () => {
    const invalidOptions = 1234 as any;
    callOptionsValidation(
      new HostedFieldsOptionsWrapper(invalidOptions),
      HostedError.createInvalidOptionsArgumentError(),
    );
    expect(isObjectSpy).toHaveBeenCalledWith(1234);
  });

  it('should pass if options is {}', () => {
    const validOptions = {};
    createContainers(PAYSAFE_ATTRIBUTE, ['card-number', 'cvv', 'expiry-date']);
    validateSetupOptions(new HostedFieldsOptionsWrapper(validOptions));
    expect(isObjectSpy).toHaveBeenCalledWith({});
  });

  it('should throw HostedFieldsError if fields with wrong selectors are passed', () => {
    callOptionsValidation(
      new HostedFieldsOptionsWrapper(optionsDate),
      HostedError.createNoContainerElementFoundError('card number'),
    );
  });

  it('should throw HostedFieldsError if no fields are passed and containers attributes are missing', () => {
    callOptionsValidation(
      new HostedFieldsOptionsWrapper({}),
      HostedError.createNoContainerElementFoundError('card number'),
    );
  });

  it('should pass if fields with correct selectors are provided, including expiry date', () => {
    createContainers('class', ['card-number', 'cvv', 'expiry-date']);
    validateSetupOptions(new HostedFieldsOptionsWrapper(optionsDate));
  });

  it('should pass if fields with correct selectors are provided, including expiry year and month', () => {
    createContainers('class', ['card-number', 'cvv', 'expiry-year', 'expiry-month']);
    validateSetupOptions(new HostedFieldsOptionsWrapper(optionsYearAndMonth));
  });

  it('should pass if DOM attributes were set correctly, including expiry date', () => {
    createContainers(PAYSAFE_ATTRIBUTE, ['card-number', 'cvv', 'expiry-date']);
    validateSetupOptions(new HostedFieldsOptionsWrapper({}));
  });

  it('should pass if DOM attributes were set correctly, including expiry year and month', () => {
    createContainers(PAYSAFE_ATTRIBUTE, ['card-number', 'cvv', 'expiry-year', 'expiry-month']);
    validateSetupOptions(new HostedFieldsOptionsWrapper({}));
  });

  it('should throw HostedFieldsError if both expiryDate and expiryMonth and/or expiryYear are passed', () => {
    const passedOptions = $.extend(true, {}, optionsYearAndMonth);
    passedOptions.fields.expiryDate = {
      selector: '.expiry-date',
    };
    createContainers('class', ['card-number', 'cvv', 'expiry-date', 'expiry-month', 'expiry-year']);
    callOptionsValidation(
      new HostedFieldsOptionsWrapper(passedOptions),
      HostedError.createMixedExpiryDateConfigurationError(),
    );
  });

  it('should throw HostedFieldsError if multiple containers are found for selector', () => {
    const passedOptions = $.extend(true, {}, optionsDate);
    passedOptions.fields.expiryDate = {
      selector: 'div',
    };
    createContainers('class', ['card-number', 'cvv', 'expiry-date']);
    callOptionsValidation(
      new HostedFieldsOptionsWrapper(passedOptions),
      HostedError.createMoreThanOneContainerFoundError('expiry date'),
    );
  });

  it('should throw HostedFieldsError if the same container is selected for more than one field', () => {
    const passedOptions = $.extend(true, {}, optionsDate);
    passedOptions.fields.expiryDate = {
      selector: '.cvv',
    };
    createContainers('class', ['card-number', 'cvv']);
    callOptionsValidation(
      new HostedFieldsOptionsWrapper(passedOptions),
      HostedError.createSameContainerFoundForError('expiry date', 'cvv'),
    );
  });

  it('should throw HostedFieldsError if selectors are specified only for some of the fields', () => {
    const passedOptions = $.extend(true, {}, optionsDate);
    passedOptions.fields.expiryDate = {
      placeholder: 'Expiry Date',
    };
    callOptionsValidation(
      new HostedFieldsOptionsWrapper(passedOptions),
      HostedError.createInvalidSelectorsConfigurationError(),
    );
  });

  it('should pass if fields are passed and none of them have selector', () => {
    createContainers(PAYSAFE_ATTRIBUTE, ['card-number', 'cvv', 'expiry-date']);
    const optionsWithoutSelectors: HostedFieldsOptions = {
      fields: {
        cardNumber: { placeholder: 'Card number' },
        cvv: { placeholder: 'CVV' },
        expiryDate: { placeholder: 'Expiry Date' },
      },
    };
    validateSetupOptions(new HostedFieldsOptionsWrapper(optionsWithoutSelectors));
  });

  it('should pass if style is valid', () => {
    createContainers(PAYSAFE_ATTRIBUTE, ['card-number', 'cvv', 'expiry-date']);
    const style: Style = {
      input: {
        color: 'blue',
        opacity: 0.5,
      },
      '.invalid': undefined,
    };
    const options: HostedFieldsOptions = {
      style,
    };
    validateSetupOptions(new HostedFieldsOptionsWrapper(options));
    expect(isObjectSpy).toHaveBeenCalledWith(style);
  });

  it('should pass if style is empty', () => {
    createContainers(PAYSAFE_ATTRIBUTE, ['card-number', 'cvv', 'expiry-date']);
    const options: HostedFieldsOptions = {
      style: {},
    };
    validateSetupOptions(new HostedFieldsOptionsWrapper(options));
    expect(isObjectSpy).toHaveBeenCalledWith({});
  });

  it('should pass if style selector is empty', () => {
    createContainers(PAYSAFE_ATTRIBUTE, ['card-number', 'cvv', 'expiry-date']);
    const style: Style = {
      input: {},
    };
    const options: HostedFieldsOptions = {
      style,
    };
    validateSetupOptions(new HostedFieldsOptionsWrapper(options));
    expect(isObjectSpy).toHaveBeenCalledWith(style);
  });

  it("should throw HostedFieldsError if style is '[]'", () => {
    createContainers(PAYSAFE_ATTRIBUTE, ['card-number', 'cvv', 'expiry-date']);
    const options: HostedFieldsOptions = {};
    options.style = [] as any;
    callOptionsValidation(new HostedFieldsOptionsWrapper(options), HostedError.createInvalidStyleOptionsError());
    expect(isObjectSpy).toHaveBeenCalledWith([]);
  });

  it("should throw HostedFieldsError if style selector is '[]'", () => {
    createContainers(PAYSAFE_ATTRIBUTE, ['card-number', 'cvv', 'expiry-date']);
    const options: HostedFieldsOptions = {
      style: {},
    };
    options.style.input = [] as any;
    callOptionsValidation(
      new HostedFieldsOptionsWrapper(options),
      HostedError.createCssSelectorValueNotAnObject('input'),
    );
    expect(isObjectSpy).toHaveBeenCalledWith([]);
  });

  it("should throw HostedFieldsError if css property value is '[]'", () => {
    createContainers(PAYSAFE_ATTRIBUTE, ['card-number', 'cvv', 'expiry-date']);
    const options: HostedFieldsOptions = {
      style: {
        input: {},
      },
    };
    options.style.input.color = [] as any;
    callOptionsValidation(
      new HostedFieldsOptionsWrapper(options),
      HostedError.createCssPropertyShouldStringOrNumber('input', 'color'),
    );
    expect(isObjectSpy).toHaveBeenCalledWith(options.style);
    expect(isOptionalStringSpy).toHaveBeenCalledWith([]);
    expect(isOptionalNumberSpy).toHaveBeenCalledWith([]);
  });

  it('should throw error if the placeholder is not string - []', () => {
    createContainers('class', ['card-number', 'cvv', 'expiry-date']);
    const passedOptions = $.extend(true, {}, optionsDate);
    passedOptions.fields.cvv.placeholder = [] as any;
    callOptionsValidation(
      new HostedFieldsOptionsWrapper(passedOptions),
      HostedError.createPlaceholderShouldBeStringError('cvv'),
    );
    expect(isOptionalStringSpy).toHaveBeenCalledWith([]);
  });

  it('should throw error if the accessibilityLabel is not string - []', () => {
    createContainers('class', ['card-number', 'cvv', 'expiry-date']);
    const passedOptions = $.extend(true, {}, optionsDate);
    passedOptions.fields.cvv.accessibilityLabel = [] as any;
    callOptionsValidation(
      new HostedFieldsOptionsWrapper(passedOptions),
      HostedError.createAccessibilityLabelShouldBeStringError('cvv'),
    );
    expect(isOptionalStringSpy).toHaveBeenCalledWith([]);
  });

  it('should throw error if the accessibilityErrorMessage is not string - []', () => {
    createContainers('class', ['card-number', 'cvv', 'expiry-date']);
    const passedOptions = $.extend(true, {}, optionsDate);
    passedOptions.fields.cvv.accessibilityErrorMessage = [] as any;
    callOptionsValidation(
      new HostedFieldsOptionsWrapper(passedOptions),
      HostedError.createAccessibilityErrorMessageShouldBeStringError('cvv'),
    );
    expect(isOptionalStringSpy).toHaveBeenCalledWith([]);
  });

  it('should throw error if the iframeTitle is not string - []', () => {
    createContainers('class', ['card-number', 'cvv', 'expiry-date']);
    const passedOptions = $.extend(true, {}, optionsDate);
    passedOptions.fields.cvv.iframeTitle = [] as any;
    callOptionsValidation(
      new HostedFieldsOptionsWrapper(passedOptions),
      HostedError.createIframeTitleShouldBeStringError('cvv'),
    );
    expect(isOptionalStringSpy).toHaveBeenCalledWith([]);
  });

  it('should throw error if card number separator is invalid - 1234', () => {
    createContainers('class', ['card-number', 'cvv', 'expiry-date']);
    const optionsWrapper = new HostedFieldsOptionsWrapper(optionsDate);
    spyOn(optionsWrapper, 'getCardNumberSeparator').and.returnValue(1234 as any);
    callOptionsValidation(optionsWrapper, HostedError.createCardNumberSeparatorShouldBeStringError());
    expect(isStringSpy).toHaveBeenCalledWith(1234);
  });

  it('should pass if valid card number separator is supplied', () => {
    createContainers('class', ['card-number', 'cvv', 'expiry-date']);
    const optionsWrapper = new HostedFieldsOptionsWrapper(optionsDate);
    spyOn(optionsWrapper, 'getCardNumberSeparator').and.returnValue('-');
    validateSetupOptions(optionsWrapper);
    expect(isStringSpy).toHaveBeenCalledWith('-');
  });

  it('should delegate environment validation', () => {
    createContainers(PAYSAFE_ATTRIBUTE, ['card-number', 'cvv', 'expiry-date']);
    const optionsWrapper = new HostedFieldsOptionsWrapper({ environment: 'TEST' });
    validateSetupOptions(optionsWrapper);
    expect(environmentValidateSpy).toHaveBeenCalledWith('TEST');
  });

  it('should delegate environment validation when no options are provided', () => {
    createContainers(PAYSAFE_ATTRIBUTE, ['card-number', 'cvv', 'expiry-date']);
    const optionsWrapper = new HostedFieldsOptionsWrapper(null);
    validateSetupOptions(optionsWrapper);
    expect(environmentValidateSpy).toHaveBeenCalledWith(undefined);
  });

  it('should throw error if invalid environment is provided', () => {
    createContainers(PAYSAFE_ATTRIBUTE, ['card-number', 'cvv', 'expiry-date']);
    const optionsWrapper = new HostedFieldsOptionsWrapper({ environment: 'SANDBOX' });
    callOptionsValidation(optionsWrapper, HostedError.createEnvironmentDoesntMatchError('SANDBOX'));
    expect(environmentValidateSpy).toHaveBeenCalledWith('SANDBOX');
  });

  it('should throw error if the initializationTimeout is not number - []', () => {
    createContainers('class', ['card-number', 'cvv', 'expiry-date']);
    const optionsWrapper = new HostedFieldsOptionsWrapper({ initializationTimeout: [] as any });
    callOptionsValidation(optionsWrapper, HostedError.createInvalidInitializationTimeout());
    expect(isOptionalNumberSpy).toHaveBeenCalledWith([]);
  });

  it('should throw error if the optional is not boolean - {}', () => {
    createContainers('class', ['card-number', 'cvv', 'expiry-date']);
    const optionsWrapper = new HostedFieldsOptionsWrapper({
      fields: {
        cardNumber: { selector: '.card-number' },
        cvv: { selector: '.cvv', optional: {} as any },
        expiryDate: { selector: '.expiry-date' },
      },
    });
    callOptionsValidation(optionsWrapper, HostedError.createInvalidOptionalCvvProvidedError());
    expect(isOptionalBooleanSpy).toHaveBeenCalledWith({});
  });

  it('should throw error if the optional is in wrong field', () => {
    createContainers('class', ['card-number', 'cvv', 'expiry-date']);
    const optionsWrapper = new HostedFieldsOptionsWrapper({
      fields: {
        cardNumber: { selector: '.card-number', optional: true },
        cvv: { selector: '.cvv' },
        expiryDate: { selector: '.expiry-date' },
      },
    });
    callOptionsValidation(optionsWrapper, HostedError.createInvalidFieldParameterError('card number', 'optional'));
  });

  it('should throw error if the mask is not boolean - {}', () => {
    createContainers('class', ['card-number', 'cvv', 'expiry-date']);
    const optionsWrapper = new HostedFieldsOptionsWrapper({
      fields: {
        cardNumber: { selector: '.card-number' },
        cvv: { selector: '.cvv', mask: {} as any },
        expiryDate: { selector: '.expiry-date' },
      },
    });
    callOptionsValidation(
      optionsWrapper,
      HostedError.createTokenizeInvalidFieldsError([
        {
          field: 'fields.cvv.mask',
          message: 'should be a valid boolean',
        },
      ]),
    );
    expect(isOptionalBooleanSpy).toHaveBeenCalledWith({});
  });

  it('should throw error if the mask is in wrong field', () => {
    createContainers('class', ['card-number', 'cvv', 'expiry-date']);
    const optionsWrapper = new HostedFieldsOptionsWrapper({
      fields: {
        cardNumber: { selector: '.card-number', mask: true },
        cvv: { selector: '.cvv' },
        expiryDate: { selector: '.expiry-date' },
      },
    });
    callOptionsValidation(optionsWrapper, HostedError.createInvalidFieldParameterError('card number', 'mask'));
  });

  function callOptionsValidation(optionsWrapper: HostedFieldsOptionsWrapper, expectedError: HostedErrorEntity): void {
    try {
      validateSetupOptions(optionsWrapper);
      fail('Should have thrown error.');
    } catch (actualError) {
      matchErrorResponse(actualError, expectedError);
    }
  }
});

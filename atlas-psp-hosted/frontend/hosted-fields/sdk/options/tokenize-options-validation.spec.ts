import { matchErrorResponse } from 'sdk/spec-util.spec';
import { TokenizeOptions } from 'sdk/options/tokenize-options';
import { validateTokenizeOptions } from 'sdk/options/tokenize-options-validation';
import {
  BasicValidation, HostedError, HostedErrorEntity, ThreeDSv2Validation,
} from 'hosted-utils';

describe('[UNIT TEST] Validate tokenize options.', () => {
  let options: TokenizeOptions;

  const STRING_161
    = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Fusce vitae nisi porttitor, finibus '
    + 'dui eu, rhoncus est. Ut metus eros, ultricies quis tellus in, congue';

  const THREE_DS_V2_ERROR = {
    code: '9999',
    detailedMessage: 'the 3ds v2 error validation',
    displayMessage: 'the 3ds v2 error',
    correlationsId: 'the id',
  };

  let isObjectSpy: jasmine.Spy;
  let isStringSpy: jasmine.Spy;
  let isProvidedSpy: jasmine.Spy;
  let isNumberSpy: jasmine.Spy;
  let isCurrencyValidSpy: jasmine.Spy;
  let isCountryValidSpy: jasmine.Spy;
  let isOptionalBooleanSpy: jasmine.Spy;
  let isOptionalArrayElementSpy: jasmine.Spy;
  let validateThreeDSv2OptionsSpy: jasmine.Spy;
  let isAmountValidSpy: jasmine.Spy;

  beforeEach(() => {
    isObjectSpy = spyOn(BasicValidation, 'isObject').and.callThrough();
    isStringSpy = spyOn(BasicValidation, 'isString').and.callThrough();
    isProvidedSpy = spyOn(BasicValidation, 'isProvided').and.callThrough();
    isNumberSpy = spyOn(BasicValidation, 'isNumber').and.callThrough();
    isCurrencyValidSpy = spyOn(BasicValidation, 'isCurrencyValid').and.callThrough();
    isCountryValidSpy = spyOn(BasicValidation, 'isCountryValid').and.callThrough();
    isOptionalBooleanSpy = spyOn(BasicValidation, 'isOptionalBoolean').and.callThrough();
    isOptionalArrayElementSpy = spyOn(BasicValidation, 'isOptionalArrayElement').and.callThrough();
    isAmountValidSpy = spyOn(BasicValidation, 'isAmountValid').and.callThrough();

    options = {
      threeDS: {
        amount: 5,
        currency: 'USD',
        accountId: 123,
      },
      vault: {
        holderName: 'John Smith',
        billingAddress: {
          country: 'CA',
          zip: 'M5H',
          state: 'ON',
          city: 'Smiths Falls',
          street: 'Aberdeen Ave',
          street2: 'No. 96',
          useAsShippingAddress: false,
        },
        shippingAddress: {
          street: '4th Floor',
          street2: 'Unit #34',
          city: 'San Jose',
          country: 'US',
          zip: '95131',
          state: 'CA',
          shipMethod: 'S',
        },
      },
    };
  });

  it('should pass if threeDS is undefined', () => {
    options.threeDS = undefined;
    validateTokenizeOptions(options);
    expect(isProvidedSpy).toHaveBeenCalledWith(undefined);
  });

  it('should pass if tokenize options is {}', () => {
    validateTokenizeOptions({});
    expect(isProvidedSpy).toHaveBeenCalledWith({});
    expect(isObjectSpy).toHaveBeenCalledWith({});
  });

  it('should pass if vault is {}', () => {
    options.vault = {};
    validateTokenizeOptions(options);
    expect(isProvidedSpy).toHaveBeenCalledWith({});
    expect(isObjectSpy).toHaveBeenCalledWith({});
  });

  it('should pass if billingAddress is null', () => {
    options.vault.billingAddress = null;
    validateTokenizeOptions(options);
    expect(isProvidedSpy).toHaveBeenCalledWith(null);
  });

  it('should pass if shippingAddress is null', () => {
    options.vault.shippingAddress = null;
    validateTokenizeOptions(options);
    expect(isProvidedSpy).toHaveBeenCalledWith(null);
  });

  it('should throw HostedFieldsError if tokenize options is 1234', () => {
    const error = testTokenizeValidationViolation(1234 as any);
    matchErrorResponse(error, HostedError.createInvalidOptionsArgumentError());
    expect(isProvidedSpy).toHaveBeenCalledWith(1234);
    expect(isObjectSpy).toHaveBeenCalledWith(1234);
  });

  it('should throw HostedFieldsError if tokenize threeDS is 1234', () => {
    options.threeDS = 1234 as any;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidThreeDS());
    expect(isProvidedSpy).toHaveBeenCalledWith(1234);
    expect(isObjectSpy).toHaveBeenCalledWith(1234);
  });

  it('should throw HostedFieldsError if tokenize vault is 1234', () => {
    options.vault = 1234 as any;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidVault());
    expect(isProvidedSpy).toHaveBeenCalledWith(1234);
    expect(isObjectSpy).toHaveBeenCalledWith(1234);
  });

  it('should throw HostedFieldsError if tokenize billingAddress is 1234', () => {
    options.vault.billingAddress = 1234 as any;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidBillingAddress());
    expect(isProvidedSpy).toHaveBeenCalledWith(1234);
    expect(isObjectSpy).toHaveBeenCalledWith(1234);
  });

  it('should throw HostedFieldsError if tokenize shippingAddress is 1234', () => {
    options.vault.shippingAddress = 1234 as any;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidShippingAddress());
    expect(isProvidedSpy).toHaveBeenCalledWith(1234);
    expect(isObjectSpy).toHaveBeenCalledWith(1234);
  });

  it('should throw HostedFieldsError if tokenize threeDs.maxAuthorizationsForInstalmentPayment is invalid.', () => {
    options.threeDS.initialPurchaseTime = 'invalid_date_time';
    const error = testTokenizeValidationViolation(options);
    expect(error.code).toBe('9003');
    expect(error.detailedMessage).toBe('Invalid fields: threeDS.initialPurchaseTime.');
    expect(error.displayMessage).toBe('Invalid fields: threeDS.initialPurchaseTime.');
    expect(error.fieldErrors).toBeDefined();
    expect(error.fieldErrors.length).toBe(1);
    expect(error.fieldErrors[0].field).toBe('threeDS.initialPurchaseTime');
    expect(error.fieldErrors[0].message).toBe(
      'should be a valid ISO 8601 date time format, i.e., YYYY-MM-DDTHH:MM:SSZ',
    );
  });

  it('should pass if options is filled and everything is valid', () => {
    validateTokenizeOptions(options);
  });

  it('should pass without threeDS', () => {
    options.threeDS = undefined;
    validateTokenizeOptions(options);
  });

  it('should pass without vault', () => {
    options.vault = undefined;
    validateTokenizeOptions(options);
  });

  it('should pass without billingAddress', () => {
    options.vault.billingAddress = undefined;
    validateTokenizeOptions(options);
  });

  it('should pass without holderName', () => {
    options.vault.holderName = undefined;
    validateTokenizeOptions(options);
  });

  it('should throw HostedFieldsError if threeDS amount is undefined', () => {
    options.threeDS.amount = undefined;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidThreeDSAmountError());
    expect(isAmountValidSpy).toHaveBeenCalledWith(undefined, 1);
  });

  it('should throw HostedFieldsError if threeDS amount contains more the 9 digits', () => {
    const invalidAmount = 1234567890;
    options.threeDS.amount = invalidAmount;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidThreeDSAmountError());
    expect(isAmountValidSpy).toHaveBeenCalledWith(invalidAmount, 1);
  });

  it('should throw HostedFieldsError if threeDS accountId is undefined', () => {
    options.threeDS.accountId = undefined;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidThreeDSAccountIdError());
    expect(isNumberSpy).toHaveBeenCalledWith(undefined);
  });

  it('should throw HostedFieldsError if threeDS currency is undefined', () => {
    options.threeDS.currency = undefined;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidThreeDSCurrencyError());
    expect(isCurrencyValidSpy).toHaveBeenCalledWith(undefined);
  });

  it('should throw HostedFieldsError if vault holderName is too long string', () => {
    options.vault.holderName = STRING_161;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidHolderNameError());
    expect(isProvidedSpy).toHaveBeenCalledWith(STRING_161);
    expect(isStringSpy).toHaveBeenCalledWith(STRING_161);
  });

  it('should throw HostedFieldsError if billingAddress country is undefined', () => {
    options.vault.billingAddress.country = undefined;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidBillingAddressCountryError());
    expect(isCountryValidSpy).toHaveBeenCalledWith(undefined);
  });

  it('should throw HostedFieldsError if billingAddress zip is undefined', () => {
    options.vault.billingAddress.zip = undefined;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidBillingAddressZipError());
    expect(isStringSpy).toHaveBeenCalledWith(undefined);
  });

  it('should throw HostedFieldsError if billingAddress state is too long string', () => {
    options.vault.billingAddress.state = STRING_161;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidBillingAddressStateError());
    expect(isProvidedSpy).toHaveBeenCalledWith(STRING_161);
    expect(isStringSpy).toHaveBeenCalledWith(STRING_161);
  });

  it('should throw HostedFieldsError if billingAddress city is too long string', () => {
    options.vault.billingAddress.city = STRING_161;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidBillingAddressCityError());
    expect(isProvidedSpy).toHaveBeenCalledWith(STRING_161);
    expect(isStringSpy).toHaveBeenCalledWith(STRING_161);
  });

  it('should throw HostedFieldsError if billingAddress street is too long string', () => {
    options.vault.billingAddress.street = STRING_161;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidBillingAddressStreetError());
    expect(isProvidedSpy).toHaveBeenCalledWith(STRING_161);
    expect(isStringSpy).toHaveBeenCalledWith(STRING_161);
  });

  it('should throw HostedFieldsError if billingAddress street2 is too long string', () => {
    options.vault.billingAddress.street2 = STRING_161;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidBillingAddressStreet2Error());
    expect(isProvidedSpy).toHaveBeenCalledWith(STRING_161);
    expect(isStringSpy).toHaveBeenCalledWith(STRING_161);
  });

  it('should throw HostedFieldsError if billingAddress useAsShippingAddress is string', () => {
    options.vault.billingAddress.useAsShippingAddress = 'test' as any;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidBillingAddressUseAsShippingAddressError());
    expect(isOptionalBooleanSpy).toHaveBeenCalledWith('test');
  });

  it('should throw HostedFieldsError if 3DSv2 options validation fails', () => {
    validateThreeDSv2OptionsSpy = spyOn(ThreeDSv2Validation, 'validateOptions').and.returnValue(
      THREE_DS_V2_ERROR as any,
    );
    options.threeDS.authenticationPurpose = 'PAYMENT_TRANSACTION';
    options.threeDS.maxAuthorizationsForInstalmentPayment = 0;

    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, THREE_DS_V2_ERROR);

    expect(validateThreeDSv2OptionsSpy).toHaveBeenCalledWith({
      amount: 5,
      currency: 'USD',
      accountId: 123,
      authenticationPurpose: 'PAYMENT_TRANSACTION',
      maxAuthorizationsForInstalmentPayment: 0,
    });
  });

  it('should pass if threeDSv2 is valid', () => {
    validateThreeDSv2OptionsSpy = spyOn(ThreeDSv2Validation, 'validateOptions').and.callThrough();
    options.threeDS.authenticationPurpose = 'PAYMENT_TRANSACTION';
    options.threeDS.maxAuthorizationsForInstalmentPayment = 1;

    validateTokenizeOptions(options);

    expect(validateThreeDSv2OptionsSpy).toHaveBeenCalledWith({
      amount: 5,
      currency: 'USD',
      accountId: 123,
      authenticationPurpose: 'PAYMENT_TRANSACTION',
      maxAuthorizationsForInstalmentPayment: 1,
    });
  });

  it('should throw HostedFieldsError if shippingAddress country is too long string', () => {
    options.vault.shippingAddress.country = STRING_161;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidShippingAddressCountryError());
    expect(isProvidedSpy).toHaveBeenCalledWith(STRING_161);
    expect(isCountryValidSpy).toHaveBeenCalledWith(STRING_161);
  });

  it('should throw HostedFieldsError if shippingAddress zip is too long string', () => {
    options.vault.shippingAddress.zip = STRING_161;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidShippingAddressZipError());
    expect(isProvidedSpy).toHaveBeenCalledWith(STRING_161);
    expect(isStringSpy).toHaveBeenCalledWith(STRING_161);
  });

  it('should throw HostedFieldsError if shippingAddress state is too long string', () => {
    options.vault.shippingAddress.state = STRING_161;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidShippingAddressStateError());
    expect(isProvidedSpy).toHaveBeenCalledWith(STRING_161);
    expect(isStringSpy).toHaveBeenCalledWith(STRING_161);
  });

  it('should throw HostedFieldsError if shippingAddress city is too long string', () => {
    options.vault.shippingAddress.city = STRING_161;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidShippingAddressCityError());
    expect(isProvidedSpy).toHaveBeenCalledWith(STRING_161);
    expect(isStringSpy).toHaveBeenCalledWith(STRING_161);
  });

  it('should throw HostedFieldsError if shippingAddress street is too long string', () => {
    options.vault.shippingAddress.street = STRING_161;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidShippingAddressStreetError());
    expect(isProvidedSpy).toHaveBeenCalledWith(STRING_161);
    expect(isStringSpy).toHaveBeenCalledWith(STRING_161);
  });

  it('should throw HostedFieldsError if shippingAddress street2 is too long string', () => {
    options.vault.shippingAddress.street2 = STRING_161;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidShippingAddressStreet2Error());
    expect(isProvidedSpy).toHaveBeenCalledWith(STRING_161);
    expect(isStringSpy).toHaveBeenCalledWith(STRING_161);
  });

  it('should throw HostedFieldsError if shippingAddress shipMethod is invalid', () => {
    const validShipMethods = ['N', 'T', 'C', 'O', 'S'];
    const invalidShipMethod = 'invalid';
    options.vault.shippingAddress.shipMethod = invalidShipMethod;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidShippingAddressShipMethodError(invalidShipMethod));
    expect(isOptionalArrayElementSpy).toHaveBeenCalledWith(validShipMethods, invalidShipMethod);
  });

  it('should throw error for passing billingAddress.useAsShippingAddress and shippingAddress in the same time', () => {
    options.vault.billingAddress.useAsShippingAddress = true;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidShippingAddressOperation());
    const argsLength = isProvidedSpy.calls.allArgs().length;
    expect(isProvidedSpy.calls.allArgs()[argsLength - 2][0]).toEqual(options.vault.billingAddress);
    expect(isProvidedSpy.calls.allArgs()[argsLength - 1][0]).toEqual(options.vault.shippingAddress);
  });

  it('should throw error for passing threeDS amount 0', () => {
    const invalidAmount = 0;
    options.threeDS.amount = invalidAmount;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createInvalidThreeDSAmountError());
    expect(isAmountValidSpy).toHaveBeenCalledWith(invalidAmount, 1);
  });

  it('should pass if threeDS amount is 1', () => {
    const validAmount = 1;
    options.threeDS.amount = validAmount;
    validateTokenizeOptions(options);
    expect(isAmountValidSpy).toHaveBeenCalledWith(validAmount, 1);
  });

  it('should pass if threeDS amount is 0 and useThreeDSecureVersion2 true', () => {
    const validAmount = 0;
    options.threeDS.amount = validAmount;
    options.threeDS.useThreeDSecureVersion2 = true;
    validateTokenizeOptions(options);
    expect(isAmountValidSpy).toHaveBeenCalledWith(validAmount, 0);
  });

  it('should throw arror for passing an invalid force3DS1', () => {
    options.threeDS.useThreeDSecureVersion2 = true;
    options.threeDS.force3DS1 = 'invalid' as any;
    const error = testTokenizeValidationViolation(options);
    matchErrorResponse(error, HostedError.createTokenizeInvalidFieldsError([{
      field: 'threeDS.force3DS1',
      message: 'should be a valid boolean',
    }]));
    expect(isOptionalBooleanSpy).toHaveBeenCalledWith('invalid');
  });

  function testTokenizeValidationViolation(invalidOptions: TokenizeOptions): HostedErrorEntity {
    try {
      validateTokenizeOptions(invalidOptions);
    } catch (error) {
      return error;
    }
  }
});

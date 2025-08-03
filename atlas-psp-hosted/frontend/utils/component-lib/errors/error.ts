import { FieldError } from './field-error';
import { HostedErrorEntity } from './hosted-error-entity';

// Common error codes
const ERROR_CODE_9012 = '9012';
const ERROR_CODE_9013 = '9013';
const ERROR_CODE_9014 = '9014';
const ERROR_CODE_9015 = '9015';
const ERROR_CODE_9018 = '9018';
const ERROR_CODE_9043 = '9043';
const ERROR_CODE_9044 = '9044';
const ERROR_CODE_9045 = '9045';
const ERROR_CODE_9046 = '9046';
const ERROR_CODE_9047 = '9047';
const ERROR_CODE_9048 = '9048';
const ERROR_CODE_9049 = '9049';
const ERROR_CODE_9052 = '9052';

// Hosted-fields error codes
const ERROR_CODE_9001 = '9001';
const ERROR_CODE_9002 = '9002';
const ERROR_CODE_9003 = '9003';
const ERROR_CODE_9004 = '9004';
const ERROR_CODE_9005 = '9005';
const ERROR_CODE_9006 = '9006';
const ERROR_CODE_9007 = '9007';
const ERROR_CODE_9008 = '9008';
const ERROR_CODE_9009 = '9009';
const ERROR_CODE_9010 = '9010';
const ERROR_CODE_9011 = '9011';
const ERROR_CODE_9016 = '9016';
const ERROR_CODE_9017 = '9017';
const ERROR_CODE_9019 = '9019';
const ERROR_CODE_9020 = '9020';
const ERROR_CODE_9021 = '9021';
const ERROR_CODE_9022 = '9022';
const ERROR_CODE_9023 = '9023';
const ERROR_CODE_9024 = '9024';
const ERROR_CODE_9025 = '9025';
const ERROR_CODE_9026 = '9026';
const ERROR_CODE_9027 = '9027';
const ERROR_CODE_9028 = '9028';
const ERROR_CODE_9029 = '9029';
const ERROR_CODE_9030 = '9030';
const ERROR_CODE_9031 = '9031';
const ERROR_CODE_9032 = '9032';
const ERROR_CODE_9033 = '9033';
const ERROR_CODE_9034 = '9034';
const ERROR_CODE_9035 = '9035';
const ERROR_CODE_9036 = '9036';
const ERROR_CODE_9038 = '9038';
const ERROR_CODE_9039 = '9039';
const ERROR_CODE_9040 = '9040';
const ERROR_CODE_9041 = '9041';
const ERROR_CODE_9042 = '9042';
const ERROR_CODE_9050 = '9050';
const ERROR_CODE_9051 = '9051';
const ERROR_CODE_9072 = '9072';
const ERROR_CODE_9082 = '9082';

// Checkout error codes
const ERROR_CODE_9053 = '9053';
const ERROR_CODE_9054 = '9054';
const ERROR_CODE_9055 = '9055';
const ERROR_CODE_9056 = '9056';
const ERROR_CODE_9057 = '9057';
const ERROR_CODE_9058 = '9058';
const ERROR_CODE_9059 = '9059';
const ERROR_CODE_9060 = '9060';
const ERROR_CODE_9061 = '9061';
const ERROR_CODE_9062 = '9062';
const ERROR_CODE_9063 = '9063';
const ERROR_CODE_9064 = '9064';
const ERROR_CODE_9065 = '9065';
const ERROR_CODE_9037 = '9037';

// Request error codes
const ERROR_CODE_9066 = '9066';
const ERROR_CODE_9067 = '9067';
const ERROR_CODE_9068 = '9068';
const ERROR_CODE_9069 = '9069';
const ERROR_CODE_9070 = '9070';
const ERROR_CODE_9071 = '9071';
const ERROR_CODE_9073 = '9073';
const ERROR_CODE_9074 = '9074';
// const ERROR_CODE_9075 = '9075'; // No available payment methods
// const ERROR_CODE_9076 = '9076'; // No apple merchant id
const ERROR_CODE_9077 = '9077';
const ERROR_CODE_9078 = '9078';
const ERROR_CODE_9079 = '9079';
const ERROR_CODE_9080 = '9080';
const ERROR_CODE_9081 = '9081';
const ERROR_CODE_9083 = '9083';
const ERROR_CODE_9084 = '9084';
const ERROR_CODE_9085 = '9085';
const ERROR_CODE_9086 = '9086';
const ERROR_CODE_9087 = '9087';
const ERROR_CODE_9088 = '9088';
const ERROR_CODE_9089 = '9089';
// const ERROR_CODE_9090 = '9090'; // Use either 'Authorization' or 'X-Paysafe-Credentials' header
const ERROR_CODE_9091 = '9091';
const ERROR_CODE_9092 = '9092';
const ERROR_CODE_9093 = '9093';
const ERROR_CODE_9094 = '9094';
const ERROR_CODE_9095 = '9095';
const ERROR_CODE_9096 = '9096';
const ERROR_CODE_9097 = '9097';
const ERROR_CODE_9098 = '9098';
// const ERROR_CODE_9099 = '9099'; Available for use
// const ERROR_CODE_9100 = '9100'; Available for use
// const ERROR_CODE_9101 = '9101'; Available for use
// const ERROR_CODE_9102 = '9102'; Available for use
// const ERROR_CODE_9103 = '9103'; // Customer dateOfBirth.year should be valid.
// const ERROR_CODE_9104 = '9104'; // Customer email should be valid.
// const ERROR_CODE_9105 = '9105'; // Customer options is not an object.
const ERROR_CODE_9106 = '9106';
const ERROR_CODE_9107 = '9107';
const ERROR_CODE_9108 = '9108';
const ERROR_CODE_9109 = '9109';
const ERROR_CODE_9110 = '9110';
const ERROR_CODE_9111 = '9111';
// const ERROR_CODE_9112 = '9112'; Available for use
const ERROR_CODE_9113 = '9113';
const ERROR_CODE_9114 = '9114';
const ERROR_CODE_9115 = '9115';
const ERROR_CODE_9116 = '9116';
const ERROR_CODE_9117 = '9117';
const ERROR_CODE_9118 = '9118';
const ERROR_CODE_9119 = '9119';
const ERROR_CODE_9120 = '9120';
const ERROR_CODE_9121 = '9121';
const ERROR_CODE_9122 = '9122';
const ERROR_CODE_9123 = '9123';
const ERROR_CODE_9124 = '9124';
// const ERROR_CODE_9125 = '9125'; // Unsupported card brand for 3DS v2
// const ERROR_CODE_9126 = '9126'; Available for use
// const ERROR_CODE_9127 = '9127'; Available for use
// const ERROR_CODE_9128 = '9128'; Available for use
// const ERROR_CODE_9129 = '9129'; Available for use
// const ERROR_CODE_9130 = '9130'; Available for use
// const ERROR_CODE_9131 = '9131'; Available for use
// const ERROR_CODE_9132 = '9132'; Available for use
// const ERROR_CODE_9133 = '9133'; Available for use
// const ERROR_CODE_9134 = '9134'; Available for use
// const ERROR_CODE_9135 = '9135'; Available for use
// const ERROR_CODE_9136 = '9136'; Available for use
// const ERROR_CODE_9137 = '9137'; Available for use
// const ERROR_CODE_9138 = '9138'; Available for use
// const ERROR_CODE_9139 = '9139'; Available for use
// const ERROR_CODE_9140 = '9140'; Available for use
// const ERROR_CODE_9141 = '9141'; Available for use
// const ERROR_CODE_9142 = '9142'; Available for use
// const ERROR_CODE_9143 = '9143'; Available for use
// const ERROR_CODE_9144 = '9144'; Available for use
// const ERROR_CODE_9145 = '9145'; Available for use
// const ERROR_CODE_9146 = '9146'; Available for use
// const ERROR_CODE_9147 = '9147'; Available for use
// const ERROR_CODE_9148 = '9148'; Available for use
// const ERROR_CODE_9149 = '9149'; Available for use
// const ERROR_CODE_9150 = '9150'; Available for use
// const ERROR_CODE_9151 = '9151'; Available for use
// const ERROR_CODE_9152 = '9152'; Available for use
// const ERROR_CODE_9153 = '9153'; Available for use
// const ERROR_CODE_9154 = '9154'; Available for use
// const ERROR_CODE_9155 = '9155'; Available for use
// const ERROR_CODE_9156 = '9156'; Available for use
// const ERROR_CODE_9157 = '9157'; Available for use
// const ERROR_CODE_9158 = '9158'; Available for use
// const ERROR_CODE_9159 = '9159'; Available for use
// const ERROR_CODE_9160 = '9160'; Available for use
// const ERROR_CODE_9161 = '9161'; Available for use
// const ERROR_CODE_9162 = '9162'; Available for use
// const ERROR_CODE_9163 = '9163'; Available for use
// const ERROR_CODE_9164 = '9164'; Available for use
// const ERROR_CODE_9165 = '9165'; Available for use
// const ERROR_CODE_9166 = '9166'; Available for use
// const ERROR_CODE_9167 = '9167'; Available for use
// const ERROR_CODE_9168 = '9168'; Available for use
// const ERROR_CODE_9169 = '9169'; Available for use
// const ERROR_CODE_9170 = '9170'; Available for use
// const ERROR_CODE_9171 = '9171'; Available for use
// const ERROR_CODE_9172 = '9172'; Available for use
// const ERROR_CODE_9173 = '9173'; Available for use
// const ERROR_CODE_9174 = '9174'; Available for use
// const ERROR_CODE_9175 = '9175'; Available for use
// const ERROR_CODE_9176 = '9176'; Available for use
// const ERROR_CODE_9177 = '9177'; Available for use
// const ERROR_CODE_9178 = '9178'; Available for use
// const ERROR_CODE_9179 = '9179'; Available for use
// const ERROR_CODE_9180 = '9180'; Available for use
// const ERROR_CODE_9181 = '9181'; Available for use
// const ERROR_CODE_9182 = '9182'; Available for use
const ERROR_CODE_9183 = '9183';
const ERROR_CODE_9185 = '9185';
const ERROR_CODE_9186 = '9186';

export class HostedError {
  // Common errors
  public static createInvalidCallbackError(instanceId: string): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9004, 'Callback should be function.', undefined, instanceId);
  }

  public static createInvalidNumberOfArgumentsError(instanceId: string): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9012, 'Invalid number of arguments.', undefined, instanceId);
  }

  public static createInvalidApiKeyError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9013, 'Invalid apiKey parameter.');
  }

  public static createUnhandledErrorError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9014, 'Unhandled error occurred.');
  }

  public static createAccountConfigurationError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9073, 'Account not configured correctly.');
  }

  public static createInvalidOptionsArgumentError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9015, 'Invalid options argument.');
  }

  public static createInvalidEnvironmentOptionsError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9017, 'Environment options is not a string neither an object.');
  }

  public static createEnvironmentDoesntMatchError(environment: string): HostedErrorEntity {
    return new HostedErrorEntity(
      ERROR_CODE_9018,
      `Environment doesn't match any of the predefined values (possible: TEST, LIVE; actual: ${environment}).`,
    );
  }

  public static createEnvironmentUrlShouldNotBeEmptyStringError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9019, 'Environment url should be non empty string.');
  }

  public static createEnvironmentAssetsUrlShouldNotBeEmptyStringError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9020, 'Environment assetsUrl should be non empty string.');
  }

  public static createInvalidHolderNameError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9043, 'HolderName should be valid.');
  }

  public static createInvalidBillingAddressCountryError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9044, 'BillingAddress country should be valid country code.');
  }

  public static createInvalidBillingAddressZipError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9045, 'BillingAddress zip should be valid zip code.');
  }

  public static createInvalidBillingAddressStateError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9046, 'BillingAddress state should be valid state.');
  }

  public static createInvalidBillingAddressCityError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9047, 'BillingAddress city should be valid city.');
  }

  public static createInvalidBillingAddressStreetError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9048, 'BillingAddress street should be valid street.');
  }

  public static createInvalidBillingAddressStreet2Error(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9049, 'BillingAddress street2 should be valid street.');
  }

  public static createInvalidBillingAddressUseAsShippingAddressError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9183, 'BillingAddress useAsShippingAddress should be valid boolean.');
  }

  public static createInvalidBillingAddress(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9052, 'BillingAddress should be object.');
  }

  public static createInvalidShippingAddress(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9115, 'ShippingAddress should be an object.');
  }

  public static createShippingAddressRecipientName(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9116, 'ShippingAddress recipientName should be a valid recipient name.');
  }

  public static createInvalidShippingAddressStreetError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9117, 'ShippingAddress street should be a valid street.');
  }

  public static createInvalidShippingAddressStreet2Error(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9118, 'ShippingAddress street2 should be a valid street.');
  }

  public static createInvalidShippingAddressCityError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9119, 'ShippingAddress city should be a valid city.');
  }

  public static createInvalidShippingAddressStateError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9120, 'ShippingAddress state should be a valid state.');
  }

  public static createInvalidShippingAddressCountryError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9121, 'ShippingAddress country should be a valid country.');
  }

  public static createInvalidShippingAddressZipError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9122, 'ShippingAddress zip should be a valid zip code.');
  }

  public static createInvalidShippingAddressShipMethodError(value: string): HostedErrorEntity {
    return new HostedErrorEntity(
      ERROR_CODE_9185,
      "ShippingAddress shipMethod doesn't match any of the predefined values."
        + `(possible: N, T, C, O, S; actual: ${value})`,
    );
  }

  public static createInvalidShippingAddressOperation(): HostedErrorEntity {
    const message = 'BillingAddress.useAsShippingAddress and shippingAddress cannot be passed in the same time.';
    return new HostedErrorEntity(ERROR_CODE_9186, message);
  }

  // Hosted fields errors
  public static createCustomerVaultError(code: string, message: string): HostedErrorEntity {
    switch (code) {
      case '5068':
        return new HostedErrorEntity(code, message);
      case '7508':
        return HostedError.createTokenizeInvalidFieldsError([{ field: 'card number', message: 'invalid value' }]);
      case ERROR_CODE_9038:
      case ERROR_CODE_9039:
      case ERROR_CODE_9040:
      default:
        return new HostedErrorEntity(code, message);
    }
  }

  public static createNoResponseFromServerError(): HostedErrorEntity {
    const message = 'No connection to server.';
    return new HostedErrorEntity(ERROR_CODE_9001, message, message);
  }

  public static createInvalidResponseError(): HostedErrorEntity {
    const message = 'Error communicating with server.';
    return new HostedErrorEntity(ERROR_CODE_9002, message, message);
  }

  public static createTokenizeInvalidFieldsError(fieldErrors: FieldError[]): HostedErrorEntity {
    const fields = fieldErrors.map((fieldError) =>
      fieldError.field).toString();
    const message = `Invalid fields: ${fields}.`;
    const error = new HostedErrorEntity(ERROR_CODE_9003, message, message);
    error.fieldErrors = fieldErrors;
    return error;
  }

  public static createEventsShouldBeStringError(instanceId: string): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9005, 'Events should be string.', undefined, instanceId);
  }

  public static createFieldNotSupportedError(fieldName: string, instanceId: string): HostedErrorEntity {
    return new HostedErrorEntity(
      ERROR_CODE_9006,
      `Field with name '${fieldName}' is not supported.`,
      undefined,
      instanceId,
    );
  }

  public static createFieldNotSupportedForInstanceError(fieldName: string, instanceId: string): HostedErrorEntity {
    return new HostedErrorEntity(
      ERROR_CODE_9007,
      `Field with name '${fieldName}' is not available in this instance.`,
      undefined,
      instanceId,
    );
  }

  public static createMissingEventsError(instanceId: string): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9008, 'Missing events configuration.', undefined, instanceId);
  }

  public static createEventWithNameNotSupportedError(eventName: string, instanceId: string): HostedErrorEntity {
    return new HostedErrorEntity(
      ERROR_CODE_9009,
      `Event with name ${eventName} is not supported.`,
      undefined,
      instanceId,
    );
  }

  public static createMethodNotSupportedForMultipleFieldsError(instanceId: string): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9010, 'Method not supported for multiple fields.', undefined, instanceId);
  }

  public static createNoFieldsSpecifiedError(instanceId: string): HostedErrorEntity {
    return new HostedErrorEntity(
      ERROR_CODE_9011,
      'No fields specified, at least one should be present.',
      undefined,
      instanceId,
    );
  }

  public static createInvalidStyleOptionsError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9016, 'Invalid style options.');
  }

  public static createCssSelectorValueNotAnObject(styleName: string): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9021, `CSS selector value for ${styleName} is not an object.`);
  }

  public static createCssPropertyShouldStringOrNumber(styleName: string, propertyName: string): HostedErrorEntity {
    return new HostedErrorEntity(
      ERROR_CODE_9022,
      `The CSS property ${styleName}.${propertyName} should be string or number.`,
    );
  }

  public static createNoContainerElementFoundError(fieldName: string): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9023, `No container element was found using ${fieldName} selector.`);
  }

  public static createMoreThanOneContainerFoundError(fieldName: string): HostedErrorEntity {
    return new HostedErrorEntity(
      ERROR_CODE_9024,
      `More than one container element was found using ${fieldName} selector.`,
    );
  }

  public static createSameContainerFoundForError(firstField: string, secondField: string): HostedErrorEntity {
    return new HostedErrorEntity(
      ERROR_CODE_9025,
      `The same container was found for both ${firstField} and ${secondField}.`,
    );
  }

  public static createMixedExpiryDateConfigurationError(): HostedErrorEntity {
    return new HostedErrorEntity(
      ERROR_CODE_9026,
      'Wrong expiry date field configuration! Either expiryDate or both expiryMonth and expiryYear should be set.',
    );
  }

  public static createSelectorsShouldBeStringError(instanceId: string): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9027, 'Selectors should be string.', undefined, instanceId);
  }

  public static createFailedToInitializeIframesError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9028, 'Failed to initialize Paysafe.js iframes.');
  }

  public static createPlaceholderShouldBeStringError(fieldName: string): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9029, `${fieldName} placeholder should be string.`);
  }

  public static createAccessibilityLabelShouldBeStringError(fieldName: string): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9032, `${fieldName} accessibilityLabel should be string.`);
  }

  public static createAccessibilityErrorMessageShouldBeStringError(fieldName: string): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9072, `${fieldName} accessibilityErrorMessage should be string.`);
  }

  public static createIframeTitleShouldBeStringError(fieldName: string): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9097, `${fieldName} iframeTitle should be string.`);
  }

  public static createCardNumberSeparatorShouldBeStringError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9030, 'Card number separator should be string.');
  }

  public static createInvalidCardNumberSeparatorError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9031, 'Invalid card number separator.');
  }

  public static createInvalidSelectorsConfigurationError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9033, 'Selector should be set either on all fields or on none.');
  }

  public static createInvalidThreeDSAmountError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9034, 'ThreeDS amount should be number.');
  }

  public static createInvalidThreeDSCurrencyError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9035, 'ThreeDS currency should be valid currency code.');
  }

  public static createInvalidThreeDSAccountIdError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9036, 'ThreeDS accountId should be number.');
  }

  public static createNoPaResReturnedFromThreeDSError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9041);
  }

  public static createAbortedAuthenticationError(): HostedErrorEntity {
    const message = 'User aborted authentication.';
    return new HostedErrorEntity(ERROR_CODE_9042, message, message);
  }

  public static createInvalidThreeDS(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9050, 'ThreeDS should be object.');
  }

  public static createInvalidVault(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9051, 'Vault should be object.');
  }

  public static createInvalidInitializationTimeout(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9082, 'initializationTimeout should be number greater than zero.');
  }

  public static createInvalidOptionalCvvProvidedError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9078, 'Invalid optional cvv parameter.');
  }

  public static createInvalidFieldParameterError(field: string, parameter: string): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9079, `${field} cannot have ${parameter} parameter.`);
  }

  // Checkout errors
  public static createInvalidCompanyNameError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9053, 'Invalid companyName parameter.');
  }

  public static createInvalidAmountError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9054, 'Invalid amount parameter.');
  }

  public static createInvalidCurrencyError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9055, 'Invalid currency parameter.');
  }

  public static createInvalidDetailsError(instanceId: string): HostedErrorEntity {
    return new HostedErrorEntity(
      ERROR_CODE_9056,
      'Details should be string no longer than 200 characters.',
      undefined,
      instanceId,
    );
  }

  public static createInvalidPaymentDetailsError(instanceId: string): HostedErrorEntity {
    return new HostedErrorEntity(
      ERROR_CODE_9037,
      'Payment Details should be string no longer than 100 characters.',
      undefined,
      instanceId,
    );
  }

  public static createInvalidTitleError(instanceId: string): HostedErrorEntity {
    return new HostedErrorEntity(
      ERROR_CODE_9124,
      'Title should be string no longer than 50 characters.',
      undefined,
      instanceId,
    );
  }

  public static createInvalidLocaleError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9057, 'Invalid locale parameter.');
  }

  public static createInvalidImageUrlError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9058, 'Invalid imageUrl parameter.');
  }

  public static createInvalidAccountsError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9059, 'Accounts should be object.');
  }

  public static createInvalidCloseCallbackError(instanceId: string): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9060, 'Close callback should be function.', undefined, instanceId);
  }

  public static createInvalidModifySavedCardCallbackError(instanceId: string): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9098, 'Modify saved card callback should be function.', undefined, instanceId);
  }

  public static createInvalidAccountIdError(paymentMethod: string): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9061, `Invalid account ID for ${paymentMethod}.`);
  }

  public static createCheckoutAlreadyOpenedError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9062, 'Paysafe Checkout already opened.');
  }

  public static createInvalidButtonColorError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9063, 'Invalid buttonColor parameter.');
  }

  public static createInvalidButtonLabelError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9106, 'Invalid buttonLabel parameter.');
  }

  public static createFailedToInitializeCheckoutError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9064, 'Failed to initialize Paysafe Checkout iframe.');
  }

  public static createInvalidPaymentMethodError(paymentMethod: string): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9065, `Invalid payment method: ${paymentMethod}.`);
  }

  public static createInvalidDisplayPaymentMethodsError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9094, 'Invalid displayPaymentMethods parameter.');
  }

  public static createDuplicatePaymentMethodsError(): HostedErrorEntity {
    return new HostedErrorEntity(
      ERROR_CODE_9095,
      'Duplicate entries in displayPaymentMethods parameter are not allowed.',
    );
  }

  public static createDisplayPaymentMethodsNotSupportedError(supportedPaymentMethods: string[]): HostedErrorEntity {
    return new HostedErrorEntity(
      ERROR_CODE_9096,
      'Your account is not configured for the passed displayPaymentMethods. '
        + `Supported payment methods: [${supportedPaymentMethods.join(', ')}].`,
    );
  }

  public static createInvalidSingleUseProfileTokenError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9107, 'Invalid singleUseProfileToken parameter.');
  }

  public static createInvalidShowSaveCardCheckboxesValue(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9108, 'Invalid showSaveCardCheckboxes value.');
  }

  public static createInvalidHideAmountValue(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9109, 'Invalid hideAmount value.');
  }

  public static createThreeDSecureLoadingError(): HostedErrorEntity {
    const message = 'Unable to initiate ThreeDs SDK.';
    return new HostedErrorEntity(ERROR_CODE_9110, message, message);
  }

  public static createThreeDSecureMerchantConfigurationError(): HostedErrorEntity {
    const message = 'Invalid merchant configuration setup.';
    return new HostedErrorEntity(ERROR_CODE_9111, message, message);
  }

  public static createThreeDSecureVersion2NotEnabled(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9113, 'The accountId provided is not enabled for 3DS version 2.');
  }

  public static createThreeDSecureChallengeError(): HostedErrorEntity {
    const message = 'Unable to initiate ThreeDs SDK challenge.';
    return new HostedErrorEntity(ERROR_CODE_9114, message, message);
  }

  // Request errors
  public static createInvalidLabelError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9066, 'Invalid label parameter.');
  }

  public static createPaysafeRequestNotInitialized(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9067, 'Paysafe Request not initialized.');
  }

  public static createInvalidCountryError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9068, 'Invalid country parameter.');
  }

  public static createInvalidRequestShippingAddressProvidedError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9069, 'Invalid requestShippingAddress parameter.');
  }

  public static createInvalidRequestBillingAddressProvidedError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9070, 'Invalid requestBillingAddress parameter.');
  }

  public static createPaysafeRequestAlreadyInitialized(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9071, 'Paysafe Request is already initialized.');
  }

  public static createInvalidSimulatorParameterError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9074, 'Invalid simulator parameter.');
  }

  public static createInvalidPaysafecardConsumerIdParameterError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9081, 'Invalid Paysafecard consumer id parameter.');
  }

  public static createInvalidPayPalShippingPreferenceParameterError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9123, 'Invalid PayPal shipping preference parameter.');
  }

  public static createCurrencyNotSupportedError(requested: string, supported: string[]): HostedErrorEntity {
    return new HostedErrorEntity(
      ERROR_CODE_9077,
      `Requested currency: [${requested}] but Supported: [${supported.join(',')}]`,
    );
  }

  public static createFailedToLoadAvailablePaymentMethods(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9084, 'Failed to load available payment methods.');
  }

  public static createNoAvailablePaymentMethodsError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9085, 'There are no available payment methods for this api key.');
  }

  public static createNoBrowserSupportOrNoActiveCardError(): HostedErrorEntity {
    const message
      = 'The browser does not support the payment methods, the user has no active card in the wallet, '
      + 'or the merchant domain is not validated with Apple.';
    return new HostedErrorEntity(ERROR_CODE_9086, message, message);
  }

  public static createUnparseablePaymentDataError(): HostedErrorEntity {
    return new HostedErrorEntity(
      ERROR_CODE_9083,
      'There was a problem while parsing Apple Pay payment data. Please try again.',
    );
  }

  public static createInvalidContainerIdError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9087, 'Invalid html element id parameter.');
  }

  public static createUnableToShowButtonsError(requested: string[], supported: string[]): HostedErrorEntity {
    if (!requested) {
      requested = ['NONE'];
    }

    if (!supported) {
      supported = ['NONE'];
    }

    return new HostedErrorEntity(
      ERROR_CODE_9088,
      `Unable to show buttons. Requested: [${requested.join(',')}] but Supported: [${supported.join(',')}]`,
    );
  }

  public static createAppleMerchantValidationError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9089, 'Merchant validation at Apple failed');
  }

  public static createInvalidButtonTypeError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9091, 'Invalid buttonType parameter.');
  }

  public static createTokenizationCallbackNotProvidedError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9092, 'Tokenization callback is not provided.');
  }

  public static createEnvironmentCantBeChangedError(): HostedErrorEntity {
    return new HostedErrorEntity(ERROR_CODE_9093, 'Invalid environment. Can not be changed after setting.');
  }

  public static createInsecurePageError(): HostedErrorEntity {
    return new HostedErrorEntity(
      ERROR_CODE_9080,
      'Insecure page. The page should be served over HTTPS and have a valid certificate.',
    );
  }
}

import { CallbackWrapper } from 'internal/src/app/shared/models/callback-wrapper';
import {
  BasicValidation,
  Environment,
  HostedError,
  HostedErrorEntity,
  ThreeDSv2Options,
  ThreeDSv2Validation,
} from 'hosted-utils';
import { BillingAddress, SetupOptions } from 'sdk/public-api';
import {
  PAYMENT_METHOD_VALID_VALUES,
  PayPalDetail,
  PaysafecardDetail,
  ShippingAddress,
} from 'common/communication-contract';

const SUPPORTED_LOCALES: string[] = ['en_US', 'fr_CA'];
const SUPPORTED_SIMULATORS: string[] = ['INTERNAL', 'EXTERNAL'];
const SUPPORTED_SHIPPING_PREFERENCES: string[] = ['NO_SHIPPING', 'GET_FROM_FILE', 'SET_PROVIDED_ADDRESS'];
const MAX_ALLOWED_PAYMENT_METHODS = 4;
const SHIP_METHODS: string[] = ['N', 'T', 'C', 'O', 'S'];
const MIN_AMOUNT_3DS_V1_AND_NO_3DS = 1;
const MIN_AMOUNT_3DS_V2 = 0;

export function validateSetup(apiKey: string, setupOptions: SetupOptions): void {
  validateSetupNotAlreadyInvoked();
  if (!BasicValidation.isApiKey(apiKey)) {
    throw HostedError.createInvalidApiKeyError();
  }
  validateSetupOptions(setupOptions);
}

export function validateCallbacks(instanceId: string, callbackWrapper: CallbackWrapper): void {
  if (!BasicValidation.isOptionalFunction(callbackWrapper.closeCallback)) {
    throw HostedError.createInvalidCloseCallbackError(instanceId);
  }
  if (!BasicValidation.isOptionalFunction(callbackWrapper.modifySavedCardCallback)) {
    throw HostedError.createInvalidModifySavedCardCallbackError(instanceId);
  }
}

function validateSetupNotAlreadyInvoked(): void {
  const iframeEl: HTMLElement = document.getElementById('paysafe-checkout');
  const preloadedIframeEl: HTMLElement = document.getElementById('preloaded-paysafe-checkout');
  if (
    (iframeEl && iframeEl.tagName === 'IFRAME')
    || (preloadedIframeEl && preloadedIframeEl.tagName === 'IFRAME' && (preloadedIframeEl as any).isLoading === true)
  ) {
    throw HostedError.createCheckoutAlreadyOpenedError();
  }
}

function validateSetupOptions(setupOptions: SetupOptions): void {
  if (!BasicValidation.isObject(setupOptions)) {
    throw HostedError.createInvalidOptionsArgumentError();
  }
  validateMandatoryOptions(setupOptions);
  if (isOptionalStringInvalid(setupOptions.holderName, 160)) {
    throw HostedError.createInvalidHolderNameError();
  }
  Environment.validate(setupOptions.environment);
  if (BasicValidation.isProvided(setupOptions.locale) && SUPPORTED_LOCALES.indexOf(setupOptions.locale) === -1) {
    throw HostedError.createInvalidLocaleError();
  }
  if (
    BasicValidation.isProvided(setupOptions.imageUrl)
    && (!BasicValidation.isString(setupOptions.imageUrl) || !setupOptions.imageUrl.match('^https://.{3,1992}$'))
  ) {
    throw HostedError.createInvalidImageUrlError();
  }
  if (BasicValidation.isProvided(setupOptions.accounts)) {
    if (!BasicValidation.isObject(setupOptions.accounts)) {
      throw HostedError.createInvalidAccountsError();
    }
    if (!BasicValidation.isNumber(setupOptions.accounts.CC)) {
      throw HostedError.createInvalidAccountIdError('CC');
    }
  }
  if (
    !BasicValidation.isOptionalString(setupOptions.buttonColor)
    || (BasicValidation.isProvided(setupOptions.buttonColor) && !setupOptions.buttonColor.match('^#[A-Fa-f0-9]{6}$'))
  ) {
    throw HostedError.createInvalidButtonColorError();
  }
  if (
    !BasicValidation.isOptionalString(setupOptions.buttonLabel)
    || (BasicValidation.isProvided(setupOptions.buttonLabel) && !isStringLengthInRange(setupOptions.buttonLabel, 1, 40))
  ) {
    throw HostedError.createInvalidButtonLabelError();
  }
  if (
    BasicValidation.isProvided(setupOptions.preferredPaymentMethod)
    && !isPaymentMethodValid(setupOptions.preferredPaymentMethod)
  ) {
    throw HostedError.createInvalidPaymentMethodError(setupOptions.preferredPaymentMethod);
  }
  if (
    BasicValidation.isProvided(setupOptions.paymentMethodHeaders)
    && BasicValidation.isProvided(setupOptions.paymentMethodHeaders.simulator)
    && SUPPORTED_SIMULATORS.indexOf(setupOptions.paymentMethodHeaders.simulator) === -1
  ) {
    throw HostedError.createInvalidSimulatorParameterError();
  }
  if (BasicValidation.isProvided(setupOptions.paymentMethodDetails)) {
    validatePaysafecard(setupOptions.paymentMethodDetails.paysafecard);
    validatePayPal(setupOptions.paymentMethodDetails.paypal);
  }
  if (BasicValidation.isProvided(setupOptions.displayPaymentMethods)) {
    if (
      !BasicValidation.isArray(setupOptions.displayPaymentMethods)
      || setupOptions.displayPaymentMethods.length < 1
      || setupOptions.displayPaymentMethods.length > MAX_ALLOWED_PAYMENT_METHODS
    ) {
      throw HostedError.createInvalidDisplayPaymentMethodsError();
    }
    validateDisplayPaymentMethods(setupOptions.displayPaymentMethods);
  }
  if (
    BasicValidation.isProvided(setupOptions.singleUseProfileToken)
    && !BasicValidation.isSingleUseProfileToken(setupOptions.singleUseProfileToken)
  ) {
    throw HostedError.createInvalidSingleUseProfileTokenError();
  }
  if (
    BasicValidation.isProvided(setupOptions.showSaveCardCheckboxes)
    && !BasicValidation.isBoolean(setupOptions.showSaveCardCheckboxes)
  ) {
    throw HostedError.createInvalidShowSaveCardCheckboxesValue();
  }
  if (BasicValidation.isProvided(setupOptions.hideAmount) && !BasicValidation.isBoolean(setupOptions.hideAmount)) {
    throw HostedError.createInvalidHideAmountValue();
  }
  const { threeDS } = setupOptions;
  const threeDSv2Error: HostedErrorEntity = ThreeDSv2Validation.validateOptions(threeDS);
  if (threeDSv2Error) {
    throw threeDSv2Error;
  }
  if (threeDS && threeDS.useThreeDSecureVersion2 && !BasicValidation.isProvided(setupOptions.accounts)) {
    throw HostedError.createInvalidAccountIdError('CC');
  }
  validateAmount(threeDS, setupOptions.amount);
}

function validateMandatoryOptions(setupOptions: SetupOptions): void {
  if (!BasicValidation.isString(setupOptions.companyName) || setupOptions.companyName.length > 60) {
    throw HostedError.createInvalidCompanyNameError();
  }
  if (!BasicValidation.isCurrencyValid(setupOptions.currency)) {
    throw HostedError.createInvalidCurrencyError();
  }
  if (BasicValidation.isProvided(setupOptions.billingAddress)) {
    if (!BasicValidation.isObject(setupOptions.billingAddress)) {
      throw HostedError.createInvalidBillingAddress();
    }
    validateBillingAddress(setupOptions.billingAddress);
  }
  if (BasicValidation.isProvided(setupOptions.shippingAddress)) {
    if (!BasicValidation.isObject(setupOptions.shippingAddress)) {
      throw HostedError.createInvalidShippingAddress();
    }
    validateShippingAddress(setupOptions.shippingAddress);
  }
  if (
    BasicValidation.isProvided(setupOptions.billingAddress)
    && setupOptions.billingAddress.useAsShippingAddress
    && BasicValidation.isProvided(setupOptions.shippingAddress)
  ) {
    throw HostedError.createInvalidShippingAddressOperation();
  }
  if (!BasicValidation.isOptionalBoolean(setupOptions.maskCvv)) {
    throw HostedError.createTokenizeInvalidFieldsError([{ field: 'maskCvv', message: 'invalid value' }]);
  }
}

function validateBillingAddress(billingAddress: BillingAddress): void {
  if (!BasicValidation.isCountryValid(billingAddress.country)) {
    throw HostedError.createInvalidBillingAddressCountryError();
  }
  if (
    !BasicValidation.isString(billingAddress.zip)
    || billingAddress.zip.length > 10
    || billingAddress.zip.length === 0
  ) {
    throw HostedError.createInvalidBillingAddressZipError();
  }
  if (isOptionalStringInvalid(billingAddress.street, 50)) {
    throw HostedError.createInvalidBillingAddressStreetError();
  }
  if (isOptionalStringInvalid(billingAddress.city, 40)) {
    throw HostedError.createInvalidBillingAddressCityError();
  }
  if (isOptionalStringInvalid(billingAddress.street2, 50)) {
    throw HostedError.createInvalidBillingAddressStreet2Error();
  }
  if (isOptionalStringInvalid(billingAddress.state, 40)) {
    throw HostedError.createInvalidBillingAddressStateError();
  }
  if (!BasicValidation.isOptionalBoolean(billingAddress.useAsShippingAddress)) {
    throw HostedError.createInvalidBillingAddressUseAsShippingAddressError();
  }
}

function validateShippingAddress(shippingAddress: ShippingAddress): void {
  if (isOptionalStringInvalid(shippingAddress.recipientName, 255)) {
    throw HostedError.createShippingAddressRecipientName();
  }

  if (!isStringLengthInRange(shippingAddress.street, 1, 50)) {
    throw HostedError.createInvalidShippingAddressStreetError();
  }

  if (isOptionalStringInvalid(shippingAddress.street2, 50)) {
    throw HostedError.createInvalidShippingAddressStreet2Error();
  }

  if (isOptionalStringInvalid(shippingAddress.city, 40)) {
    throw HostedError.createInvalidShippingAddressCityError();
  }

  if (isOptionalStringInvalid(shippingAddress.state, 40)) {
    throw HostedError.createInvalidShippingAddressStateError();
  }

  if (!BasicValidation.isCountryValid(shippingAddress.country)) {
    throw HostedError.createInvalidShippingAddressCountryError();
  }

  if (!isStringLengthInRange(shippingAddress.zip, 1, 10)) {
    throw HostedError.createInvalidShippingAddressZipError();
  }

  if (!BasicValidation.isOptionalArrayElement(SHIP_METHODS, shippingAddress.shipMethod)) {
    throw HostedError.createInvalidShippingAddressShipMethodError(shippingAddress.shipMethod);
  }
}

function validatePaysafecard(paysafecard: PaysafecardDetail): void {
  if (
    BasicValidation.isProvided(paysafecard)
    && BasicValidation.isProvided(paysafecard.consumerId)
    && !isStringLengthInRange(paysafecard.consumerId, 1, 50)
  ) {
    throw HostedError.createInvalidPaysafecardConsumerIdParameterError();
  }
}

function validatePayPal(paypal: PayPalDetail): void {
  if (
    BasicValidation.isProvided(paypal)
    && BasicValidation.isProvided(paypal.shippingPreference)
    && !isPayPalShippingPreferenceValid(paypal.shippingPreference)
  ) {
    throw HostedError.createInvalidPayPalShippingPreferenceParameterError();
  }
}

function isOptionalStringInvalid(value: string, maxLength: number): boolean {
  return BasicValidation.isProvided(value) && (!BasicValidation.isString(value) || value.length > maxLength);
}

function isStringLengthInRange(value: string, minLength: number, maxLength: number): boolean {
  return BasicValidation.isString(value) && value.length >= minLength && value.length <= maxLength;
}

function validateDisplayPaymentMethods(paymentMethods: string[]): void {
  const uniquePaymentMethods: any = {};
  paymentMethods.forEach((paymentMethod: string) => {
    if (!isPaymentMethodValid(paymentMethod)) {
      throw HostedError.createInvalidDisplayPaymentMethodsError();
    }
    paymentMethod = paymentMethod.toLowerCase();
    if (uniquePaymentMethods[paymentMethod]) {
      throw HostedError.createDuplicatePaymentMethodsError();
    }
    uniquePaymentMethods[paymentMethod] = 1;
  });
}

function isPaymentMethodValid(paymentMethod: string): boolean {
  return (
    BasicValidation.isString(paymentMethod) && PAYMENT_METHOD_VALID_VALUES.indexOf(paymentMethod.toLowerCase()) !== -1
  );
}

function isPayPalShippingPreferenceValid(shippingPreference: string): boolean {
  return (
    BasicValidation.isString(shippingPreference) && SUPPORTED_SHIPPING_PREFERENCES.indexOf(shippingPreference) > -1
  );
}

function validateAmount(threeDS: ThreeDSv2Options, amount: number): void {
  if (threeDS) {
    if (threeDS.useThreeDSecureVersion2 && !BasicValidation.isAmountValid(amount, MIN_AMOUNT_3DS_V2)) {
      throw HostedError.createInvalidAmountError();
    }
    if (!threeDS.useThreeDSecureVersion2 && !BasicValidation.isAmountValid(amount, MIN_AMOUNT_3DS_V1_AND_NO_3DS)) {
      throw HostedError.createInvalidAmountError();
    }
  }
  if (!threeDS && !BasicValidation.isAmountValid(amount, MIN_AMOUNT_3DS_V1_AND_NO_3DS)) {
    throw HostedError.createInvalidAmountError();
  }
}

import { context } from 'sdk/context';
import { BasicValidation, Environment, HostedError } from 'hosted-utils';
import {
  BUTTON_COLORS, BUTTON_TYPES, ButtonOption, Options, PAYMENT_METHODS,
} from 'sdk/public-api';

const CURRENCY_REGEX = /^[A-Z]{3}$/;
const COUNTRY_REGEX = /^[A-Z]{2}$/;
const MAX_INPUT_STRING_LENGTH = 1024;
const SUPPORTED_NETWORKS: string[] = ['amex', 'discover', 'mastercard', 'visa', 'interac'];

export function validateOptions(options: Options): void {
  if (!BasicValidation.isObject(options)) {
    throw HostedError.createInvalidOptionsArgumentError();
  }
  if (!BasicValidation.isString(options.currency) || !options.currency.match(CURRENCY_REGEX)) {
    throw HostedError.createInvalidCurrencyError();
  }
  if (
    !BasicValidation.isNumber(options.amount)
    || options.amount <= 0
    || !BasicValidation.isMaxNineDigits(options.amount)
  ) {
    throw HostedError.createInvalidAmountError();
  }
  if (!BasicValidation.isString(options.country) || !options.country.match(COUNTRY_REGEX)) {
    throw HostedError.createInvalidCountryError();
  }
  if (BasicValidation.isStringInvalid(options.label, MAX_INPUT_STRING_LENGTH) || options.label.length === 0) {
    throw HostedError.createInvalidLabelError();
  }
  if (!BasicValidation.isOptionalBoolean(options.requestBillingAddress)) {
    throw HostedError.createInvalidRequestBillingAddressProvidedError();
  }
  if (!BasicValidation.isOptionalBoolean(options.requestShippingAddress)) {
    throw HostedError.createInvalidRequestShippingAddressProvidedError();
  }
}

export function validateButtonOptionsList(optionsList: ButtonOption[]): void {
  if (!BasicValidation.isArray(optionsList)) {
    throw HostedError.createInvalidOptionsArgumentError();
  }

  for (const options of optionsList) {
    validateButtonOptions(options);
  }
}

export function validateCallback(callback: Function): void {
  if (!BasicValidation.isFunction(callback)) {
    throw HostedError.createInvalidCallbackError(context.correlationId);
  }
}

export function validateUpdateEnvironment(
  currentEnvironment: string | Environment.ResourceUrls,
  updateEnvironment: string | Environment.ResourceUrls,
): void {
  if (
    (!BasicValidation.isProvided(currentEnvironment) && BasicValidation.isProvided(updateEnvironment))
    || (BasicValidation.isProvided(currentEnvironment)
      && (currentEnvironment as Environment.ResourceUrls).url !== (updateEnvironment as Environment.ResourceUrls).url)
    || (BasicValidation.isString(currentEnvironment) && currentEnvironment !== updateEnvironment)
  ) {
    throw HostedError.createEnvironmentCantBeChangedError();
  }
}

export function isEnvironmentValid(options: Options): boolean {
  if (BasicValidation.isObject(options)) {
    Environment.validateRequest(options.environment);
    return true;
  }
  return false;
}

function validateButtonOptions(options: ButtonOption): void {
  if (!BasicValidation.isObject(options)) {
    throw HostedError.createInvalidOptionsArgumentError();
  }
  if (!BasicValidation.isString(options.selector)) {
    throw HostedError.createInvalidContainerIdError();
  }
  if (!BasicValidation.isString(options.paymentMethod) || PAYMENT_METHODS.indexOf(options.paymentMethod) < 0) {
    throw HostedError.createInvalidPaymentMethodError(options.paymentMethod);
  }
  if (
    !BasicValidation.isOptionalString(options.color)
    || (BasicValidation.isProvided(options.color) && BUTTON_COLORS.indexOf(options.color.toLowerCase()) < 0)
  ) {
    throw HostedError.createInvalidButtonColorError();
  }
  if (
    !BasicValidation.isOptionalString(options.type)
    || (BasicValidation.isProvided(options.type) && BUTTON_TYPES.indexOf(options.type.toLowerCase()) < 0)
  ) {
    throw HostedError.createInvalidButtonTypeError();
  }
  if (BasicValidation.isProvided(options.supportedNetworks)) {
    if (
      !BasicValidation.isArray(options.supportedNetworks)
      || options.supportedNetworks.length < 1
      || options.supportedNetworks.length > SUPPORTED_NETWORKS.length
    ) {
      throw HostedError.createTokenizeInvalidFieldsError([
        {
          field: 'supportedNetworks',
          message: `should be a valid array of strings with length between 1 and ${SUPPORTED_NETWORKS.length}`,
        },
      ]);
    }
    validateSupportedNetworks(options.supportedNetworks);
  }
}

function validateSupportedNetworks(supportedNetworks: string[]): void {
  supportedNetworks.forEach((network) => {
    if (!BasicValidation.isString(network) || SUPPORTED_NETWORKS.indexOf(network.toLowerCase()) === -1) {
      throw HostedError.createTokenizeInvalidFieldsError([
        {
          field: 'supportedNetworks',
          message:
            "doesn't match any of the predefined values "
            + `(possible: ${SUPPORTED_NETWORKS.join(', ')}; actual: ${supportedNetworks.join(', ')})`,
        },
      ]);
    }
  });
}

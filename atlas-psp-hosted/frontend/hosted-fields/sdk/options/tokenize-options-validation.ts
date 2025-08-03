import {
  BasicValidation, HostedError, HostedErrorEntity, ShippingAddress, ThreeDSv2Validation,
} from 'hosted-utils';
import {
  BillingAddress, ThreeDSOptions, TokenizeOptions, VaultOptions,
} from 'sdk/options/tokenize-options';

const SHIP_METHODS: string[] = ['N', 'T', 'C', 'O', 'S'];
const MIN_AMOUNT_3DS_V1 = 1;
const MIN_AMOUNT_3DS_V2 = 0;

export function validateTokenizeOptions(options: TokenizeOptions): void {
  if (!BasicValidation.isProvided(options)) {
    return;
  }
  if (!BasicValidation.isObject(options)) {
    throw HostedError.createInvalidOptionsArgumentError();
  }

  const anyOptions = options as any;
  if (!options.threeDS && (anyOptions.amount || anyOptions.currency || anyOptions.accountId)) {
    options.threeDS = {
      amount: anyOptions.amount,
      currency: anyOptions.currency,
      accountId: anyOptions.accountId,
    };
  }

  if (BasicValidation.isProvided(options.threeDS)) {
    validateThreeDS(options.threeDS);
    validateThreeDSv2(options.threeDS);
    validateAmount(options.threeDS);
  }

  if (BasicValidation.isProvided(options.vault)) {
    validateVaultOptions(options.vault);
  }
}

function validateThreeDS(threeDS: ThreeDSOptions): void {
  if (!BasicValidation.isObject(threeDS)) {
    throw HostedError.createInvalidThreeDS();
  }
  if (!BasicValidation.isCurrencyValid(threeDS.currency)) {
    throw HostedError.createInvalidThreeDSCurrencyError();
  }
  if (!BasicValidation.isNumber(threeDS.accountId) || threeDS.accountId <= 0) {
    throw HostedError.createInvalidThreeDSAccountIdError();
  }
}

function validateThreeDSv2(threeDS: ThreeDSOptions): void {
  const error: HostedErrorEntity = ThreeDSv2Validation.validateOptions(threeDS);
  if (error) {
    throw error;
  }
}

function validateVaultOptions(vault: VaultOptions): void {
  if (!BasicValidation.isObject(vault)) {
    throw HostedError.createInvalidVault();
  }
  if (isStringInvalid(vault.holderName, 160)) {
    throw HostedError.createInvalidHolderNameError();
  }
  if (BasicValidation.isProvided(vault.billingAddress)) {
    validateBillingAddress(vault.billingAddress);
  }
  if (BasicValidation.isProvided(vault.shippingAddress)) {
    validateShippingAddress(vault.shippingAddress);
  }
  if (
    BasicValidation.isProvided(vault.billingAddress)
    && vault.billingAddress.useAsShippingAddress
    && BasicValidation.isProvided(vault.shippingAddress)
  ) {
    throw HostedError.createInvalidShippingAddressOperation();
  }
}

function validateBillingAddress(address: BillingAddress): void {
  if (!BasicValidation.isObject(address)) {
    throw HostedError.createInvalidBillingAddress();
  }
  if (!BasicValidation.isCountryValid(address.country)) {
    throw HostedError.createInvalidBillingAddressCountryError();
  }
  if (!BasicValidation.isString(address.zip) || address.zip.length > 10 || address.zip.length === 0) {
    throw HostedError.createInvalidBillingAddressZipError();
  }
  if (isStringInvalid(address.state, 40)) {
    throw HostedError.createInvalidBillingAddressStateError();
  }
  if (isStringInvalid(address.city, 40)) {
    throw HostedError.createInvalidBillingAddressCityError();
  }
  if (isStringInvalid(address.street, 50)) {
    throw HostedError.createInvalidBillingAddressStreetError();
  }
  if (isStringInvalid(address.street2, 50)) {
    throw HostedError.createInvalidBillingAddressStreet2Error();
  }
  if (!BasicValidation.isOptionalBoolean(address.useAsShippingAddress)) {
    throw HostedError.createInvalidBillingAddressUseAsShippingAddressError();
  }
}

function validateShippingAddress(shippingAddress: ShippingAddress): void {
  if (!BasicValidation.isObject(shippingAddress)) {
    throw HostedError.createInvalidShippingAddress();
  }
  if (isStringInvalid(shippingAddress.street, 50, 1)) {
    throw HostedError.createInvalidShippingAddressStreetError();
  }
  if (isStringInvalid(shippingAddress.street2, 50, 1)) {
    throw HostedError.createInvalidShippingAddressStreet2Error();
  }
  if (isStringInvalid(shippingAddress.city, 40, 1)) {
    throw HostedError.createInvalidShippingAddressCityError();
  }
  if (isStringInvalid(shippingAddress.state, 40, 1)) {
    throw HostedError.createInvalidShippingAddressStateError();
  }
  if (BasicValidation.isProvided(shippingAddress.country) && !BasicValidation.isCountryValid(shippingAddress.country)) {
    throw HostedError.createInvalidShippingAddressCountryError();
  }
  if (isStringInvalid(shippingAddress.zip, 10, 1)) {
    throw HostedError.createInvalidShippingAddressZipError();
  }
  if (!BasicValidation.isOptionalArrayElement(SHIP_METHODS, shippingAddress.shipMethod)) {
    throw HostedError.createInvalidShippingAddressShipMethodError(shippingAddress.shipMethod);
  }
}

function isStringInvalid(value: string, maxLength: number, minLenght = 0): boolean {
  return (
    BasicValidation.isProvided(value)
    && (!BasicValidation.isString(value) || value.length > maxLength || value.length < minLenght)
  );
}

function validateAmount(threeDS: ThreeDSOptions): void {
  if (threeDS.useThreeDSecureVersion2 && !BasicValidation.isAmountValid(threeDS.amount, MIN_AMOUNT_3DS_V2)) {
    throw HostedError.createInvalidThreeDSAmountError();
  }
  if (!threeDS.useThreeDSecureVersion2 && !BasicValidation.isAmountValid(threeDS.amount, MIN_AMOUNT_3DS_V1)) {
    throw HostedError.createInvalidThreeDSAmountError();
  }
}

let errorMap = {
  "createInvalidCallbackError": {
    "code": "9001",
    "name": "createInvalidCallbackError",
    "message": "Callback should be function."
  },
  "createInvalidNumberOfArgumentsError": {
    "code": "9002",
    "name": "createInvalidNumberOfArgumentsError",
    "message": "Invalid number of arguments."
  },
  "createInvalidApiKeyError": {
    "code": "9003",
    "name": "createInvalidApiKeyError",
    "message": "Invalid apiKey parameter."
  },
  "createUnhandledErrorError": {
    "code": "9004",
    "name": "createUnhandledErrorError",
    "message": "Unhandled error occurred."
  },
  "createAccountConfigurationError": {
    "code": "9005",
    "name": "createAccountConfigurationError",
    "message": "Account not configured correctly."
  },
  "createInvalidOptionsArgumentError": {
    "code": "9006",
    "name": "createInvalidOptionsArgumentError",
    "message": "Invalid options argument."
  },
  "createInvalidEnvironmentOptionsError": {
    "code": "9007",
    "name": "createInvalidEnvironmentOptionsError",
    "message": "Environment options is not a string neither an object."
  },
  "createEnvironmentDoesntMatchError": {
    "code": "9008",
    "name": "createEnvironmentDoesntMatchError",
    "message": "Environment doesn't match any of the predefined values (possible: TEST, LIVE; actual: msgparam1)."
  },
  "createEnvironmentUrlShouldNotBeEmptyStringError": {
    "code": "9009",
    "name": "createEnvironmentUrlShouldNotBeEmptyStringError",
    "message": "Environment url should be non empty string."
  },
  "createEnvironmentAssetsUrlShouldNotBeEmptyStringError": {
    "code": "9010",
    "name": "createEnvironmentAssetsUrlShouldNotBeEmptyStringError",
    "message": "Environment assetsUrl should be non empty string."
  },
  "createInvalidBillingAddressCountryError": {
    "code": "9012",
    "name": "createInvalidBillingAddressCountryError",
    "message": "BillingAddress country should be valid country code."
  },
  "createInvalidBillingAddressZipError": {
    "code": "9013",
    "name": "createInvalidBillingAddressZipError",
    "message": "BillingAddress zip should be valid zip code."
  },
  "createInvalidBillingAddressStateError": {
    "code": "9014",
    "name": "createInvalidBillingAddressStateError",
    "message": "BillingAddress state should be valid state."
  },
  "createInvalidBillingAddressCityError": {
    "code": "9015",
    "name": "createInvalidBillingAddressCityError",
    "message": "BillingAddress city should be valid city."
  },
  "createInvalidBillingAddressNickNameError": {
    "code": "9016",
    "name": "createInvalidBillingAddressNickNameError",
    "message": "BillingAddress nickName should be valid nickName."
  },
  "createInvalidBillingAddressStreetError": {
    "code": "9017",
    "name": "createInvalidBillingAddressStreetError",
    "message": "BillingAddress street should be valid street."
  },
  "createInvalidBillingAddressStreet2Error": {
    "code": "9018",
    "name": "createInvalidBillingAddressStreet2Error",
    "message": "BillingAddress street2 should be valid street."
  },
  "createInvalidBillingAddress": {
    "code": "9019",
    "name": "createInvalidBillingAddress",
    "message": "BillingAddress should be object."
  },
  "createInvalidPayoutType": {
    "code": "9020",
    "name": "createInvalidPayoutType",
    "message": "payout should be a boolean."
  },
  "createRequiredPayoutConfigParameter": {
    "code": "9021",
    "name": "createRequiredPayoutConfigParameter",
    "message": "payoutConfig must be provided if payout is passed as true"
  },
  "createInvalidPayoutConfigType": {
    "code": "9022",
    "name": "createInvalidPayoutConfigType",
    "message": "payoutConfig should be an object."
  },
  "createInvalidMaximumAmountParameter": {
    "code": "9023",
    "name": "createInvalidMaximumAmountParameter",
    "message": "payoutConfig.maximumAmount should be a valid value and it should not be less than msgParam1"
  },
  "createInvalidAmountParameter": {
    "code": "9024",
    "name": "createInvalidAmountParameter",
    "message": "amount should be a valid value and it should not be less than msgParam1"
  },
  "createInvalidPayoutConfigAmountParameters": {
    "code": "9025",
    "name": "createInvalidPayoutConfigAmountParameters",
    "message": "amount cannot be greater than payoutConfig.maximumAmount"
  },
  "createNoResponseFromServerError": {
    "code": "9026",
    "name": "createNoResponseFromServerError",
    "message": "No connection to server."
  },
  "createInvalidResponseError": {
    "code": "9027",
    "name": "createInvalidResponseError",
    "message": "Error communicating with server."
  },
  "createTokenizeInvalidFieldsError": {
    "code": "9028",
    "name": "createTokenizeInvalidFieldsError",
    "message": "Invalid fields: msgParam1."
  },
  "createEventsShouldBeStringError": {
    "code": "9029",
    "name": "createEventsShouldBeStringError",
    "message": "Events should be string."
  },
  "createNoContainerElementFoundError": {
    "code": "9039",
    "name": "createNoContainerElementFoundError",
    "message": "No container element was found using msgParam1 selector."
  },
  "createMoreThanOneContainerFoundError": {
    "code": "9040",
    "name": "createMoreThanOneContainerFoundError",
    "message": "More than one container element was found using msgParam1 selector."
  },
  "createSameContainerFoundForError": {
    "code": "9041",
    "name": "createSameContainerFoundForError",
    "message": "The same container was found for both msgParam1 and msgParam2."
  },
  "createMixedExpiryDateConfigurationError": {
    "code": "9042",
    "name": "createMixedExpiryDateConfigurationError",
    "message": "Wrong expiry date field configuration! Either expiryDate or both expiryMonth and expiryYear should be set."
  },
  "createInvalidCardNumberSeparatorError": {
    "code": "9047",
    "name": "createInvalidCardNumberSeparatorError",
    "message": "Invalid card number separator."
  },
  "createInvalidAmountError": {
    "code": "9059",
    "name": "createInvalidAmountError",
    "message": "Invalid amount parameter."
  },
  "createInvalidAmountConfiguration": {
    "code": "9060",
    "name": "createInvalidAmountConfiguration",
    "message": "Cannot have canEditAmount set to false, when no amount is provided."
  },
  "createInvalidCurrencyError": {
    "code": "9061",
    "name": "createInvalidCurrencyError",
    "message": "Invalid currency parameter."
  },
  "createInvalidDetailsError": {
    "code": "9062",
    "name": "createInvalidDetailsError",
    "message": "Details should be string no longer than 200 characters."
  },
  "createInvalidLocaleError": {
    "code": "9063",
    "name": "createInvalidLocaleError",
    "message": "Invalid locale parameter."
  },
  "createInvalidImageUrlError": {
    "code": "9064",
    "name": "createInvalidImageUrlError",
    "message": "Invalid imageUrl parameter."
  },
  "createInvalidAccountsError": {
    "code": "9065",
    "name": "createInvalidAccountsError",
    "message": "Accounts should be object."
  },
  "createInvalidCloseCallbackError": {
    "code": "9066",
    "name": "createInvalidCloseCallbackError",
    "message": "Close callback should be function."
  },
  "createInvalidAccountIdError": {
    "code": "9067",
    "name": "createInvalidAccountIdError",
    "message": "Invalid account ID for msgParam1."
  },
  "createCheckoutAlreadyOpenedError": {
    "code": "9068",
    "name": "createCheckoutAlreadyOpenedError",
    "message": "Atlas Checkout already opened."
  },
  "createFailedToInitializeCheckoutError": {
    "code": "9070",
    "name": "createFailedToInitializeCheckoutError",
    "message": "Failed to initialize Atlas Checkout iframe."
  },
  "createInvalidPaymentMethodError": {
    "code": "9071",
    "name": "createInvalidPaymentMethodError",
    "message": "Invalid payment method: msgParam1."
  },
  "createInvalidDisplayPaymentMethodsError": {
    "code": "9072",
    "name": "createInvalidDisplayPaymentMethodsError",
    "message": "Invalid displayPaymentMethods parameter."
  },
  "createDuplicatePaymentMethodsError": {
    "code": "9073",
    "name": "createDuplicatePaymentMethodsError",
    "message": "Duplicate entries in displayPaymentMethods parameter are not allowed."
  },
  "createAtlasRequestNotInitialized": {
    "code": "9075",
    "name": "createAtlasRequestNotInitialized",
    "message": "Atlas Request not initialized."
  },
  "createInvalidCountryError": {
    "code": "9076",
    "name": "createInvalidCountryError",
    "message": "Invalid country parameter."
  },
  "createAtlasRequestAlreadyInitialized": {
    "code": "9079",
    "name": "createAtlasRequestAlreadyInitialized",
    "message": "Atlas Request is already initialized."
  },
  "createInvalidSimulatorParameterError": {
    "code": "9080",
    "name": "createInvalidSimulatorParameterError",
    "message": "Invalid simulator parameter."
  },
  "createInvalidPaysafecardConsumerIdParameterError": {
    "code": "9081",
    "name": "createInvalidPaysafecardConsumerIdParameterError",
    "message": "Invalid Paysafecard consumer id parameter."
  },
  "createInvalidPaysafecashConsumerIdParameterError": {
    "code": "9082",
    "name": "createInvalidPaysafecashConsumerIdParameterError",
    "message": "Invalid Paysafecash consumer id parameter."
  },
  "createInvalidSkrillConsumerIdParameterError": {
    "code": "9083",
    "name": "createInvalidSkrillConsumerIdParameterError",
    "message": "Invalid Skrill consumer id parameter."
  },
  "createInvalidPaypalConsumerIdParameterError": {
    "code": "9084",
    "name": "createInvalidPaypalConsumerIdParameterError",
    "message": "Invalid Paypal consumer id parameter."
  },
  "createInvalidInstantACHConsumerIdParameterError": {
    "code": "9085",
    "name": "createInvalidInstantACHConsumerIdParameterError",
    "message": "Invalid Instant ACH consumer id parameter."
  },
  "createInvalidNetellerConsumerIdParameterError": {
    "code": "9086",
    "name": "createInvalidNetellerConsumerIdParameterError",
    "message": "Invalid Neteller consumer id parameter."
  },
  "createInvalidSightlineConsumerIdParameterError": {
    "code": "9087",
    "name": "createInvalidSightlineConsumerIdParameterError",
    "message": "Invalid Sightline consumer id parameter."
  },
  "createInvalidSightlineSSNParameterError": {
    "code": "9088",
    "name": "createInvalidSightlineSSNParameterError",
    "message": "Invalid Sightline ssn parameter."
  },
  "createInvalidSightlineLast4SSNParameterError": {
    "code": "9089",
    "name": "createInvalidSightlineLast4SSNParameterError",
    "message": "Invalid Sightline last4ssn parameter"
  },
  "createInvalidVippreferredConsumerIdParameterError": {
    "code": "9090",
    "name": "createInvalidVippreferredConsumerIdParameterError",
    "message": "Invalid VIP Preferred consumer id parameter."
  },
  "createInvalidInstantAchConfigurationError": {
    "code": "9091",
    "name": "createInvalidInstantAchConfigurationError",
    "message": "setupOptions.paymentMethodDetails.instantach should be provided when payout is true."
  },
  "createInvalidInstantAchEmailSubjectError": {
    "code": "9092",
    "name": "createInvalidInstantAchEmailSubjectError",
    "message": "setupOptions.paymentMethodDetails.instantach.emailSubject should be provided when payout is true."
  },
  "createInvalidSkrillEmailSubjectError": {
    "code": "9093",
    "name": "createInvalidSkrillEmailSubjectError",
    "message": "setupOptions.paymentMethodDetails.skrill.emailSubject should be provided when payout is true."
  },
  "createInvalidInstantAchEmailMessageError": {
    "code": "9094",
    "name": "createInvalidInstantAchEmailMessageError",
    "message": "setupOptions.paymentMethodDetails.instantach.emailMessage should be provided when payout is true."
  },
  "createInvalidSkrillEmailMessageError": {
    "code": "9095",
    "name": "createInvalidSkrillEmailMessageError",
    "message": "setupOptions.paymentMethodDetails.skrill.emailMessage should be provided when payout is true."
  },
  "createInvalidpaypalRecipientTypeError": {
    "code": "9096",
    "name": "createInvalidpaypalRecipientTypeError",
    "message": "setupOptions.paymentMethodDetails.paypal.reciepientType should be provided when payout is true."
  },
  "createInvalidInstantACHPaymentIdParameterError": {
    "code": "9097",
    "name": "createInvalidInstantACHPaymentIdParameterError",
    "message": "setupOptions.paymentMethodDetails.instantach.paymentId is required when payout is true."
  },
  "createInvalidDynamicDescriptorInMerchantDescriptorError": {
    "code": "9098",
    "name": "createInvalidDynamicDescriptorInMerchantDescriptorError",
    "message": "Invalid parameter in merchantDescriptor.dynamicDescriptor"
  },
  "createInvalidPhoneInMerchantDescriptorError": {
    "code": "9099",
    "name": "createInvalidPhoneInMerchantDescriptorError",
    "message": "Invalid parameter in merchantDescriptor.phone"
  },
  "createFailedToLoadAvailablePaymentMethods": {
    "code": "9100",
    "name": "createFailedToLoadAvailablePaymentMethods",
    "message": "Failed to load available payment methods."
  },
  "createNoAvailablePaymentMethodsError": {
    "code": "9101",
    "name": "createNoAvailablePaymentMethodsError",
    "message": "There are no available payment methods for this api key."
  },
  "createInsecurePageError": {
    "code": "9109",
    "name": "createInsecurePageError",
    "message": "Insecure page. The page should be served over HTTPS and have a valid certificate."
  },
  "createInvalidCustomerIdError": {
    "code": "9110",
    "name": "createInvalidCustomerIdError",
    "message": "Customer Id should be a valid string."
  },
  "createInvalidCustomerOptionsError": {
    "code": "9111",
    "name": "createInvalidCustomerOptionsError",
    "message": "Customer options is not an object."
  },
  "createInvalidCustomerFirstNameError": {
    "code": "9112",
    "name": "createInvalidCustomerFirstNameError",
    "message": "Customer firstName should be valid."
  },
  "createInvalidCustomerLastNameError": {
    "code": "9113",
    "name": "createInvalidCustomerLastNameError",
    "message": "Customer lastName should be valid."
  },
  "createInvalidCustomerDateOfBirthError": {
    "code": "9114",
    "name": "createInvalidCustomerDateOfBirthError",
    "message": "Customer dateOfBirth is not an object."
  },
  "createInvalidCustomerDateOfBirthDayError": {
    "code": "9115",
    "name": "createInvalidCustomerDateOfBirthDayError",
    "message": "Customer dateOfBirth.day should be valid."
  },
  "createInvalidCustomerDateOfBirthMonthError": {
    "code": "9116",
    "name": "createInvalidCustomerDateOfBirthMonthError",
    "message": "Customer dateOfBirth.month should be valid."
  },
  "createInvalidCustomerDateOfBirthYearError": {
    "code": "9117",
    "name": "createInvalidCustomerDateOfBirthYearError",
    "message": "Customer dateOfBirth.year should be valid."
  },
  "createInvalidCustomerDateOfBirthLimitError": {
    "code": "9118",
    "name": "createInvalidCustomerDateOfBirthLimitError",
    "message": "Customer dateOfBirth should be less than current date."
  },
  "createInvalidCustomerEmailError": {
    "code": "9119",
    "name": "createInvalidCustomerEmailError",
    "message": "Customer email should be valid."
  },
  "createInvalidSkinError": {
    "code": "9120",
    "name": "createInvalidSkinError",
    "message": "Invalid skin value."
  },
  "createInvalidCanEditAmountError": {
    "code": "9121",
    "name": "createInvalidCanEditAmountError",
    "message": "Invalid canEditAmount value."
  },
  "createInvalidMerchantRefNumberError": {
    "code": "9122",
    "name": "createInvalidMerchantRefNumberError",
    "message": "Invalid merchantRefNum value."
  },
  "createInvalidSimulatorError": {
    "code": "9123",
    "name": "createInvalidSimulatorError",
    "message": "Invalid simulator value."
  },
  "createInvalidLiveModeError": {
    "code": "9124",
    "name": "createInvalidLiveModeError",
    "message": "Invalid liveMode value."
  },
  "createInvalidThreeDsMerchantUrlError": {
    "code": "9125",
    "name": "createInvalidThreeDsMerchantUrlError",
    "message": "Invalid ThreeDs MerchantUrl value."
  },
  "createInvalidDeviceChannelError": {
    "code": "9126",
    "name": "createInvalidDeviceChannelError",
    "message": "Invalid ThreeDs DeviceChannel value."
  },
  "createInvalidMessageCategoryError": {
    "code": "9127",
    "name": "createInvalidMessageCategoryError",
    "message": "Invalid ThreeDs MessageCategory value."
  },
  "createInvalidAuthenticationPurposeError": {
    "code": "9128",
    "name": "createInvalidAuthenticationPurposeError",
    "message": "Invalid ThreeDs AuthenticationPurpose value."
  },
  "createInvalidbrowserDetailsError": {
    "code": "9129",
    "name": "createInvalidbrowserDetailsError",
    "message": "Invalid or missing ThreeDs browserDetails properties."
  },
  "createInvalidtravelDetailsError": {
    "code": "9130",
    "name": "createInvalidtravelDetailsError",
    "message": "Invalid or missing ThreeDs travelDetails properties."
  },
  "createMultiplePaymentMethodsError": {
    "code": "9131",
    "name": "createMultiplePaymentMethodsError",
    "message": "Failed to launch checkout. Please contact website support for assistance."
  },
  "createMissingAccountIdsForSharedAPIKeyError": {
    "code": "9132",
    "name": "createMissingAccountIdsForSharedAPIKeyError",
    "message": "Missing accountIds while launching with Shared API Key."
  }
};
// import * as errorMap from "errorMapping.json";
export class HostedErrorEntity implements Error {
  name = "HostedErrorEntity";
  message: string;
  code: string;
  detailedMessage: string;

  constructor(
    private errorObj: any,
    public correlationId: string,
    private msgParams?: any
  ) {
    let msg = this.errorObj.message;
    if (msgParams) {
      for (let i = 0; i < msgParams.length; i++) {
        this.errorObj.message.replace("msgParam" + (i + 1), this.msgParams[i]);
      }
    }
    this.detailedMessage = msg,
    this.code = this.errorObj.code,
    this.message = `There was an error (${this.code}), please contact our support.`;
  }

  toString(): string {
    delete this.errorObj;
    return JSON.stringify(this);
  }
}

export class HostedErrorEntityCustom implements Error {
  name = "HostedErrorEntity";
  message: string;

  constructor(
    public detailedMessage: string = `There was an error, please contact our support.`,
    public correlationId?: string
  ) {
    this.message = this.detailedMessage;
  }

  toString(): string {
    return JSON.stringify(this);
  }
}

export namespace HostedError {

  // Common errors
  export function createInvalidCallbackError(instanceId: string): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidCallbackError, instanceId);
  }

  export function createInvalidNumberOfArgumentsError(instanceId: string): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidNumberOfArgumentsError, instanceId);
  }

  export function createInvalidApiKeyError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidApiKeyError, null);
  }

  export function createUnhandledErrorError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createUnhandledErrorError, null);
  }

  export function createAccountConfigurationError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createAccountConfigurationError, null);
  }

  export function createInvalidOptionsArgumentError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidOptionsArgumentError, null);
  }

  export function createInvalidEnvironmentOptionsError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidEnvironmentOptionsError, null);
  }

  export function createEnvironmentDoesntMatchError(environment: string): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createEnvironmentDoesntMatchError, null, [environment]);
  }

  export function createEnvironmentUrlShouldNotBeEmptyStringError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createEnvironmentUrlShouldNotBeEmptyStringError, null);
  }

  export function createEnvironmentAssetsUrlShouldNotBeEmptyStringError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createEnvironmentAssetsUrlShouldNotBeEmptyStringError, null);
  }

  export function createInvalidBillingAddressCountryError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidBillingAddressCountryError, null);
  }

  export function createInvalidBillingAddressZipError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidBillingAddressZipError, null);
  }

  export function createInvalidBillingAddressStateError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidBillingAddressStateError, null);
  }

  export function createInvalidBillingAddressCityError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidBillingAddressCityError, null);
  }

  export function createInvalidBillingAddressNickNameError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidBillingAddressNickNameError, null);
  }

  export function createInvalidBillingAddressStreetError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidBillingAddressStreetError, null);
  }

  export function createInvalidBillingAddressStreet2Error(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidBillingAddressStreet2Error, null);
  }

  export function createInvalidBillingAddress(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidBillingAddress, null);
  }

  export function createInvalidPayoutType(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidPayoutType, null);
  }

  export function createRequiredPayoutConfigParameter(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createRequiredPayoutConfigParameter, null);
  }

  export function createInvalidPayoutConfigType(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidPayoutConfigType, null);
  }

  export function createInvalidMaximumAmountParameter(value: string): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidMaximumAmountParameter, null);
  }

  export function createInvalidAmountParameter(value: string): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidAmountParameter, null, [value]);
  }

  export function createInvalidPayoutConfigAmountParameters(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidPayoutConfigAmountParameters, null);
  }

  export function createCustomerVaultError(code: string, message: string, fields: string): HostedErrorEntity {
    switch (code) {
      case "5068":
        if (fields) {
          return createTokenizeInvalidFieldsError(fields);
        }
        return new HostedErrorEntity(code, message);
      case "7508":
        return createTokenizeInvalidFieldsError("card number");
      default:
        return new HostedErrorEntity(code, message);
    }
  }

  export function createNoResponseFromServerError(): HostedErrorEntity {
    let message = errorMap.createNoResponseFromServerError;
    return new HostedErrorEntity(message, null);
  }

  export function createInvalidResponseError(): HostedErrorEntity {
    let message = errorMap.createInvalidResponseError;
    return new HostedErrorEntity(message, null);
  }

  export function createTokenizeInvalidFieldsError(fields: string): HostedErrorEntity {
    let message = errorMap.createTokenizeInvalidFieldsError;
    return new HostedErrorEntity(message, null, [fields]);
  }

  export function createEventsShouldBeStringError(instanceId: string): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createEventsShouldBeStringError, instanceId);
  }

  export function createNoContainerElementFoundError(fieldName: string): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createNoContainerElementFoundError, null, fieldName);
  }

  export function createMoreThanOneContainerFoundError(fieldName: string): HostedErrorEntity {
    return new HostedErrorEntity(
      errorMap.createMoreThanOneContainerFoundError, null, [fieldName]);
  }

  export function createSameContainerFoundForError(firstField: string, secondField: string): HostedErrorEntity {
    return new HostedErrorEntity(
      errorMap.createSameContainerFoundForError, null, [firstField, secondField]);
  }

  export function createMixedExpiryDateConfigurationError(): HostedErrorEntity {
    return new HostedErrorEntity(
      errorMap.createMixedExpiryDateConfigurationError, null);
  }

  export function createInvalidCardNumberSeparatorError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidCardNumberSeparatorError, null);
  }

  export function createInvalidAmountError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidAmountError, null);
  }

  export function createInvalidAmountConfiguration(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidAmountConfiguration, null);
  }

  export function createInvalidCurrencyError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidCurrencyError, null);
  }

  export function createInvalidDetailsError(instanceId: string): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidDetailsError, instanceId);
  }

  export function createInvalidLocaleError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidLocaleError, null);
  }

  export function createInvalidImageUrlError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidImageUrlError, null);
  }

  export function createInvalidAccountsError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidAccountsError, null);
  }

  export function createInvalidCloseCallbackError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidCloseCallbackError, null);
  }

  export function createInvalidAccountIdError(paymentMethod: string): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidAccountIdError, null, [paymentMethod]);
  }

  export function createCheckoutAlreadyOpenedError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createCheckoutAlreadyOpenedError, null);
  }

  export function createFailedToInitializeCheckoutError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createFailedToInitializeCheckoutError, null);
  }

  export function createInvalidPaymentMethodError(paymentMethod: string): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidPaymentMethodError, null, [paymentMethod]);
  }

  export function createInvalidDisplayPaymentMethodsError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidDisplayPaymentMethodsError, null);
  }

  export function createDuplicatePaymentMethodsError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createDuplicatePaymentMethodsError, null);
  }

  export function createDisplayPaymentMethodsNotSupportedError
  (supportedPaymentMethods: string[]): HostedErrorEntityCustom {
    return new HostedErrorEntityCustom(
      "Your account is not configured for the passed displayPaymentMethods. " +
      `Supported payment methods: [${supportedPaymentMethods.join(", ")}].`);
  }

  // Request errors
  export function createAtlasRequestNotInitialized(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createAtlasRequestNotInitialized, null);
  }

  export function createInvalidCountryError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidCountryError, null);
  }

  export function createAtlasRequestAlreadyInitialized(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createAtlasRequestAlreadyInitialized, null);
  }

  export function createInvalidSimulatorParameterError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidSimulatorParameterError, null);
  }

  export function createInvalidPaysafecardConsumerIdParameterError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidPaysafecardConsumerIdParameterError, null);
  }

  export function createInvalidPaysafecashConsumerIdParameterError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidPaysafecashConsumerIdParameterError, null);
  }

  export function createInvalidSkrillConsumerIdParameterError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidSkrillConsumerIdParameterError, null);
  }

  export function createInvalidPaypalConsumerIdParameterError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidPaypalConsumerIdParameterError, null);
  }

  export function createInvalidInstantACHConsumerIdParameterError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidInstantACHConsumerIdParameterError, null);
  }

  export function createInvalidNetellerConsumerIdParameterError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidNetellerConsumerIdParameterError, null);
  }

  export function createInvalidSightlineConsumerIdParameterError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidSightlineConsumerIdParameterError, null);
  }

  export function createInvalidSightlineSSNParameterError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidSightlineSSNParameterError, null);
  }

  export function createInvalidSightlineLast4SSNParameterError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidSightlineLast4SSNParameterError, null);
  }

  export function createInvalidVippreferredConsumerIdParameterError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidVippreferredConsumerIdParameterError, null);
  }

  export function createInvalidInstantAchConfigurationError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidInstantAchConfigurationError, null);
  }

  export function createInvalidInstantAchEmailSubjectError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidInstantAchEmailSubjectError, null);
  }

  export function createInvalidSkrillEmailSubjectError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidSkrillEmailSubjectError, null);
  }

  export function createInvalidInstantAchEmailMessageError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidInstantAchEmailMessageError, null);
  }

  export function createInvalidSkrillEmailMessageError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidSkrillEmailMessageError, null);
  }

  export function createInvalidpaypalRecipientTypeError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidpaypalRecipientTypeError, null);
  }

  export function createInvalidInstantACHPaymentIdParameterError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidInstantACHPaymentIdParameterError, null);
  }

  export function createInvalidDynamicDescriptorInMerchantDescriptorError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidDynamicDescriptorInMerchantDescriptorError, null);
  }

  export function createInvalidPhoneInMerchantDescriptorError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidPhoneInMerchantDescriptorError, null);
  }

  export function createCurrencyNotSupportedError(requested: string, supported: string[]): HostedErrorEntityCustom {
    return new HostedErrorEntityCustom(`Requested currency: ` +
      `[${requested}] but Supported: [${supported.join(",")}]`);
  }

  export function createFailedToLoadAvailablePaymentMethods(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createFailedToLoadAvailablePaymentMethods, null);
  }

  export function createNoAvailablePaymentMethodsError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createNoAvailablePaymentMethodsError, null);
  }

  export function createUnableToShowButtonsError(requested: string[], supported: string[]): HostedErrorEntityCustom {
    if (!requested) {
      requested = ["NONE"];
    }

    if (!supported) {
      supported = ["NONE"];
    }

    return new HostedErrorEntityCustom(`Unable to show buttons. Requested: ` +
      `[${requested.join(",")}] but Supported: [${supported.join(",")}]`);
  }

  export function createInsecurePageError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInsecurePageError, null);
  }

  export function createInvalidCustomerIdError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidCustomerIdError, null);
  }

  export function createInvalidCustomerOptionsError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidCustomerOptionsError, null);
  }

  export function createInvalidCustomerFirstNameError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidCustomerFirstNameError, null);
  }

  export function createInvalidCustomerLastNameError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidCustomerLastNameError, null);
  }

  export function createInvalidCustomerDateOfBirthError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidCustomerDateOfBirthError, null);
  }

  export function createInvalidCustomerDateOfBirthDayError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidCustomerDateOfBirthDayError, null);
  }

  export function createInvalidCustomerDateOfBirthMonthError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidCustomerDateOfBirthMonthError, null);
  }

  export function createInvalidCustomerDateOfBirthYearError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidCustomerDateOfBirthYearError, null);
  }

  export function createInvalidCustomerDateOfBirthLimitError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidCustomerDateOfBirthLimitError, null);
  }

  export function createInvalidCustomerEmailError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidCustomerEmailError, null);
  }

  export function createInvalidSkinError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidSkinError, null);
  }

  export function createInvalidCanEditAmountError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidCanEditAmountError, null);
  }

  export function createInvalidMerchantRefNumberError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidMerchantRefNumberError, null);
  }

  export function createInvalidSimulatorError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidSimulatorError, null);
  }

  export function createInvalidLiveModeError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidLiveModeError, null);
  }

  // Error handle function for MerchantUrl in ThreeDs
  export function createInvalidThreeDsMerchantUrlError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidThreeDsMerchantUrlError, null);
  }

  // Error handle function for DeviceChannel in ThreeDs
  export function createInvalidDeviceChannelError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidDeviceChannelError, null);
  }

  // Error handle function for MessageCategory in ThreeDs
  export function createInvalidMessageCategoryError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidMessageCategoryError, null);
  }

  // Error handle function for AuthenticationPurpose in ThreeDs
  export function createInvalidAuthenticationPurposeError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidAuthenticationPurposeError, null);
  }

  // Error handle function for browserDetails in ThreeDs
  export function createInvalidbrowserDetailsError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidbrowserDetailsError, null);
  }

  // Error handle function for travelDetails in ThreeDs
  export function createInvalidtravelDetailsError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createInvalidtravelDetailsError, null);
  }

  // Error handle function for mutliple payment methods and no setup provided with accountId
  export function createMultiplePaymentMethodsError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createMultiplePaymentMethodsError, null);
  }

  // Error handle function for mutliple payment methods and no setup provided with accountId
  export function createMissingAccountIdsForSharedAPIKeyError(): HostedErrorEntity {
    return new HostedErrorEntity(errorMap.createMissingAccountIdsForSharedAPIKeyError, null);
  }
}

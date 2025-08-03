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
export class HostedErrorEntity {
    errorObj;
    correlationId;
    msgParams;
    name = "HostedErrorEntity";
    message;
    code;
    detailedMessage;
    constructor(errorObj, correlationId, msgParams) {
        this.errorObj = errorObj;
        this.correlationId = correlationId;
        this.msgParams = msgParams;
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
    toString() {
        delete this.errorObj;
        return JSON.stringify(this);
    }
}
export class HostedErrorEntityCustom {
    detailedMessage;
    correlationId;
    name = "HostedErrorEntity";
    message;
    constructor(detailedMessage = `There was an error, please contact our support.`, correlationId) {
        this.detailedMessage = detailedMessage;
        this.correlationId = correlationId;
        this.message = this.detailedMessage;
    }
    toString() {
        return JSON.stringify(this);
    }
}
export var HostedError;
(function (HostedError) {
    // Common errors
    function createInvalidCallbackError(instanceId) {
        return new HostedErrorEntity(errorMap.createInvalidCallbackError, instanceId);
    }
    HostedError.createInvalidCallbackError = createInvalidCallbackError;
    function createInvalidNumberOfArgumentsError(instanceId) {
        return new HostedErrorEntity(errorMap.createInvalidNumberOfArgumentsError, instanceId);
    }
    HostedError.createInvalidNumberOfArgumentsError = createInvalidNumberOfArgumentsError;
    function createInvalidApiKeyError() {
        return new HostedErrorEntity(errorMap.createInvalidApiKeyError, null);
    }
    HostedError.createInvalidApiKeyError = createInvalidApiKeyError;
    function createUnhandledErrorError() {
        return new HostedErrorEntity(errorMap.createUnhandledErrorError, null);
    }
    HostedError.createUnhandledErrorError = createUnhandledErrorError;
    function createAccountConfigurationError() {
        return new HostedErrorEntity(errorMap.createAccountConfigurationError, null);
    }
    HostedError.createAccountConfigurationError = createAccountConfigurationError;
    function createInvalidOptionsArgumentError() {
        return new HostedErrorEntity(errorMap.createInvalidOptionsArgumentError, null);
    }
    HostedError.createInvalidOptionsArgumentError = createInvalidOptionsArgumentError;
    function createInvalidEnvironmentOptionsError() {
        return new HostedErrorEntity(errorMap.createInvalidEnvironmentOptionsError, null);
    }
    HostedError.createInvalidEnvironmentOptionsError = createInvalidEnvironmentOptionsError;
    function createEnvironmentDoesntMatchError(environment) {
        return new HostedErrorEntity(errorMap.createEnvironmentDoesntMatchError, null, [environment]);
    }
    HostedError.createEnvironmentDoesntMatchError = createEnvironmentDoesntMatchError;
    function createEnvironmentUrlShouldNotBeEmptyStringError() {
        return new HostedErrorEntity(errorMap.createEnvironmentUrlShouldNotBeEmptyStringError, null);
    }
    HostedError.createEnvironmentUrlShouldNotBeEmptyStringError = createEnvironmentUrlShouldNotBeEmptyStringError;
    function createEnvironmentAssetsUrlShouldNotBeEmptyStringError() {
        return new HostedErrorEntity(errorMap.createEnvironmentAssetsUrlShouldNotBeEmptyStringError, null);
    }
    HostedError.createEnvironmentAssetsUrlShouldNotBeEmptyStringError = createEnvironmentAssetsUrlShouldNotBeEmptyStringError;
    function createInvalidBillingAddressCountryError() {
        return new HostedErrorEntity(errorMap.createInvalidBillingAddressCountryError, null);
    }
    HostedError.createInvalidBillingAddressCountryError = createInvalidBillingAddressCountryError;
    function createInvalidBillingAddressZipError() {
        return new HostedErrorEntity(errorMap.createInvalidBillingAddressZipError, null);
    }
    HostedError.createInvalidBillingAddressZipError = createInvalidBillingAddressZipError;
    function createInvalidBillingAddressStateError() {
        return new HostedErrorEntity(errorMap.createInvalidBillingAddressStateError, null);
    }
    HostedError.createInvalidBillingAddressStateError = createInvalidBillingAddressStateError;
    function createInvalidBillingAddressCityError() {
        return new HostedErrorEntity(errorMap.createInvalidBillingAddressCityError, null);
    }
    HostedError.createInvalidBillingAddressCityError = createInvalidBillingAddressCityError;
    function createInvalidBillingAddressNickNameError() {
        return new HostedErrorEntity(errorMap.createInvalidBillingAddressNickNameError, null);
    }
    HostedError.createInvalidBillingAddressNickNameError = createInvalidBillingAddressNickNameError;
    function createInvalidBillingAddressStreetError() {
        return new HostedErrorEntity(errorMap.createInvalidBillingAddressStreetError, null);
    }
    HostedError.createInvalidBillingAddressStreetError = createInvalidBillingAddressStreetError;
    function createInvalidBillingAddressStreet2Error() {
        return new HostedErrorEntity(errorMap.createInvalidBillingAddressStreet2Error, null);
    }
    HostedError.createInvalidBillingAddressStreet2Error = createInvalidBillingAddressStreet2Error;
    function createInvalidBillingAddress() {
        return new HostedErrorEntity(errorMap.createInvalidBillingAddress, null);
    }
    HostedError.createInvalidBillingAddress = createInvalidBillingAddress;
    function createInvalidPayoutType() {
        return new HostedErrorEntity(errorMap.createInvalidPayoutType, null);
    }
    HostedError.createInvalidPayoutType = createInvalidPayoutType;
    function createRequiredPayoutConfigParameter() {
        return new HostedErrorEntity(errorMap.createRequiredPayoutConfigParameter, null);
    }
    HostedError.createRequiredPayoutConfigParameter = createRequiredPayoutConfigParameter;
    function createInvalidPayoutConfigType() {
        return new HostedErrorEntity(errorMap.createInvalidPayoutConfigType, null);
    }
    HostedError.createInvalidPayoutConfigType = createInvalidPayoutConfigType;
    function createInvalidMaximumAmountParameter(value) {
        return new HostedErrorEntity(errorMap.createInvalidMaximumAmountParameter, null);
    }
    HostedError.createInvalidMaximumAmountParameter = createInvalidMaximumAmountParameter;
    function createInvalidAmountParameter(value) {
        return new HostedErrorEntity(errorMap.createInvalidAmountParameter, null, [value]);
    }
    HostedError.createInvalidAmountParameter = createInvalidAmountParameter;
    function createInvalidPayoutConfigAmountParameters() {
        return new HostedErrorEntity(errorMap.createInvalidPayoutConfigAmountParameters, null);
    }
    HostedError.createInvalidPayoutConfigAmountParameters = createInvalidPayoutConfigAmountParameters;
    function createCustomerVaultError(code, message, fields) {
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
    HostedError.createCustomerVaultError = createCustomerVaultError;
    function createNoResponseFromServerError() {
        let message = errorMap.createNoResponseFromServerError;
        return new HostedErrorEntity(message, null);
    }
    HostedError.createNoResponseFromServerError = createNoResponseFromServerError;
    function createInvalidResponseError() {
        let message = errorMap.createInvalidResponseError;
        return new HostedErrorEntity(message, null);
    }
    HostedError.createInvalidResponseError = createInvalidResponseError;
    function createTokenizeInvalidFieldsError(fields) {
        let message = errorMap.createTokenizeInvalidFieldsError;
        return new HostedErrorEntity(message, null, [fields]);
    }
    HostedError.createTokenizeInvalidFieldsError = createTokenizeInvalidFieldsError;
    function createEventsShouldBeStringError(instanceId) {
        return new HostedErrorEntity(errorMap.createEventsShouldBeStringError, instanceId);
    }
    HostedError.createEventsShouldBeStringError = createEventsShouldBeStringError;
    function createNoContainerElementFoundError(fieldName) {
        return new HostedErrorEntity(errorMap.createNoContainerElementFoundError, null, fieldName);
    }
    HostedError.createNoContainerElementFoundError = createNoContainerElementFoundError;
    function createMoreThanOneContainerFoundError(fieldName) {
        return new HostedErrorEntity(errorMap.createMoreThanOneContainerFoundError, null, [fieldName]);
    }
    HostedError.createMoreThanOneContainerFoundError = createMoreThanOneContainerFoundError;
    function createSameContainerFoundForError(firstField, secondField) {
        return new HostedErrorEntity(errorMap.createSameContainerFoundForError, null, [firstField, secondField]);
    }
    HostedError.createSameContainerFoundForError = createSameContainerFoundForError;
    function createMixedExpiryDateConfigurationError() {
        return new HostedErrorEntity(errorMap.createMixedExpiryDateConfigurationError, null);
    }
    HostedError.createMixedExpiryDateConfigurationError = createMixedExpiryDateConfigurationError;
    function createInvalidCardNumberSeparatorError() {
        return new HostedErrorEntity(errorMap.createInvalidCardNumberSeparatorError, null);
    }
    HostedError.createInvalidCardNumberSeparatorError = createInvalidCardNumberSeparatorError;
    function createInvalidAmountError() {
        return new HostedErrorEntity(errorMap.createInvalidAmountError, null);
    }
    HostedError.createInvalidAmountError = createInvalidAmountError;
    function createInvalidAmountConfiguration() {
        return new HostedErrorEntity(errorMap.createInvalidAmountConfiguration, null);
    }
    HostedError.createInvalidAmountConfiguration = createInvalidAmountConfiguration;
    function createInvalidCurrencyError() {
        return new HostedErrorEntity(errorMap.createInvalidCurrencyError, null);
    }
    HostedError.createInvalidCurrencyError = createInvalidCurrencyError;
    function createInvalidDetailsError(instanceId) {
        return new HostedErrorEntity(errorMap.createInvalidDetailsError, instanceId);
    }
    HostedError.createInvalidDetailsError = createInvalidDetailsError;
    function createInvalidLocaleError() {
        return new HostedErrorEntity(errorMap.createInvalidLocaleError, null);
    }
    HostedError.createInvalidLocaleError = createInvalidLocaleError;
    function createInvalidImageUrlError() {
        return new HostedErrorEntity(errorMap.createInvalidImageUrlError, null);
    }
    HostedError.createInvalidImageUrlError = createInvalidImageUrlError;
    function createInvalidAccountsError() {
        return new HostedErrorEntity(errorMap.createInvalidAccountsError, null);
    }
    HostedError.createInvalidAccountsError = createInvalidAccountsError;
    function createInvalidCloseCallbackError() {
        return new HostedErrorEntity(errorMap.createInvalidCloseCallbackError, null);
    }
    HostedError.createInvalidCloseCallbackError = createInvalidCloseCallbackError;
    function createInvalidAccountIdError(paymentMethod) {
        return new HostedErrorEntity(errorMap.createInvalidAccountIdError, null, [paymentMethod]);
    }
    HostedError.createInvalidAccountIdError = createInvalidAccountIdError;
    function createCheckoutAlreadyOpenedError() {
        return new HostedErrorEntity(errorMap.createCheckoutAlreadyOpenedError, null);
    }
    HostedError.createCheckoutAlreadyOpenedError = createCheckoutAlreadyOpenedError;
    function createFailedToInitializeCheckoutError() {
        return new HostedErrorEntity(errorMap.createFailedToInitializeCheckoutError, null);
    }
    HostedError.createFailedToInitializeCheckoutError = createFailedToInitializeCheckoutError;
    function createInvalidPaymentMethodError(paymentMethod) {
        return new HostedErrorEntity(errorMap.createInvalidPaymentMethodError, null, [paymentMethod]);
    }
    HostedError.createInvalidPaymentMethodError = createInvalidPaymentMethodError;
    function createInvalidDisplayPaymentMethodsError() {
        return new HostedErrorEntity(errorMap.createInvalidDisplayPaymentMethodsError, null);
    }
    HostedError.createInvalidDisplayPaymentMethodsError = createInvalidDisplayPaymentMethodsError;
    function createDuplicatePaymentMethodsError() {
        return new HostedErrorEntity(errorMap.createDuplicatePaymentMethodsError, null);
    }
    HostedError.createDuplicatePaymentMethodsError = createDuplicatePaymentMethodsError;
    function createDisplayPaymentMethodsNotSupportedError(supportedPaymentMethods) {
        return new HostedErrorEntityCustom("Your account is not configured for the passed displayPaymentMethods. " +
            `Supported payment methods: [${supportedPaymentMethods.join(", ")}].`);
    }
    HostedError.createDisplayPaymentMethodsNotSupportedError = createDisplayPaymentMethodsNotSupportedError;
    // Request errors
    function createAtlasRequestNotInitialized() {
        return new HostedErrorEntity(errorMap.createAtlasRequestNotInitialized, null);
    }
    HostedError.createAtlasRequestNotInitialized = createAtlasRequestNotInitialized;
    function createInvalidCountryError() {
        return new HostedErrorEntity(errorMap.createInvalidCountryError, null);
    }
    HostedError.createInvalidCountryError = createInvalidCountryError;
    function createAtlasRequestAlreadyInitialized() {
        return new HostedErrorEntity(errorMap.createAtlasRequestAlreadyInitialized, null);
    }
    HostedError.createAtlasRequestAlreadyInitialized = createAtlasRequestAlreadyInitialized;
    function createInvalidSimulatorParameterError() {
        return new HostedErrorEntity(errorMap.createInvalidSimulatorParameterError, null);
    }
    HostedError.createInvalidSimulatorParameterError = createInvalidSimulatorParameterError;
    function createInvalidPaysafecardConsumerIdParameterError() {
        return new HostedErrorEntity(errorMap.createInvalidPaysafecardConsumerIdParameterError, null);
    }
    HostedError.createInvalidPaysafecardConsumerIdParameterError = createInvalidPaysafecardConsumerIdParameterError;
    function createInvalidPaysafecashConsumerIdParameterError() {
        return new HostedErrorEntity(errorMap.createInvalidPaysafecashConsumerIdParameterError, null);
    }
    HostedError.createInvalidPaysafecashConsumerIdParameterError = createInvalidPaysafecashConsumerIdParameterError;
    function createInvalidSkrillConsumerIdParameterError() {
        return new HostedErrorEntity(errorMap.createInvalidSkrillConsumerIdParameterError, null);
    }
    HostedError.createInvalidSkrillConsumerIdParameterError = createInvalidSkrillConsumerIdParameterError;
    function createInvalidPaypalConsumerIdParameterError() {
        return new HostedErrorEntity(errorMap.createInvalidPaypalConsumerIdParameterError, null);
    }
    HostedError.createInvalidPaypalConsumerIdParameterError = createInvalidPaypalConsumerIdParameterError;
    function createInvalidInstantACHConsumerIdParameterError() {
        return new HostedErrorEntity(errorMap.createInvalidInstantACHConsumerIdParameterError, null);
    }
    HostedError.createInvalidInstantACHConsumerIdParameterError = createInvalidInstantACHConsumerIdParameterError;
    function createInvalidNetellerConsumerIdParameterError() {
        return new HostedErrorEntity(errorMap.createInvalidNetellerConsumerIdParameterError, null);
    }
    HostedError.createInvalidNetellerConsumerIdParameterError = createInvalidNetellerConsumerIdParameterError;
    function createInvalidSightlineConsumerIdParameterError() {
        return new HostedErrorEntity(errorMap.createInvalidSightlineConsumerIdParameterError, null);
    }
    HostedError.createInvalidSightlineConsumerIdParameterError = createInvalidSightlineConsumerIdParameterError;
    function createInvalidSightlineSSNParameterError() {
        return new HostedErrorEntity(errorMap.createInvalidSightlineSSNParameterError, null);
    }
    HostedError.createInvalidSightlineSSNParameterError = createInvalidSightlineSSNParameterError;
    function createInvalidSightlineLast4SSNParameterError() {
        return new HostedErrorEntity(errorMap.createInvalidSightlineLast4SSNParameterError, null);
    }
    HostedError.createInvalidSightlineLast4SSNParameterError = createInvalidSightlineLast4SSNParameterError;
    function createInvalidVippreferredConsumerIdParameterError() {
        return new HostedErrorEntity(errorMap.createInvalidVippreferredConsumerIdParameterError, null);
    }
    HostedError.createInvalidVippreferredConsumerIdParameterError = createInvalidVippreferredConsumerIdParameterError;
    function createInvalidInstantAchConfigurationError() {
        return new HostedErrorEntity(errorMap.createInvalidInstantAchConfigurationError, null);
    }
    HostedError.createInvalidInstantAchConfigurationError = createInvalidInstantAchConfigurationError;
    function createInvalidInstantAchEmailSubjectError() {
        return new HostedErrorEntity(errorMap.createInvalidInstantAchEmailSubjectError, null);
    }
    HostedError.createInvalidInstantAchEmailSubjectError = createInvalidInstantAchEmailSubjectError;
    function createInvalidSkrillEmailSubjectError() {
        return new HostedErrorEntity(errorMap.createInvalidSkrillEmailSubjectError, null);
    }
    HostedError.createInvalidSkrillEmailSubjectError = createInvalidSkrillEmailSubjectError;
    function createInvalidInstantAchEmailMessageError() {
        return new HostedErrorEntity(errorMap.createInvalidInstantAchEmailMessageError, null);
    }
    HostedError.createInvalidInstantAchEmailMessageError = createInvalidInstantAchEmailMessageError;
    function createInvalidSkrillEmailMessageError() {
        return new HostedErrorEntity(errorMap.createInvalidSkrillEmailMessageError, null);
    }
    HostedError.createInvalidSkrillEmailMessageError = createInvalidSkrillEmailMessageError;
    function createInvalidpaypalRecipientTypeError() {
        return new HostedErrorEntity(errorMap.createInvalidpaypalRecipientTypeError, null);
    }
    HostedError.createInvalidpaypalRecipientTypeError = createInvalidpaypalRecipientTypeError;
    function createInvalidInstantACHPaymentIdParameterError() {
        return new HostedErrorEntity(errorMap.createInvalidInstantACHPaymentIdParameterError, null);
    }
    HostedError.createInvalidInstantACHPaymentIdParameterError = createInvalidInstantACHPaymentIdParameterError;
    function createInvalidDynamicDescriptorInMerchantDescriptorError() {
        return new HostedErrorEntity(errorMap.createInvalidDynamicDescriptorInMerchantDescriptorError, null);
    }
    HostedError.createInvalidDynamicDescriptorInMerchantDescriptorError = createInvalidDynamicDescriptorInMerchantDescriptorError;
    function createInvalidPhoneInMerchantDescriptorError() {
        return new HostedErrorEntity(errorMap.createInvalidPhoneInMerchantDescriptorError, null);
    }
    HostedError.createInvalidPhoneInMerchantDescriptorError = createInvalidPhoneInMerchantDescriptorError;
    function createCurrencyNotSupportedError(requested, supported) {
        return new HostedErrorEntityCustom(`Requested currency: ` +
            `[${requested}] but Supported: [${supported.join(",")}]`);
    }
    HostedError.createCurrencyNotSupportedError = createCurrencyNotSupportedError;
    function createFailedToLoadAvailablePaymentMethods() {
        return new HostedErrorEntity(errorMap.createFailedToLoadAvailablePaymentMethods, null);
    }
    HostedError.createFailedToLoadAvailablePaymentMethods = createFailedToLoadAvailablePaymentMethods;
    function createNoAvailablePaymentMethodsError() {
        return new HostedErrorEntity(errorMap.createNoAvailablePaymentMethodsError, null);
    }
    HostedError.createNoAvailablePaymentMethodsError = createNoAvailablePaymentMethodsError;
    function createUnableToShowButtonsError(requested, supported) {
        if (!requested) {
            requested = ["NONE"];
        }
        if (!supported) {
            supported = ["NONE"];
        }
        return new HostedErrorEntityCustom(`Unable to show buttons. Requested: ` +
            `[${requested.join(",")}] but Supported: [${supported.join(",")}]`);
    }
    HostedError.createUnableToShowButtonsError = createUnableToShowButtonsError;
    function createInsecurePageError() {
        return new HostedErrorEntity(errorMap.createInsecurePageError, null);
    }
    HostedError.createInsecurePageError = createInsecurePageError;
    function createInvalidCustomerIdError() {
        return new HostedErrorEntity(errorMap.createInvalidCustomerIdError, null);
    }
    HostedError.createInvalidCustomerIdError = createInvalidCustomerIdError;
    function createInvalidCustomerOptionsError() {
        return new HostedErrorEntity(errorMap.createInvalidCustomerOptionsError, null);
    }
    HostedError.createInvalidCustomerOptionsError = createInvalidCustomerOptionsError;
    function createInvalidCustomerFirstNameError() {
        return new HostedErrorEntity(errorMap.createInvalidCustomerFirstNameError, null);
    }
    HostedError.createInvalidCustomerFirstNameError = createInvalidCustomerFirstNameError;
    function createInvalidCustomerLastNameError() {
        return new HostedErrorEntity(errorMap.createInvalidCustomerLastNameError, null);
    }
    HostedError.createInvalidCustomerLastNameError = createInvalidCustomerLastNameError;
    function createInvalidCustomerDateOfBirthError() {
        return new HostedErrorEntity(errorMap.createInvalidCustomerDateOfBirthError, null);
    }
    HostedError.createInvalidCustomerDateOfBirthError = createInvalidCustomerDateOfBirthError;
    function createInvalidCustomerDateOfBirthDayError() {
        return new HostedErrorEntity(errorMap.createInvalidCustomerDateOfBirthDayError, null);
    }
    HostedError.createInvalidCustomerDateOfBirthDayError = createInvalidCustomerDateOfBirthDayError;
    function createInvalidCustomerDateOfBirthMonthError() {
        return new HostedErrorEntity(errorMap.createInvalidCustomerDateOfBirthMonthError, null);
    }
    HostedError.createInvalidCustomerDateOfBirthMonthError = createInvalidCustomerDateOfBirthMonthError;
    function createInvalidCustomerDateOfBirthYearError() {
        return new HostedErrorEntity(errorMap.createInvalidCustomerDateOfBirthYearError, null);
    }
    HostedError.createInvalidCustomerDateOfBirthYearError = createInvalidCustomerDateOfBirthYearError;
    function createInvalidCustomerDateOfBirthLimitError() {
        return new HostedErrorEntity(errorMap.createInvalidCustomerDateOfBirthLimitError, null);
    }
    HostedError.createInvalidCustomerDateOfBirthLimitError = createInvalidCustomerDateOfBirthLimitError;
    function createInvalidCustomerEmailError() {
        return new HostedErrorEntity(errorMap.createInvalidCustomerEmailError, null);
    }
    HostedError.createInvalidCustomerEmailError = createInvalidCustomerEmailError;
    function createInvalidSkinError() {
        return new HostedErrorEntity(errorMap.createInvalidSkinError, null);
    }
    HostedError.createInvalidSkinError = createInvalidSkinError;
    function createInvalidCanEditAmountError() {
        return new HostedErrorEntity(errorMap.createInvalidCanEditAmountError, null);
    }
    HostedError.createInvalidCanEditAmountError = createInvalidCanEditAmountError;
    function createInvalidMerchantRefNumberError() {
        return new HostedErrorEntity(errorMap.createInvalidMerchantRefNumberError, null);
    }
    HostedError.createInvalidMerchantRefNumberError = createInvalidMerchantRefNumberError;
    function createInvalidSimulatorError() {
        return new HostedErrorEntity(errorMap.createInvalidSimulatorError, null);
    }
    HostedError.createInvalidSimulatorError = createInvalidSimulatorError;
    function createInvalidLiveModeError() {
        return new HostedErrorEntity(errorMap.createInvalidLiveModeError, null);
    }
    HostedError.createInvalidLiveModeError = createInvalidLiveModeError;
    // Error handle function for MerchantUrl in ThreeDs
    function createInvalidThreeDsMerchantUrlError() {
        return new HostedErrorEntity(errorMap.createInvalidThreeDsMerchantUrlError, null);
    }
    HostedError.createInvalidThreeDsMerchantUrlError = createInvalidThreeDsMerchantUrlError;
    // Error handle function for DeviceChannel in ThreeDs
    function createInvalidDeviceChannelError() {
        return new HostedErrorEntity(errorMap.createInvalidDeviceChannelError, null);
    }
    HostedError.createInvalidDeviceChannelError = createInvalidDeviceChannelError;
    // Error handle function for MessageCategory in ThreeDs
    function createInvalidMessageCategoryError() {
        return new HostedErrorEntity(errorMap.createInvalidMessageCategoryError, null);
    }
    HostedError.createInvalidMessageCategoryError = createInvalidMessageCategoryError;
    // Error handle function for AuthenticationPurpose in ThreeDs
    function createInvalidAuthenticationPurposeError() {
        return new HostedErrorEntity(errorMap.createInvalidAuthenticationPurposeError, null);
    }
    HostedError.createInvalidAuthenticationPurposeError = createInvalidAuthenticationPurposeError;
    // Error handle function for browserDetails in ThreeDs
    function createInvalidbrowserDetailsError() {
        return new HostedErrorEntity(errorMap.createInvalidbrowserDetailsError, null);
    }
    HostedError.createInvalidbrowserDetailsError = createInvalidbrowserDetailsError;
    // Error handle function for travelDetails in ThreeDs
    function createInvalidtravelDetailsError() {
        return new HostedErrorEntity(errorMap.createInvalidtravelDetailsError, null);
    }
    HostedError.createInvalidtravelDetailsError = createInvalidtravelDetailsError;
    // Error handle function for mutliple payment methods and no setup provided with accountId
    function createMultiplePaymentMethodsError() {
        return new HostedErrorEntity(errorMap.createMultiplePaymentMethodsError, null);
    }
    HostedError.createMultiplePaymentMethodsError = createMultiplePaymentMethodsError;
    // Error handle function for mutliple payment methods and no setup provided with accountId
    function createMissingAccountIdsForSharedAPIKeyError() {
        return new HostedErrorEntity(errorMap.createMissingAccountIdsForSharedAPIKeyError, null);
    }
    HostedError.createMissingAccountIdsForSharedAPIKeyError = createMissingAccountIdsForSharedAPIKeyError;
})(HostedError || (HostedError = {}));
//# sourceMappingURL=error.js.map
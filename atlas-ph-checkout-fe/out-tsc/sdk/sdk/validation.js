import { BasicValidation, Environment, HostedError } from "../utils";
import { AmountFormatter } from "../utils/component-lib/amount-formatter";
const SUPPORTED_LOCALES = ["en_US", "fr"];
const AVAILABLE_DEVICE_CHANNEL = ["BROWSER", "APP", "3RI"];
const AVAILABLE_MESSAGE_CATEGORY = ["PAYMENT", "NON_PAYMENT"];
const AVAILABLE_AUTHENTICATION_PURPOSE = ["PAYMENT_TRANSACTION", "INSTALLMENT_TRANSACTION"];
export function validateSetup(apiKey, setupOptions, closeCallback) {
    validateSetupNotAlreadyInvoked();
    if (!BasicValidation.isApiKey(apiKey)) {
        throw HostedError.createInvalidApiKeyError();
    }
    if (!BasicValidation.isOptionalFunction(closeCallback)) {
        throw HostedError.createInvalidCloseCallbackError();
    }
    validateSetupOptions(setupOptions);
}
function validateSetupNotAlreadyInvoked() {
    let iframeEl = document.getElementById("atlas-checkout");
    let preloadedIframeEl = document.getElementById("preloaded-atlas-checkout");
    if ((iframeEl && iframeEl.tagName === "IFRAME")
        || (preloadedIframeEl && preloadedIframeEl.tagName === "IFRAME" && preloadedIframeEl.isLoading === true)) {
        throw HostedError.createCheckoutAlreadyOpenedError();
    }
}
function validateSetupOptions(setupOptions) {
    if (!BasicValidation.isObject(setupOptions)) {
        throw HostedError.createInvalidOptionsArgumentError();
    }
    validateMandatoryOptions(setupOptions);
    validateEnvAndMerchantMetaInformation(setupOptions);
    validateDisplayPaymentMethods(setupOptions);
    validatePaymentMethodDetails(setupOptions);
    validateAmountAndCustomerId(setupOptions);
    validateMetaInformation(setupOptions);
    validateMerchantDescriptor(setupOptions);
    validatePayout(setupOptions);
    // validate function for verifiying ThreeDs
    validateThreeDsV2Details(setupOptions);
}
// function to validate displayPaymentMethods
function validateDisplayPaymentMethods(setupOptions) {
    if (BasicValidation.isProvided(setupOptions.displayPaymentMethods)) {
        if (!BasicValidation.isArray(setupOptions.displayPaymentMethods)) {
            throw HostedError.createInvalidDisplayPaymentMethodsError();
        }
        if (BasicValidation.isArray(setupOptions.displayPaymentMethods)
            && setupOptions.displayPaymentMethods.length === 0) {
            throw HostedError.createInvalidDisplayPaymentMethodsError();
        }
        let displaymethods = setupOptions.displayPaymentMethods;
        let dpm = Array.from(new Set(setupOptions.displayPaymentMethods));
        if (BasicValidation.isArray(setupOptions.displayPaymentMethods)
            && dpm.length !== displaymethods.length) {
            throw HostedError.createDuplicatePaymentMethodsError();
        }
    }
}
// function to validate ThreeDs
function validateThreeDsV2Details(setupOptions) {
    // ckeck ThreeDs is present then enter into validation
    if (BasicValidation.isProvided(setupOptions.threeDs)) {
        // check for Mandatory merchantUrl and is String
        if (BasicValidation.isProvided(setupOptions.threeDs.merchantUrl) &&
            !BasicValidation.isString(setupOptions.threeDs.merchantUrl)) {
            throw HostedError.createInvalidThreeDsMerchantUrlError();
        }
        // check for Mandatory deviceChannel and is one within the AVAILABLE_DEVICE_CHANNEL
        if (!BasicValidation.isProvided(setupOptions.threeDs.deviceChannel) ||
            !BasicValidation.isString(setupOptions.threeDs.deviceChannel) ||
            !(AVAILABLE_DEVICE_CHANNEL.indexOf(setupOptions.threeDs.deviceChannel) > -1)) {
            throw HostedError.createInvalidDeviceChannelError();
        }
        // check for Mandatory messageCategory and is one within the AVAILABLE_MESSAGE_CATEGORY
        if (BasicValidation.isProvided(setupOptions.threeDs.messageCategory) &&
            (!BasicValidation.isString(setupOptions.threeDs.messageCategory) ||
                !(AVAILABLE_MESSAGE_CATEGORY.indexOf(setupOptions.threeDs.messageCategory) > -1))) {
            throw HostedError.createInvalidMessageCategoryError();
        }
        // check for Mandatory authenticationPurpose and is one within the AVAILABLE_AUTHENTICATION_PURPOSE
        if (BasicValidation.isProvided(setupOptions.threeDs.authenticationPurpose) &&
            (!BasicValidation.isString(setupOptions.threeDs.authenticationPurpose) ||
                !(AVAILABLE_AUTHENTICATION_PURPOSE.indexOf(setupOptions.threeDs.authenticationPurpose) > -1))) {
            throw HostedError.createInvalidAuthenticationPurposeError();
        }
        // ckeck browserDetails is present then enter into validation
        if (BasicValidation.isProvided(setupOptions.threeDs.browserDetails)) {
            // check for Mandatory paramenters in browserDetails and is valid Type
            if (!BasicValidation.isProvided(setupOptions.threeDs.browserDetails.acceptHeader) ||
                !BasicValidation.isProvided(setupOptions.threeDs.browserDetails.colorDepthBits) ||
                !BasicValidation.isProvided(setupOptions.threeDs.browserDetails.customerIp) ||
                !BasicValidation.isProvided(setupOptions.threeDs.browserDetails.javaEnabled) ||
                !BasicValidation.isProvided(setupOptions.threeDs.browserDetails.javascriptEnabled) ||
                !BasicValidation.isProvided(setupOptions.threeDs.browserDetails.language) ||
                !BasicValidation.isProvided(setupOptions.threeDs.browserDetails.screenHeight) ||
                !BasicValidation.isProvided(setupOptions.threeDs.browserDetails.screenWidth) ||
                !BasicValidation.isProvided(setupOptions.threeDs.browserDetails.timezoneOffset) ||
                !BasicValidation.isProvided(setupOptions.threeDs.browserDetails.userAgent) ||
                !BasicValidation.isString(setupOptions.threeDs.browserDetails.acceptHeader) ||
                !BasicValidation.isString(setupOptions.threeDs.browserDetails.colorDepthBits) ||
                !BasicValidation.isString(setupOptions.threeDs.browserDetails.customerIp) ||
                !BasicValidation.isString(setupOptions.threeDs.browserDetails.language) ||
                !BasicValidation.isString(setupOptions.threeDs.browserDetails.userAgent) ||
                !BasicValidation.isBoolean(setupOptions.threeDs.browserDetails.javaEnabled) ||
                !BasicValidation.isBoolean(setupOptions.threeDs.browserDetails.javascriptEnabled) ||
                !BasicValidation.isNumber(setupOptions.threeDs.browserDetails.screenHeight) ||
                !BasicValidation.isNumber(setupOptions.threeDs.browserDetails.screenWidth) ||
                !BasicValidation.isNumber(setupOptions.threeDs.browserDetails.timezoneOffset)) {
                throw HostedError.createInvalidbrowserDetailsError();
            }
        }
        // ckeck travelDetails is present then enter into validation
        if (BasicValidation.isProvided(setupOptions.threeDs.travelDetails)) {
            // check for isAirTravel present in travelDetails
            if (!BasicValidation.isProvided(setupOptions.threeDs.travelDetails.isAirTravel)) {
                // check for isAirtravel true if true check the required fileds
                if (setupOptions.threeDs.travelDetails.isAirTravel === true) {
                    // checking the required fields provided and is of corresponding type
                    if (!BasicValidation.isProvided(setupOptions.threeDs.travelDetails.airlineCarrier) ||
                        !BasicValidation.isProvided(setupOptions.threeDs.travelDetails.departureDate) ||
                        !BasicValidation.isProvided(setupOptions.threeDs.travelDetails.destination) ||
                        !BasicValidation.isProvided(setupOptions.threeDs.travelDetails.origin) ||
                        !BasicValidation.isProvided(setupOptions.threeDs.travelDetails.passengerFirstName) ||
                        !BasicValidation.isProvided(setupOptions.threeDs.travelDetails.passengerLastName) ||
                        !BasicValidation.isString(setupOptions.threeDs.travelDetails.airlineCarrier) ||
                        !BasicValidation.isString(setupOptions.threeDs.travelDetails.departureDate) ||
                        !BasicValidation.isString(setupOptions.threeDs.travelDetails.destination) ||
                        !BasicValidation.isString(setupOptions.threeDs.travelDetails.origin) ||
                        !BasicValidation.isString(setupOptions.threeDs.travelDetails.passengerFirstName) ||
                        !BasicValidation.isString(setupOptions.threeDs.travelDetails.passengerLastName)) {
                        throw HostedError.createInvalidtravelDetailsError();
                    }
                }
            }
        }
    }
}
function validateEnvAndMerchantMetaInformation(setupOptions) {
    Environment.validate(setupOptions.environment);
    if (BasicValidation.isProvided(setupOptions.locale) && SUPPORTED_LOCALES.indexOf(setupOptions.locale) === -1) {
        throw HostedError.createInvalidLocaleError();
    }
}
function validateMetaInformation(setupOptions) {
    if (!BasicValidation.isOptionalBoolean(setupOptions.canEditAmount)) {
        throw HostedError.createInvalidCanEditAmountError();
    }
    if (!BasicValidation.isOptionalString(setupOptions.skin)) {
        throw HostedError.createInvalidSkinError();
    }
    if (!BasicValidation.isOptionalBoolean(setupOptions.liveMode)) {
        throw HostedError.createInvalidLiveModeError();
    }
    if (!BasicValidation.isOptionalString(setupOptions.simulator)) {
        throw HostedError.createInvalidSimulatorError();
    }
}
function validateAmountAndCustomerId(setupOptions) {
    if (BasicValidation.isProvided(setupOptions.amount) &&
        (!BasicValidation.isNumber(setupOptions.amount) || setupOptions.amount <= 0
            || !BasicValidation.isMaxElevenDigits(setupOptions.amount))) {
        throw HostedError.createInvalidAmountError();
    }
    if (!BasicValidation.isOptionalString(setupOptions.singleUseCustomerToken)) {
        throw HostedError.createInvalidCustomerIdError();
    }
    const result = calculateMinimumValue(setupOptions.currency);
    if (BasicValidation.isProvided(setupOptions.amount) && (result.minimumValue > setupOptions.amount)) {
        throw HostedError.createInvalidAmountParameter(result.minimumValueLabel);
    }
    validateCustomerProfile(setupOptions.customer);
}
function validatePaymentMethodDetails(setupOptions) {
    if ((BasicValidation.isProvided(setupOptions.paymentMethodDetails)
        && BasicValidation.isProvided(setupOptions.paymentMethodDetails.paysafecard)) &&
        (!BasicValidation.isProvided(setupOptions.paymentMethodDetails.paysafecard.consumerId)
            || !isStringLengthInRange(setupOptions.paymentMethodDetails.paysafecard.consumerId, 1, 50))) {
        throw HostedError.createInvalidPaysafecardConsumerIdParameterError();
    }
    if ((BasicValidation.isProvided(setupOptions.paymentMethodDetails)
        && BasicValidation.isProvided(setupOptions.paymentMethodDetails.paysafecash))
        && (!BasicValidation.isProvided(setupOptions.paymentMethodDetails.paysafecash.consumerId)
            || !isStringLengthInRange(setupOptions.paymentMethodDetails.paysafecash.consumerId, 1, 50))) {
        throw HostedError.createInvalidPaysafecashConsumerIdParameterError();
    }
    if ((BasicValidation.isProvided(setupOptions.paymentMethodDetails)
        && BasicValidation.isProvided(setupOptions.paymentMethodDetails.skrill))
        && ((!BasicValidation.isProvided(setupOptions.paymentMethodDetails.skrill.consumerId)
            || !isStringLengthInRange(setupOptions.paymentMethodDetails.skrill.consumerId, 1, 50))
            && setupOptions.payout === true)) {
        throw HostedError.createInvalidSkrillConsumerIdParameterError();
    }
    if ((BasicValidation.isProvided(setupOptions.paymentMethodDetails)
        && BasicValidation.isProvided(setupOptions.paymentMethodDetails.paypal))
        && ((!BasicValidation.isProvided(setupOptions.paymentMethodDetails.paypal.consumerId)
            || !isStringLengthInRange(setupOptions.paymentMethodDetails.paypal.consumerId, 1, 50)))) {
        throw HostedError.createInvalidPaypalConsumerIdParameterError();
    }
    validateValidSkrillConfiguration(setupOptions);
    validateValidInstantAchConfiguration(setupOptions);
    validateValidNetellerConfiguration(setupOptions);
    validateValidVIPPreferredConfiguration(setupOptions);
    validateValidSightlineConfiguration(setupOptions);
    validateValidPaypalConfiguration(setupOptions);
}
function validateValidSkrillConfiguration(setupOptions) {
    if ((BasicValidation.isProvided(setupOptions.paymentMethodDetails)
        && BasicValidation.isProvided(setupOptions.paymentMethodDetails.skrill))) {
        if (!BasicValidation.isProvided(setupOptions.paymentMethodDetails.skrill.emailSubject)
            || !isStringLengthInRange(setupOptions.paymentMethodDetails.skrill.emailSubject, 1, 30)) {
            throw HostedError.createInvalidSkrillEmailSubjectError();
        }
        if (!BasicValidation.isProvided(setupOptions.paymentMethodDetails.skrill.emailMessage)
            || !isStringLengthInRange(setupOptions.paymentMethodDetails.skrill.emailMessage, 1, 50)) {
            throw HostedError.createInvalidSkrillEmailMessageError();
        }
    }
}
function validateValidPaypalConfiguration(setupOptions) {
    if ((BasicValidation.isProvided(setupOptions.paymentMethodDetails)
        && BasicValidation.isProvided(setupOptions.paymentMethodDetails.paypal) && setupOptions.payout === true)) {
        if (!BasicValidation.isProvided(setupOptions.paymentMethodDetails.paypal.recipientType)
            || !isStringLengthInRange(setupOptions.paymentMethodDetails.paypal.recipientType, 1, 30)) {
            throw HostedError.createInvalidpaypalRecipientTypeError();
        }
    }
}
function validateValidInstantAchConfiguration(setupOptions) {
    if (setupOptions.payout === true && BasicValidation.isProvided(setupOptions.paymentMethodDetails.instantach)) {
        validateEmailMessage(setupOptions);
        if (!BasicValidation.isProvided(setupOptions.paymentMethodDetails.instantach.emailSubject)
            || !isStringLengthInRange(setupOptions.paymentMethodDetails.instantach.emailSubject, 1, 30)) {
            throw HostedError.createInvalidInstantAchEmailSubjectError();
        }
        if (!BasicValidation.isProvided(setupOptions.paymentMethodDetails.instantach.consumerId)
            || !isStringLengthInRange(setupOptions.paymentMethodDetails.instantach.consumerId, 1, 50)) {
            throw HostedError.createInvalidInstantACHConsumerIdParameterError();
        }
        if (!BasicValidation.isProvided(setupOptions.paymentMethodDetails.instantach.paymentId)
            || !isStringLengthInRange(setupOptions.paymentMethodDetails.instantach.paymentId, 1, 36)) {
            throw HostedError.createInvalidInstantACHPaymentIdParameterError();
        }
    }
}
function validateEmailMessage(setupOptions) {
    if (!BasicValidation.isProvided(setupOptions.paymentMethodDetails.instantach.emailMessage)
        || !isStringLengthInRange(setupOptions.paymentMethodDetails.instantach.emailMessage, 1, 50)) {
        throw HostedError.createInvalidInstantAchEmailMessageError();
    }
}
function validateValidNetellerConfiguration(setupOptions) {
    const re = new RegExp("^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*$");
    if ((BasicValidation.isProvided(setupOptions.paymentMethodDetails)
        && BasicValidation.isProvided(setupOptions.paymentMethodDetails.neteller))
        && (!BasicValidation.isProvided(setupOptions.paymentMethodDetails.neteller.consumerId)
            || !isStringLengthInRange(setupOptions.paymentMethodDetails.neteller.consumerId, 1, 150)
            || !re.test(setupOptions.paymentMethodDetails.neteller.consumerId))
        && setupOptions.payout === true) {
        throw HostedError.createInvalidNetellerConsumerIdParameterError();
    }
    if (BasicValidation.isProvided(setupOptions.paymentMethodDetails)
        && BasicValidation.isProvided(setupOptions.paymentMethodDetails.neteller)
        && BasicValidation.isProvided(setupOptions.paymentMethodDetails.neteller.consumerId)
        && !re.test(setupOptions.paymentMethodDetails.neteller.consumerId)) {
        throw HostedError.createInvalidNetellerConsumerIdParameterError();
    }
}
function validateValidVIPPreferredConfiguration(setupOptions) {
    if ((BasicValidation.isProvided(setupOptions.paymentMethodDetails)
        && BasicValidation.isProvided(setupOptions.paymentMethodDetails.vippreferred))
        && (BasicValidation.isProvided(setupOptions.paymentMethodDetails.vippreferred.consumerId)
            && !isStringLengthInRange(setupOptions.paymentMethodDetails.vippreferred.consumerId, 1, 9))) {
        throw HostedError.createInvalidVippreferredConsumerIdParameterError();
    }
}
function validateValidSightlineConfiguration(setupOptions) {
    if ((BasicValidation.isProvided(setupOptions.paymentMethodDetails)
        && BasicValidation.isProvided(setupOptions.paymentMethodDetails.sightline))
        && (!BasicValidation.isProvided(setupOptions.paymentMethodDetails.sightline.consumerId)
            || !isStringLengthInRange(setupOptions.paymentMethodDetails.sightline.consumerId, 1, 20))) {
        throw HostedError.createInvalidSightlineConsumerIdParameterError();
    }
    if ((BasicValidation.isProvided(setupOptions.paymentMethodDetails)
        && BasicValidation.isProvided(setupOptions.paymentMethodDetails.sightline))
        && (BasicValidation.isProvided(setupOptions.paymentMethodDetails.sightline.ssn))
        && setupOptions.paymentMethodDetails.sightline.ssn.length !== 9) {
        throw HostedError.createInvalidSightlineSSNParameterError();
    }
    if ((BasicValidation.isProvided(setupOptions.paymentMethodDetails)
        && BasicValidation.isProvided(setupOptions.paymentMethodDetails.sightline))
        && (BasicValidation.isProvided(setupOptions.paymentMethodDetails.sightline.last4ssn))
        && setupOptions.paymentMethodDetails.sightline.last4ssn.length !== 4) {
        throw HostedError.createInvalidSightlineLast4SSNParameterError();
    }
}
function validateMandatoryOptions(setupOptions) {
    if (!BasicValidation.isString(setupOptions.currency) || !setupOptions.currency.match("^[A-Z]{3}$")) {
        throw HostedError.createInvalidCurrencyError();
    }
    if (!isStringLengthInRange(setupOptions.merchantRefNum, 1, 255)) {
        throw HostedError.createInvalidMerchantRefNumberError();
    }
    if (!setupOptions.canEditAmount && !BasicValidation.isProvided(setupOptions.amount)) {
        throw HostedError.createInvalidAmountConfiguration();
    }
    if (BasicValidation.isProvided(setupOptions.billingAddress)) {
        if (!BasicValidation.isObject(setupOptions.billingAddress)) {
            throw HostedError.createInvalidBillingAddress();
        }
        validateBillingAddress(setupOptions.billingAddress);
    }
    else {
        throw HostedError.createInvalidBillingAddress();
    }
}
function validateBillingAddress(billingAddress) {
    if (BasicValidation.isProvided(billingAddress.nickName)
        && BasicValidation.isStringInvalid(billingAddress.nickName, 50)) {
        throw HostedError.createInvalidBillingAddressNickNameError();
    }
    if (!BasicValidation.isString(billingAddress.country) || !billingAddress.country.match("^[A-Z]{2}$")) {
        throw HostedError.createInvalidBillingAddressCountryError();
    }
    if (isStringInvalid(billingAddress.zip, 10, 1)) {
        throw HostedError.createInvalidBillingAddressZipError();
    }
    if (isStringInvalid(billingAddress.street, 50)) {
        throw HostedError.createInvalidBillingAddressStreetError();
    }
    if (BasicValidation.isProvided(billingAddress.street2) &&
        !isStringLengthInRange(billingAddress.street2, 0, 50)) {
        throw HostedError.createInvalidBillingAddressStreet2Error();
    }
    if (isStringInvalid(billingAddress.city, 40)) {
        throw HostedError.createInvalidBillingAddressCityError();
    }
    isStatemandatoryCheck(billingAddress);
}
function isStatemandatoryCheck(billingAddress) {
    if (BasicValidation.isString(billingAddress.country) && billingAddress.country.match("^[A-Z]{2}$")) {
        if (billingAddress.country === "US" || billingAddress.country === "CA") {
            if (!BasicValidation.isString(billingAddress.state) || !billingAddress.state.match("^[A-Z]{2}$")) {
                throw HostedError.createInvalidBillingAddressStateError();
            }
        }
    }
}
function isStringInvalid(value, maxLength, minLength = 0) {
    return ((!BasicValidation.isString(value)) || (!value) || (value.length > maxLength) || (value.length < minLength));
}
function isStringLengthInRange(value, minLength, maxLength) {
    return BasicValidation.isString(value) && value.length >= minLength && value.length <= maxLength;
}
function validateMerchantDescriptor(setupOptions) {
    if (BasicValidation.isProvided(setupOptions.merchantDescriptor)) {
        if (!BasicValidation.isProvided(setupOptions.merchantDescriptor.dynamicDescriptor) ||
            !BasicValidation.isString(setupOptions.merchantDescriptor.dynamicDescriptor)) {
            throw HostedError.createInvalidDynamicDescriptorInMerchantDescriptorError();
        }
        if (BasicValidation.isProvided(setupOptions.merchantDescriptor.dynamicDescriptor) &&
            BasicValidation.isString(setupOptions.merchantDescriptor.dynamicDescriptor) &&
            !isStringLengthInRange(setupOptions.merchantDescriptor.dynamicDescriptor, 1, 20)) {
            throw HostedError.createInvalidDynamicDescriptorInMerchantDescriptorError();
        }
        if (!BasicValidation.isProvided(setupOptions.merchantDescriptor.phone) ||
            !BasicValidation.isString(setupOptions.merchantDescriptor.phone)) {
            throw HostedError.createInvalidPhoneInMerchantDescriptorError();
        }
        if (BasicValidation.isProvided(setupOptions.merchantDescriptor.phone) &&
            BasicValidation.isString(setupOptions.merchantDescriptor.phone) &&
            !isStringLengthInRange(setupOptions.merchantDescriptor.phone, 1, 15)) {
            throw HostedError.createInvalidPhoneInMerchantDescriptorError();
        }
    }
}
function validateCustomerProfile(customer) {
    if (!BasicValidation.isProvided(customer)) {
        throw HostedError.createInvalidCustomerOptionsError();
    }
    if (!BasicValidation.isObject(customer)) {
        throw HostedError.createInvalidCustomerOptionsError();
    }
    if (!isStringLengthInRange(customer.firstName, 1, 40)) {
        throw HostedError.createInvalidCustomerFirstNameError();
    }
    if (!isStringLengthInRange(customer.lastName, 1, 40)) {
        throw HostedError.createInvalidCustomerLastNameError();
    }
    validateDateOfBirth(customer);
    if (!BasicValidation.isEmail(customer.email) || !isStringLengthInRange(customer.email, 1, 255)) {
        throw HostedError.createInvalidCustomerEmailError();
    }
}
function validateDateOfBirth(customer) {
    if (!customer.dateOfBirth) {
        return;
    }
    if (BasicValidation.isObject(customer.dateOfBirth) &&
        !BasicValidation.isNumber(customer.dateOfBirth.day) || customer.dateOfBirth.day < 1
        || customer.dateOfBirth.day > 31) {
        throw HostedError.createInvalidCustomerDateOfBirthDayError();
    }
    if (BasicValidation.isObject(customer.dateOfBirth) &&
        !BasicValidation.isNumber(customer.dateOfBirth.month) || customer.dateOfBirth.month < 1
        || customer.dateOfBirth.month > 12) {
        throw HostedError.createInvalidCustomerDateOfBirthMonthError();
    }
    let currentYear = new Date().getFullYear();
    if (BasicValidation.isObject(customer.dateOfBirth) &&
        !BasicValidation.isNumber(customer.dateOfBirth.year) || customer.dateOfBirth.year < 1900
        || customer.dateOfBirth.year > currentYear) {
        throw HostedError.createInvalidCustomerDateOfBirthYearError();
    }
    let acceptedDate = new Date();
    let customerDob = new Date();
    customerDob.setDate(customer.dateOfBirth.day);
    customerDob.setMonth(customer.dateOfBirth.month - 1);
    customerDob.setFullYear(customer.dateOfBirth.year);
    if (acceptedDate <= customerDob) {
        throw HostedError.createInvalidCustomerDateOfBirthLimitError();
    }
}
function validatePayout(setupOptions) {
    if (BasicValidation.isProvided(setupOptions.payout) &&
        !BasicValidation.isBoolean(setupOptions.payout)) {
        throw HostedError.createInvalidPayoutType();
    }
    if (!setupOptions.payout) {
        return;
    }
    validatePayoutConfig(setupOptions);
    if (BasicValidation.isProvided(setupOptions.amount)
        && (setupOptions.amount > setupOptions.payoutConfig.maximumAmount)) {
        throw HostedError.createInvalidPayoutConfigAmountParameters();
    }
}
function validatePayoutConfig(setupOptions) {
    const payoutConfig = setupOptions.payoutConfig;
    let result = calculateMinimumValue(setupOptions.currency);
    if (!BasicValidation.isProvided(payoutConfig)) {
        throw HostedError.createRequiredPayoutConfigParameter();
    }
    if (!BasicValidation.isObject(payoutConfig)) {
        throw HostedError.createInvalidPayoutConfigType();
    }
    if (!BasicValidation.isNumber(payoutConfig.maximumAmount) || payoutConfig.maximumAmount < result.minimumValue) {
        throw HostedError.createInvalidMaximumAmountParameter(result.minimumValueLabel);
    }
}
function calculateMinimumValue(currency) {
    const decimalPlaces = AmountFormatter.getDecimalPlaces(currency);
    const minimumValue = Math.pow(10, decimalPlaces);
    const minimumValueLabel = `
    ${minimumValue / Math.pow(10, decimalPlaces)}${currency}
  `.trim();
    return {
        minimumValue,
        minimumValueLabel
    };
}
//# sourceMappingURL=validation.js.map
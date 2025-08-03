export var LogType;
(function (LogType) {
    LogType[LogType["ERROR"] = 0] = "ERROR";
    LogType[LogType["CONVERSION"] = 1] = "CONVERSION";
})(LogType || (LogType = {}));
export class LogMessageEntity {
    type;
    message;
    data;
    constructor(type, message, data) {
        this.type = type;
        this.message = message;
        this.data = data;
    }
}
export var LogMessage;
(function (LogMessage) {
    // Common log messages
    function createNoPaResFromAcsMessage() {
        return new LogMessageEntity(LogType.CONVERSION, "No paRes returned from the 3DS page.", {});
    }
    LogMessage.createNoPaResFromAcsMessage = createNoPaResFromAcsMessage;
    function createTokenizeFunctionCallMessage() {
        return new LogMessageEntity(LogType.CONVERSION, "Tokenize function call.", {});
    }
    LogMessage.createTokenizeFunctionCallMessage = createTokenizeFunctionCallMessage;
    function createTokenizeWith3dsFunctionCallMessage() {
        return new LogMessageEntity(LogType.CONVERSION, "Tokenize function call with 3DS.", {});
    }
    LogMessage.createTokenizeWith3dsFunctionCallMessage = createTokenizeWith3dsFunctionCallMessage;
    function createReceivedTokenMessage() {
        return new LogMessageEntity(LogType.CONVERSION, "Successful receiving of payment token.", {});
    }
    LogMessage.createReceivedTokenMessage = createReceivedTokenMessage;
    function createSuccessfulRedirectToAcsServerMessage() {
        return new LogMessageEntity(LogType.CONVERSION, "Successful redirect to ACS server page.", {});
    }
    LogMessage.createSuccessfulRedirectToAcsServerMessage = createSuccessfulRedirectToAcsServerMessage;
    function createSuccessfulReceivingOfPaResMessage() {
        return new LogMessageEntity(LogType.CONVERSION, "Successful receiving of paRes from ACS server.", {});
    }
    LogMessage.createSuccessfulReceivingOfPaResMessage = createSuccessfulReceivingOfPaResMessage;
    function createUnhandledErrorMessage(error, errorData) {
        return new LogMessageEntity(LogType.ERROR, `Unhandled error occurred. ${error}`, errorData);
    }
    LogMessage.createUnhandledErrorMessage = createUnhandledErrorMessage;
    function createCardValidationPatternsNotFoundMessage() {
        return new LogMessageEntity(LogType.ERROR, "Card validation patterns not found!", {});
    }
    LogMessage.createCardValidationPatternsNotFoundMessage = createCardValidationPatternsNotFoundMessage;
    function createParsingResponseErrorMessage(data) {
        return new LogMessageEntity(LogType.ERROR, `Error parsing response: ${data}`, {});
    }
    LogMessage.createParsingResponseErrorMessage = createParsingResponseErrorMessage;
    function createSuccessfulReceivingOfPaymentMethodConfiguration(time) {
        return new LogMessageEntity(LogType.CONVERSION, `Payment method configuration was successfully loaded for ${time} ms`, {});
    }
    LogMessage.createSuccessfulReceivingOfPaymentMethodConfiguration = createSuccessfulReceivingOfPaymentMethodConfiguration;
    function createFailedToReceivePaymentMethodConfiguration(time) {
        return new LogMessageEntity(LogType.CONVERSION, `Payment method configuration failed to load for ${time} ms`, {});
    }
    LogMessage.createFailedToReceivePaymentMethodConfiguration = createFailedToReceivePaymentMethodConfiguration;
    function createSuccessfulReceivingOfDeviceFingerprintingConfiguration() {
        return new LogMessageEntity(LogType.CONVERSION, "Device fingerprinting configuration was successfully loaded.", {});
    }
    LogMessage.createSuccessfulReceivingOfDeviceFingerprintingConfiguration = createSuccessfulReceivingOfDeviceFingerprintingConfiguration;
    function createFailedToReceiveDeviceFingerprintingConfiguration() {
        return new LogMessageEntity(LogType.CONVERSION, "Device fingerprinting configuration failed to load.", {});
    }
    LogMessage.createFailedToReceiveDeviceFingerprintingConfiguration = createFailedToReceiveDeviceFingerprintingConfiguration;
    // Hosted fields log messages
    function createSetupFunctionInvokationMessage(hostedFieldsInstanceId, version) {
        return new LogMessageEntity(LogType.CONVERSION, `Invocation of hosted fields setup with id: ${hostedFieldsInstanceId} and version: ${version}`, {});
    }
    LogMessage.createSetupFunctionInvokationMessage = createSetupFunctionInvokationMessage;
    function createUnexpectedFramesSetErrorMessage(expectedFramesSet, loadedFramesSet) {
        return new LogMessageEntity(LogType.ERROR, `Expected to find ${expectedFramesSet} fields but found ${loadedFramesSet}`, {});
    }
    LogMessage.createUnexpectedFramesSetErrorMessage = createUnexpectedFramesSetErrorMessage;
    function createAllFieldsInitializedMessage() {
        return new LogMessageEntity(LogType.CONVERSION, "All fields initialized.", {});
    }
    LogMessage.createAllFieldsInitializedMessage = createAllFieldsInitializedMessage;
    function createHostedFieldsInitializeTimeoutPassedError() {
        return new LogMessageEntity(LogType.CONVERSION, `Hosted fields setup failed! One or more iFrames didn't initialize.`, {});
    }
    LogMessage.createHostedFieldsInitializeTimeoutPassedError = createHostedFieldsInitializeTimeoutPassedError;
    // Checkout log messages
    function createCheckoutFunctionInvocationMessage() {
        return new LogMessageEntity(LogType.CONVERSION, "Invocation of atlas checkout setup.", {});
    }
    LogMessage.createCheckoutFunctionInvocationMessage = createCheckoutFunctionInvocationMessage;
    function createCheckoutIframeInitializedMessage() {
        return new LogMessageEntity(LogType.CONVERSION, "Checkout iframe initialized.", {});
    }
    LogMessage.createCheckoutIframeInitializedMessage = createCheckoutIframeInitializedMessage;
    // Request log messages
    function createRequestInitFunctionInvocationMessage() {
        return new LogMessageEntity(LogType.CONVERSION, "Invocation of atlas request init function.", {});
    }
    LogMessage.createRequestInitFunctionInvocationMessage = createRequestInitFunctionInvocationMessage;
    function createRequestCanMakePaymentFunctionInvocationMessage() {
        return new LogMessageEntity(LogType.CONVERSION, "Invocation of atlas request canMakePayment function.", {});
    }
    LogMessage.createRequestCanMakePaymentFunctionInvocationMessage = createRequestCanMakePaymentFunctionInvocationMessage;
    function createRequestUpdateFunctionInvocationMessage() {
        return new LogMessageEntity(LogType.CONVERSION, "Invocation of atlas request update function.", {});
    }
    LogMessage.createRequestUpdateFunctionInvocationMessage = createRequestUpdateFunctionInvocationMessage;
    function createSuccessfulCreationOfButtonMessage(paymentMethod) {
        return new LogMessageEntity(LogType.CONVERSION, `Successful creation of ${paymentMethod} button.`, {});
    }
    LogMessage.createSuccessfulCreationOfButtonMessage = createSuccessfulCreationOfButtonMessage;
    function createCompletedValidationMessage() {
        return new LogMessageEntity(LogType.CONVERSION, "Completed merchant session validation.", {});
    }
    LogMessage.createCompletedValidationMessage = createCompletedValidationMessage;
    function createFailedToCompleteValidationMessage() {
        return new LogMessageEntity(LogType.CONVERSION, "Failed to complete merchant session validation.", {});
    }
    LogMessage.createFailedToCompleteValidationMessage = createFailedToCompleteValidationMessage;
    function createInvalidNetellerConfiguration(paymentMethodDetails) {
        return sendInvalidApmConfiguration("neteller", paymentMethodDetails);
    }
    LogMessage.createInvalidNetellerConfiguration = createInvalidNetellerConfiguration;
    function createInvalidSkrillConfiguration(paymentMethodDetails) {
        return sendInvalidApmConfiguration("skrill", paymentMethodDetails);
    }
    LogMessage.createInvalidSkrillConfiguration = createInvalidSkrillConfiguration;
    function createInvalidPaypalConfiguration(paymentMethodDetails) {
        return sendInvalidApmConfiguration("Paypal", paymentMethodDetails);
    }
    LogMessage.createInvalidPaypalConfiguration = createInvalidPaypalConfiguration;
    function createInvalidPaysafeCardConfiguration(paymentMethodDetails) {
        return sendInvalidApmConfiguration("paysafecard", paymentMethodDetails);
    }
    LogMessage.createInvalidPaysafeCardConfiguration = createInvalidPaysafeCardConfiguration;
    function createInvalidPaysafeCashConfiguration(paymentMethodDetails) {
        return sendInvalidApmConfiguration("paysafecash", paymentMethodDetails);
    }
    LogMessage.createInvalidPaysafeCashConfiguration = createInvalidPaysafeCashConfiguration;
    function createInvalidSightlineConfiguration(paymentMethodDetails) {
        return sendInvalidApmConfiguration("sightline", paymentMethodDetails);
    }
    LogMessage.createInvalidSightlineConfiguration = createInvalidSightlineConfiguration;
    function createInvalidVippreferredConfiguration(paymentMethodDetails) {
        return sendInvalidApmConfiguration("vippreferred", paymentMethodDetails);
    }
    LogMessage.createInvalidVippreferredConfiguration = createInvalidVippreferredConfiguration;
    function createInvalidInstantAchConfiguration(paymentMethodDetails) {
        return new LogMessageEntity(LogType.ERROR, "No instantach config was passed in SDK Configuration"
            + "parameter setupOptions.paymentMethodDetails.instantach. However the payment method"
            + "has been configured in Smart Routing Payments Methods API.", paymentMethodDetails);
    }
    LogMessage.createInvalidInstantAchConfiguration = createInvalidInstantAchConfiguration;
    function sendInvalidApmConfiguration(paymentType, paymentMethodDetails) {
        return new LogMessageEntity(LogType.ERROR, "No consumerId was passed in SDK Configuration parameter "
            + `setupOptions.paymentMethodDetails.${paymentType}.consumerId, `
            + "however the payment Method has been configured in Smart Routing Payments Methods API.", {
            paymentMethodDetails
        });
    }
})(LogMessage || (LogMessage = {}));
//# sourceMappingURL=log-message.js.map
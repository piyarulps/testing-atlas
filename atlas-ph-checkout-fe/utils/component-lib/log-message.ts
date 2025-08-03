export enum LogType {
  ERROR,
  CONVERSION
}

export class LogMessageEntity {
  constructor(public type: LogType, public message: string, public data: any) {
  }
}

export namespace LogMessage {

  // Common log messages
  export function createNoPaResFromAcsMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, "No paRes returned from the 3DS page.", {});
  }

  export function createTokenizeFunctionCallMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, "Tokenize function call.", {});
  }

  export function createTokenizeWith3dsFunctionCallMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, "Tokenize function call with 3DS.", {});
  }

  export function createReceivedTokenMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, "Successful receiving of payment token.", {});
  }

  export function createSuccessfulRedirectToAcsServerMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, "Successful redirect to ACS server page.", {});
  }

  export function createSuccessfulReceivingOfPaResMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, "Successful receiving of paRes from ACS server.", {});
  }

  export function createUnhandledErrorMessage(error: string, errorData: any): LogMessageEntity {
    return new LogMessageEntity(LogType.ERROR, `Unhandled error occurred. ${error}`, errorData);
  }

  export function createCardValidationPatternsNotFoundMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.ERROR, "Card validation patterns not found!", {});
  }

  export function createParsingResponseErrorMessage(data: string): LogMessageEntity {
    return new LogMessageEntity(LogType.ERROR, `Error parsing response: ${data}`, {});
  }

  export function createSuccessfulReceivingOfPaymentMethodConfiguration(time: number): LogMessageEntity {
    return new LogMessageEntity(
      LogType.CONVERSION,
      `Payment method configuration was successfully loaded for ${time} ms`, {}
    );
  }

  export function createFailedToReceivePaymentMethodConfiguration(time: number): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION,
      `Payment method configuration failed to load for ${time} ms`, {}
    );
  }

  export function createSuccessfulReceivingOfDeviceFingerprintingConfiguration(): LogMessageEntity {
    return new LogMessageEntity(
      LogType.CONVERSION,
      "Device fingerprinting configuration was successfully loaded.", {}
    );
  }

  export function createFailedToReceiveDeviceFingerprintingConfiguration(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, "Device fingerprinting configuration failed to load.", {});
  }

  // Hosted fields log messages
  export function createSetupFunctionInvokationMessage(hostedFieldsInstanceId: string,
                                                       version: string): LogMessageEntity {
    return new LogMessageEntity(
      LogType.CONVERSION, `Invocation of hosted fields setup with id: ${hostedFieldsInstanceId} and version: ${version}`
      , {}
    );
  }

  export function createUnexpectedFramesSetErrorMessage(expectedFramesSet: string,
                                                        loadedFramesSet: string): LogMessageEntity {
    return new LogMessageEntity(
      LogType.ERROR, `Expected to find ${expectedFramesSet} fields but found ${loadedFramesSet}`, {}
    );
  }

  export function createAllFieldsInitializedMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, "All fields initialized.", {});
  }

  export function createHostedFieldsInitializeTimeoutPassedError(): LogMessageEntity {
    return new LogMessageEntity(
      LogType.CONVERSION,
      `Hosted fields setup failed! One or more iFrames didn't initialize.`, {}
    );
  }

  // Checkout log messages
  export function createCheckoutFunctionInvocationMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, "Invocation of atlas checkout setup.", {});
  }

  export function createCheckoutIframeInitializedMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, "Checkout iframe initialized.", {});
  }

  // Request log messages
  export function createRequestInitFunctionInvocationMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, "Invocation of atlas request init function.", {});
  }

  export function createRequestCanMakePaymentFunctionInvocationMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, "Invocation of atlas request canMakePayment function.", {});
  }

  export function createRequestUpdateFunctionInvocationMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, "Invocation of atlas request update function.", {});
  }

  export function createSuccessfulCreationOfButtonMessage(paymentMethod: string): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, `Successful creation of ${paymentMethod} button.`, {});
  }

  export function createCompletedValidationMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, "Completed merchant session validation.", {});
  }

  export function createFailedToCompleteValidationMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, "Failed to complete merchant session validation.", {});
  }

  export function createInvalidNetellerConfiguration(paymentMethodDetails: any): LogMessageEntity {
    return sendInvalidApmConfiguration("neteller", paymentMethodDetails);
  }

  export function createInvalidSkrillConfiguration(paymentMethodDetails: any): LogMessageEntity {
    return sendInvalidApmConfiguration("skrill", paymentMethodDetails);
  }

  export function createInvalidPaypalConfiguration(paymentMethodDetails: any): LogMessageEntity {
    return sendInvalidApmConfiguration("Paypal", paymentMethodDetails);
  }

  export function createInvalidPaysafeCardConfiguration(paymentMethodDetails: any): LogMessageEntity {
    return sendInvalidApmConfiguration("paysafecard", paymentMethodDetails);
  }

  export function createInvalidPaysafeCashConfiguration(paymentMethodDetails: any): LogMessageEntity {
    return sendInvalidApmConfiguration("paysafecash", paymentMethodDetails);
  }

  export function createInvalidSightlineConfiguration(paymentMethodDetails: any): LogMessageEntity {
    return sendInvalidApmConfiguration("sightline", paymentMethodDetails);
  }

  export function createInvalidVippreferredConfiguration(paymentMethodDetails: any): LogMessageEntity {
    return sendInvalidApmConfiguration("vippreferred", paymentMethodDetails);
  }

  export function createInvalidInstantAchConfiguration(paymentMethodDetails: any): LogMessageEntity {
    return new LogMessageEntity(LogType.ERROR, "No instantach config was passed in SDK Configuration"
    + "parameter setupOptions.paymentMethodDetails.instantach. However the payment method"
    + "has been configured in Smart Routing Payments Methods API.", paymentMethodDetails);
  }

  function sendInvalidApmConfiguration(paymentType: string, paymentMethodDetails: any): LogMessageEntity {
    return new LogMessageEntity(LogType.ERROR, "No consumerId was passed in SDK Configuration parameter "
    + `setupOptions.paymentMethodDetails.${paymentType}.consumerId, `
    + "however the payment Method has been configured in Smart Routing Payments Methods API.", {
      paymentMethodDetails
    });
  }

}

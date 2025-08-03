import { UnhandledError } from './exchange-models';
import { LogMessageEntity, LogType } from './log-message-entity';

export class LogMessage {
  // Common log messages
  public static createNoPaResFromAcsMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'No paRes returned from the 3DS page.');
  }

  public static createTokenizeFunctionCallMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'Tokenize function call.');
  }

  public static createTokenizeWith3dsFunctionCallMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'Tokenize function call with 3DS.');
  }

  public static createReceivedTokenMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'Successful receiving of payment token.');
  }

  public static createSuccessfulRedirectToAcsServerMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'Successful redirect to ACS server page.');
  }

  public static createSuccessfulReceivingOfPaResMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'Successful receiving of paRes from ACS server.');
  }

  public static createUnhandledErrorMessage(error: string): LogMessageEntity {
    return new LogMessageEntity(LogType.ERROR, `Unhandled error occurred.${error}`);
  }

  public static createCardValidationPatternsNotFoundMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.ERROR, 'Card validation patterns not found!');
  }

  public static createParsingResponseErrorMessage(data: string): LogMessageEntity {
    return new LogMessageEntity(LogType.ERROR, `Error parsing response: ${data}`);
  }

  public static createSuccessfulReceivingOfDetailsConfiguration(time: number): LogMessageEntity {
    return new LogMessageEntity(
      LogType.CONVERSION,
      `Payment method and saved cards configuration was successfully loaded for ${time} ms`,
    );
  }

  public static createFailToReceiveDetails(time: number): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, `Fail to load saved cards and payment methods for ${time} ms`);
  }

  public static createSuccessfulReceivingOfPaymentMethodConfiguration(time: number): LogMessageEntity {
    return new LogMessageEntity(
      LogType.CONVERSION,
      `Payment method configuration was successfully loaded for ${time} ms`,
    );
  }

  public static createFailedToReceivePaymentMethodConfiguration(time: number): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, `Payment method configuration failed to load for ${time} ms`);
  }

  public static createSuccessfulReceivingOfDeviceFingerprintingConfiguration(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'Device fingerprinting configuration was successfully loaded.');
  }

  public static createFailedToReceiveDeviceFingerprintingConfiguration(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'Device fingerprinting configuration failed to load.');
  }

  public static createAutofillEvent(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'Autofill detected for card details.');
  }

  // Hosted fields log messages
  public static createSetupFunctionInvokationMessage(
    hostedFieldsInstanceId: string,
    version: string,
  ): LogMessageEntity {
    return new LogMessageEntity(
      LogType.CONVERSION,
      `Invocation of hosted fields setup with id: ${hostedFieldsInstanceId} and version: ${version}`,
    );
  }

  public static createUnexpectedFramesSetErrorMessage(
    expectedFramesSet: string,
    loadedFramesSet: string,
  ): LogMessageEntity {
    return new LogMessageEntity(
      LogType.ERROR,
      `Expected to find ${expectedFramesSet} fields but found ${loadedFramesSet}`,
    );
  }

  public static createAllFieldsInitializedMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'All fields initialized.');
  }

  public static createHostedFieldsInitializeTimeoutPassedError(): LogMessageEntity {
    return new LogMessageEntity(
      LogType.CONVERSION,
      "Hosted fields setup failed! One or more iFrames didn't initialize.",
    );
  }

  public static createMultipleTokenizeFunctionInvokationMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'Multiple invocation of tokenize function.');
  }

  // Checkout log messages
  public static createCheckoutFunctionInvocationMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'Invocation of paysafe checkout setup.');
  }

  public static createCheckoutIframeInitializedMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'Checkout iframe initialized.');
  }

  public static createSuccessfulUpdateSavedCardMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'Successful update of saved card.');
  }

  public static createSuccessfulDeleteSavedCardMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'Successful delete of saved card.');
  }

  public static createSuccessfulReceivedTokenForSavedCardMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'Successful receiving of payment token for saved card.');
  }

  public static createFailedToUpdateSavedCardMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'Failed to update saved card.');
  }

  public static createFailedToDeleteSavedCardMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'Failed to delete saved card.');
  }

  public static createFailedToReceiveTokenForSavedCardMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'Failed to receive payment token for saved card.');
  }

  // Request log messages
  public static createRequestInitFunctionInvocationMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'Invocation of paysafe request init function.');
  }

  public static createRequestCanMakePaymentFunctionInvocationMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'Invocation of paysafe request canMakePayment function.');
  }

  public static createRequestUpdateFunctionInvocationMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'Invocation of paysafe request update function.');
  }

  public static createSuccessfulCreationOfButtonMessage(paymentMethod: string): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, `Successful creation of ${paymentMethod} button.`);
  }

  public static createCompletedValidationMessage(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'Completed merchant session validation.');
  }

  public static createFailedToCompleteValidationMessage(additionalDetails: string): LogMessageEntity {
    additionalDetails = additionalDetails ? ` ${additionalDetails}` : '';
    const message = `Failed to complete merchant session validation.${additionalDetails}`;
    return new LogMessageEntity(LogType.CONVERSION, message);
  }

  public static createThreeDSecureSdkLoadingFailed(code?: string, message?: string): LogMessageEntity {
    let errorMessage = 'Unable to load 3DS SDK.';
    if (code && message) {
      errorMessage += ` 3DS SDK thrown an error: (${code}) - ${message}`;
    }
    return new LogMessageEntity(LogType.CONVERSION, errorMessage);
  }

  public static createThreeDSecureSdkChallengeError(code: string, message: string): LogMessageEntity {
    return new LogMessageEntity(
      LogType.CONVERSION,
      `Unsuccessful 3DS challenge. 3DS SDK thrown an error: (${code}) - ${message}`,
    );
  }

  public static createAbortedAuthenticationError(): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, 'User aborted authentication.');
  }

  public static createUnhandledJsError(error: UnhandledError): LogMessageEntity {
    return new LogMessageEntity(LogType.CONVERSION, {
      ...error,
    });
  }
}

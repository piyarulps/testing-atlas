import { CallbackWrapper } from 'internal/src/app/shared/models/callback-wrapper';
import { IFrameElement } from 'sdk/iframe-element';
import { VERSION } from 'sdk/meta-info';
import {
  BasicValidation,
  Environment,
  getCommunication,
  HostedError,
  HostedErrorEntity,
  InputField,
  ThreeDSv2Options,
} from 'hosted-utils';
import {
  Checkout, ModifySavedCardResult, SetupOptions, TokenizationResult,
} from 'sdk/public-api';
import {
  CommunicationEvent, ModifySavedCardMessage, SetupConfigurationMessage, TokenizationMessage,
} from 'common/communication-contract';

const CLOSE_STAGE_BEFORE_PAYMENT = 'BeforePayment';
const CLOSE_STAGE_DURING_PAYMENT = 'DuringPayment';
const CLOSE_STAGE_AFTER_PAYMENT = 'AfterPayment';
let initialHistoryLength: number;

export function handleLifecycle(
  iframe: IFrameElement,
  instanceId: string,
  apiKey: string,
  options: SetupOptions,
  callbackWrapper: CallbackWrapper,
): void {
  const iframeWindow: Window = iframe.getIFrameWindow();
  iframe.sendSetup(prepareConfigurationMessage(apiKey, instanceId, options), (setupError: HostedErrorEntity) => {
    if (setupError) {
      callbackWrapper.resultCallback(null, setupError, null);
    } else {
      if (supportBackButtonHandling()) {
        window.history.pushState({ Paysafe: 'Paysafe' }, 'Paysafe checkout', window.location.href);
        initialHistoryLength = window.history.length - 1;
      }
      iframe.show();
    }
  });

  let stage: string = CLOSE_STAGE_BEFORE_PAYMENT;
  let isIframeAttached = true;
  const checkoutInstance: Checkout = {
    isOpen(): boolean {
      validateArgumentsLength(instanceId, arguments.length, 0);
      return isIframeAttached;
    },
    close(): void {
      if (isIframeAttached) {
        validateArgumentsLength(instanceId, arguments.length, 0);
        stage = CLOSE_STAGE_AFTER_PAYMENT;
        getCommunication().send(CommunicationEvent.FLOW_CONTROL_CLOSE, iframeWindow, undefined);
      }
    },
    showSuccessScreen(additionalDetails?: string, title?: string, paymentDetails?: string): void {
      if (isIframeAttached) {
        validateArgumentsLength(instanceId, arguments.length, 0, 1, 2, 3);
        validateDetails(instanceId, additionalDetails, title, paymentDetails);
        stage = CLOSE_STAGE_AFTER_PAYMENT;
        getCommunication().send(CommunicationEvent.FLOW_CONTROL_SUCCESS, iframeWindow, {
          additionalDetails,
          title,
          paymentDetails,
        });
      }
    },
    showFailureScreen(additionalDetails?: string, title?: string): void {
      if (isIframeAttached) {
        validateArgumentsLength(instanceId, arguments.length, 0, 1, 2);
        validateDetails(instanceId, additionalDetails, title);
        stage = CLOSE_STAGE_BEFORE_PAYMENT;
        getCommunication().send(CommunicationEvent.FLOW_CONTROL_FAILURE, iframeWindow, {
          additionalDetails,
          title,
        });
      }
    },
  };
  window.addEventListener('popstate', () => {
    checkoutInstance.close();
  });

  getCommunication().on(CommunicationEvent.CLOSE, iframeWindow, () => {
    if (isIframeAttached) {
      if (InputField.isMicrosoftBrowser()) {
        iframe.removeIframe();
      } else {
        iframe.hide();
      }
      isIframeAttached = false;
      const state: any = getCurrentState();
      if (state && 'Paysafe' in state) {
        window.history.go(initialHistoryLength - window.history.length);
      }
      if (callbackWrapper.closeCallback) {
        callbackWrapper.closeCallback(stage);
      }
    }
  });

  if (callbackWrapper.closeCallback && callbackWrapper.modifySavedCardCallback) {
    subscribeForModiifySavedCard(iframe, callbackWrapper, checkoutInstance);
  }

  iframe.subscribeForTokenizeResult((tokenizationMessage: TokenizationMessage) => {
    stage = tokenizationMessage.token ? CLOSE_STAGE_DURING_PAYMENT : CLOSE_STAGE_BEFORE_PAYMENT;
    const result: TokenizationResult = {
      token: tokenizationMessage.token,
      paymentMethod: tokenizationMessage.paymentMethod,
      saveInstrument: tokenizationMessage.saveInstrument,
      setInstrumentAsDefault: tokenizationMessage.setInstrumentAsDefault,
    };
    callbackWrapper.resultCallback(checkoutInstance, tokenizationMessage.error, result);
  });
}

function getCurrentState(): any {
  try {
    return supportBackButtonHandling() ? window.history.state : undefined;
  } catch (e) {
    // MSIE can reportedly throw when there is no state (UNCONFIRMED).
    return undefined;
  }
}

function supportBackButtonHandling(): boolean {
  return !!(window.history && window.history.pushState) && navigator.userAgent.match('MSIE 10.0;') === null;
}

function validateArgumentsLength(instanceId: string, length: number, ...expected: number[]): void {
  if (expected.indexOf(length) === -1) {
    throw HostedError.createInvalidNumberOfArgumentsError(instanceId);
  }
}

function validateDetails(
  instanceId: string,
  additionalDetails?: string,
  title?: string,
  paymentDetails?: string,
): void {
  if (!BasicValidation.isOptionalString(additionalDetails)
    || (BasicValidation.isProvided(additionalDetails) && additionalDetails.length > 200)) {
    throw HostedError.createInvalidDetailsError(instanceId);
  }
  if (!BasicValidation.isOptionalString(title) || (BasicValidation.isProvided(title) && title.length > 50)) {
    throw HostedError.createInvalidTitleError(instanceId);
  }
  if (!BasicValidation.isOptionalString(paymentDetails)
    || (BasicValidation.isProvided(paymentDetails) && paymentDetails.length > 100)) {
    throw HostedError.createInvalidPaymentDetailsError(instanceId);
  }
}

function prepareConfigurationMessage(
  apiKey: string,
  instanceId: string,
  options: SetupOptions,
): SetupConfigurationMessage {
  return {
    apiKey,
    version: VERSION,
    instanceId,
    options: {
      amount: options.amount,
      currency: options.currency,
      companyName: options.companyName,
      merchantUrl: window.location.href,
      holderName: options.holderName,
      environmentUrl: Environment.resolveEnvironmentUrl(options.environment),
      imageUrl: options.imageUrl,
      accounts: options.accounts,
      locale: options.locale,
      billingAddress: options.billingAddress,
      shippingAddress: options.shippingAddress,
      buttonColor: options.buttonColor,
      buttonLabel: options.buttonLabel,
      preferredPaymentMethod: options.preferredPaymentMethod ? options.preferredPaymentMethod.toLowerCase() : undefined,
      paymentMethodDetails: options.paymentMethodDetails,
      paymentMethodHeaders: options.paymentMethodHeaders,
      displayPaymentMethods: transformPaymentMethodsToLowerCase(options.displayPaymentMethods),
      singleUseProfileToken: options.singleUseProfileToken,
      showSaveCardCheckboxes: options.showSaveCardCheckboxes,
      hideAmount: options.hideAmount,
      threeDS: getThreeDS(options),
      maskCvv: options.maskCvv,
    },
  };
}

function getThreeDS(options: SetupOptions): ThreeDSv2Options {
  const { threeDS } = options;
  if (threeDS) {
    threeDS.useThreeDSecureVersion2 = threeDS.useThreeDSecureVersion2 || false;
    return threeDS;
  }
  return { useThreeDSecureVersion2: false };
}

function transformPaymentMethodsToLowerCase(paymentMethods: string[]): string[] {
  if (paymentMethods) {
    return paymentMethods.map((paymentMethod: string) =>
      paymentMethod.toLowerCase());
  }
  return undefined;
}

function subscribeForModiifySavedCard(iframe: IFrameElement, callbackWrapper: CallbackWrapper,
  checkoutInstance: Checkout): void {
  iframe.subscribeForModiifySavedCard((modifySavedCardMessage: ModifySavedCardMessage) => {
    const modification: ModifySavedCardResult = {
      paymentToken: modifySavedCardMessage.paymentToken,
      action: modifySavedCardMessage.action,
    };
    callbackWrapper.modifySavedCardCallback(checkoutInstance, modification);
  });
}

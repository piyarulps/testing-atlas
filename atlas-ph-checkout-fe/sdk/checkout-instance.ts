import { CommunicationEvent, SetupConfigurationMessage, TokenizationMessage } from "../common/communication-contract";
import { constructLogDetails } from "../common/utilities";
import {
  BasicValidation,
  Environment,
  getCommunication,
  HostedError,
  HostedErrorEntity,
  Logger,
  LogMessageEntity,
  LogType
  } from "../utils";
import { IFrameElement } from "./iframe-element";
import { VERSION } from "./meta-info";
import {
  Checkout,
  CloseCallback,
  ResultCallback,
  SetupOptions,
  TokenizationResult
  } from "./public-api";

export const PaymentHandleStatus = {
  NOT_CREATED: "PAYMENT_HANDLE_NOT_CREATED",
  INITIATED: "PAYMENT_HANDLE_CREATED",
  REDIRECT: "PAYMENT_HANDLE_REDIRECT",
  PAYABLE: "PAYMENT_HANDLE_PAYABLE"
};

let stage: string;
let expired: boolean = false;
let isIframeAttached: boolean;
let startingHistoryLength: number;

export function handleLifecycle(
  iframe: IFrameElement,
  instanceId: string,
  apiKey: string,
  options: SetupOptions,
  resultCallback: ResultCallback,
  closeCallback?: CloseCallback
): void {

  startingHistoryLength = window.history && window.history.length;
  let iframeWindow = iframe.getIFrameWindow();

  iframe.sendSetup(prepareConfigurationMessage(apiKey, instanceId, options), (setupError: HostedErrorEntity) => {
      if (setupError) {
        resultCallback(null, setupError, null);
      } else {
        if (supportBackButtonHandling()) {
          history.pushState({ Atlas: "Atlas" }, "Atlas checkout", window.location.href);
        }
        iframe.show();
      }
    });

  stage = PaymentHandleStatus.NOT_CREATED;

  isIframeAttached = true;

  const checkoutInstance: Checkout = {
    isOpen() {
      validateArgumentsLength(instanceId, arguments.length, 0);
      return isIframeAttached;
    },
    close() {
      if (isIframeAttached) {
        validateArgumentsLength(instanceId, arguments.length, 0);
        getCommunication().send(CommunicationEvent.FLOW_CONTROL_CLOSE, iframeWindow, undefined);
      }
    },
    showSuccessScreen(details?: string) {
      if (isIframeAttached) {
        validateArgumentsLength(instanceId, arguments.length, 0, 1);
        validateDetails(instanceId, details);
        getCommunication().send(CommunicationEvent.FLOW_CONTROL_SUCCESS, iframeWindow, details);
      }
      Logger.log(
        new LogMessageEntity(LogType.CONVERSION, "merchant invoked success screen", {}),
        constructLogDetails(instanceId,
          Environment.resolveEnvironmentUrl(options.environment),
          apiKey,
          VERSION)
      );
    },
    showFailureScreen(details?: string) {
      if (isIframeAttached) {
        validateArgumentsLength(instanceId, arguments.length, 0, 1);
        validateDetails(instanceId, details);
        getCommunication().send(CommunicationEvent.FLOW_CONTROL_FAILURE, iframeWindow, details);
      }
      Logger.log(
        new LogMessageEntity(LogType.CONVERSION, "merchant invoked failure screen", {}),
        constructLogDetails(instanceId,
          Environment.resolveEnvironmentUrl(options.environment),
          apiKey,
          VERSION)
      );
    }
  };

  registerListeners(checkoutInstance, iframeWindow, iframe, closeCallback);

  iframe.subscribeForTokenizeResult((tokenizationMessage: TokenizationMessage) => {
    stage = PaymentHandleStatus.PAYABLE;
    const result: TokenizationResult = {
      paymentHandleToken: tokenizationMessage.paymentHandleToken,
      paymentMethod: tokenizationMessage.paymentMethod,
      customerOperation: tokenizationMessage.customerOperation,
      amount: tokenizationMessage.amount,
      transactionType: tokenizationMessage.transactionType
    };
    resultCallback(checkoutInstance, tokenizationMessage.error, result);
  });

}

function registerListeners(
  checkoutInstance: any,
  iframeWindow: any,
  iframe: any,
  closeCallback: any
) {
  window.addEventListener("popstate", () => {
    checkoutInstance.close();
  });
  getCommunication().on(CommunicationEvent.CHECKOUT_EXPIRED, iframeWindow, () => {
    expired = true;
  });
  getCommunication().on(CommunicationEvent.PAYMENT_HANDLE_CREATED, iframeWindow, () => {
    stage = PaymentHandleStatus.INITIATED;
  });
  getCommunication().on(CommunicationEvent.PAYMENT_HANDLE_REDIRECT, iframeWindow, () => {
    stage = PaymentHandleStatus.REDIRECT;
  });
  getCommunication().on(CommunicationEvent.CLOSE, iframeWindow, () => {
    if (isIframeAttached) {
      iframe.hide();
      isIframeAttached = false;
      let state = getCurrentState();
      if (state && "Atlas" in state && window.history.length !== startingHistoryLength) {
        window.history.go(-(window.history.length - startingHistoryLength));
      }
      if (closeCallback) {
        closeCallback(stage, expired);
      }
    }
  });
}

function getCurrentState(): any {
  try {
    return supportBackButtonHandling() ? history.state : undefined;
  } catch (e) {
    // MSIE can reportedly throw when there is no state (UNCONFIRMED).
  }
}

function supportBackButtonHandling(): boolean {
  return !!(window.history && history.pushState) && navigator.userAgent.match("MSIE 10.0;") === null;
}

function validateArgumentsLength(instanceId: string, length: number, ...expected: number[]): void {
  if (expected.indexOf(length) === -1) {
    throw HostedError.createInvalidNumberOfArgumentsError(instanceId);
  }
}

function validateDetails(instanceId: string, details?: string): void {
  if (!BasicValidation.isOptionalString(details) || (BasicValidation.isProvided(details) && details.length > 200)) {
    throw HostedError.createInvalidDetailsError(instanceId);
  }
}

function prepareConfigurationMessage(
  apiKey: string,
  instanceId: string,
  options: SetupOptions
): SetupConfigurationMessage {
  let liveMode = options.environment === "LIVE" || !options.environment;
  liveMode = typeof options.environment === "object" ?  false : liveMode;
  return {
    apiKey,
    version: VERSION,
    instanceId,
    options: {
      amount: options.amount,
      currency: options.currency,
      environmentUrl: Environment.resolveEnvironmentUrl(options.environment),
      locale: options.locale,
      skin: options.skin,
      billingAddress: options.billingAddress,
      paymentMethodDetails: options.paymentMethodDetails,
      singleUseCustomerToken: options.singleUseCustomerToken,
      customer: options.customer,
      canEditAmount: options.canEditAmount,
      simulator: options.simulator,
      liveMode,
      merchantRefNum: options.merchantRefNum,
      merchantDescriptor: options.merchantDescriptor,
      payout: options.payout,
      payoutConfig: options.payoutConfig,
      displayPaymentMethods: options.displayPaymentMethods,
      threeDs: options.threeDs,
      shippingDetails: options.shippingDetails
    }
  };
}

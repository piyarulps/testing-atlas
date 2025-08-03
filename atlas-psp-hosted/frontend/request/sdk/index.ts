import { context } from 'sdk/context';
import { log } from 'common/logger';
import { paymentMethodsHandler } from 'sdk/payment-methods-handler';
import { ShowButtonsHandler } from 'sdk/show-buttons-handler';
import { tokenizationHandler } from 'sdk/tokenization-handler';
import {
  BasicValidation, HostedError, HostedErrorEntity, LogMessage, LogMessageEntity, LogType,
} from 'hosted-utils';
import {
  ButtonOption,
  CanMakePaymentFunction,
  CanMakePaymentFunctionCallback,
  InitFn,
  OnTokenizationFunction,
  OnTokenizationFunctionCallback,
  Options,
  ShowButtonsFunction,
  ShowButtonsFunctionCallback,
  UpdateOptionsFunction,
} from 'sdk/public-api';
import {
  isEnvironmentValid,
  validateCallback,
  validateOptions,
  validateUpdateEnvironment,
} from 'sdk/options-validation';

const init: InitFn = (apiKey: string, options: Options): void => {
  wrapHostedError(() => {
    context.verifyNotInitialized();
    if (isEnvironmentValid(options)) {
      context.setEnvironment(options.environment);
    }
    if (!BasicValidation.isApiKey(apiKey)) {
      throw HostedError.createInvalidApiKeyError();
    }
    validateOptions(options);
    log(LogMessage.createRequestInitFunctionInvocationMessage());
    context.init(apiKey, options);
    loadCreditCardsJs(context.environmentUrl);
    paymentMethodsHandler.loadPaymentMethods();
  });
};

const updateOptions: UpdateOptionsFunction = (newOptions: Options): void => {
  wrapHostedError(() => {
    context.verifyInitialized();
    newOptions = { ...context.options, ...newOptions };
    validateOptions(newOptions);
    validateUpdateEnvironment(context.options.environment, newOptions.environment);
    log(LogMessage.createRequestUpdateFunctionInvocationMessage());
    context.updateOptions(newOptions);
  });
};

const canMakePayment: CanMakePaymentFunction = (callback: CanMakePaymentFunctionCallback): void => {
  wrapHostedError(() => {
    context.verifyInitialized();
    validateCallback(callback);
    log(LogMessage.createRequestCanMakePaymentFunctionInvocationMessage());
    const wrappedCallback = wrapCallback(callback);
    paymentMethodsHandler.canMakePayment(wrappedCallback);
  });
};

const showButtons: ShowButtonsFunction = (
  buttonOptions: ButtonOption[] | ShowButtonsFunctionCallback,
  callback: ShowButtonsFunctionCallback,
): void => {
  wrapHostedError(() => {
    context.verifyInitialized();

    if (!BasicValidation.isProvided(callback)) {
      callback = buttonOptions as ShowButtonsFunctionCallback;
      buttonOptions = undefined;
    }

    validateCallback(callback);
    const wrappedCallback = wrapCallback(callback);
    ShowButtonsHandler.showButtons(wrappedCallback, buttonOptions as ButtonOption[]);
  });
};

const onTokenization: OnTokenizationFunction = (callback: OnTokenizationFunctionCallback): void => {
  wrapHostedError(() => {
    context.verifyInitialized();
    validateCallback(callback);
    const wrappedCallback = wrapCallback(callback);
    tokenizationHandler.setOnTokenizationCallback(wrappedCallback);
  });
};

function wrapCallback(
  callback: (result: any, error: HostedErrorEntity) => void,
): (result: any, error: HostedErrorEntity) => void {
  return (result: any, error: HostedErrorEntity): void => {
    error && logError(error);
    error && !(error instanceof HostedErrorEntity) && (error = HostedError.createUnhandledErrorError());
    error && (error.correlationId = context.correlationId);
    try {
      callback.call(undefined, result, error);
    } catch (merchantError) {
      throw error ? merchantError : { merchantError };
    }
  };
}

function wrapHostedError(fn: Function): void {
  try {
    fn();
  } catch (error) {
    logError(error);
    let toThrow = error;
    if (!(error instanceof HostedErrorEntity)) {
      toThrow = HostedError.createUnhandledErrorError();
    }
    toThrow.correlationId = context.correlationId;
    throw toThrow;
  }
}

function loadCreditCardsJs(environmentUrl: string): void {
  const script = document.createElement('script');
  script.type = 'text/javascript';
  script.src = `${environmentUrl}request/common/credit-cards.js`;
  document.getElementsByTagName('head')[0].appendChild(script);
}

function logError(error: any): void {
  if (context.environmentUrl) {
    if (error instanceof HostedErrorEntity) {
      log(new LogMessageEntity(LogType.ERROR, error));
    } else {
      log(new LogMessageEntity(LogType.ERROR, JSON.stringify(error, Object.getOwnPropertyNames(error))));
    }
  }
}

export {
  canMakePayment, init, onTokenization, showButtons, updateOptions,
};

import { appleSession } from 'sdk/apple-session';
import { context } from 'sdk/context';
import { handleMerchantError } from 'sdk/merchant-error-handler';
import { log } from 'common/logger';
import { paymentMethodsHandler } from 'sdk/payment-methods-handler';
import { tokenizationHandler } from 'sdk/tokenization-handler';
import { validateButtonOptionsList } from 'sdk/options-validation';
import {
  APPLEPAY, BLACK_COLOR, ButtonOption, DEFAULT_TYPE, ShowButtonsFunctionCallback,
} from 'sdk/public-api';
import {
  generateGUID, HostedError, HostedErrorEntity, LogMessage,
} from 'hosted-utils';

export class ShowButtonsHandler {
  private static readonly DEFAULT_BUTTON_OPTIONS: ButtonOption[] = [
    {
      selector: 'x-paysafe-apple-pay-button',
      paymentMethod: APPLEPAY,
    },
  ];

  public static showButtons(
    callback: ShowButtonsFunctionCallback,
    buttonOptions: ButtonOption[] = ShowButtonsHandler.DEFAULT_BUTTON_OPTIONS,
  ): void {
    try {
      if (!tokenizationHandler.isTokenizationCallbackSet()) {
        throw HostedError.createTokenizationCallbackNotProvidedError();
      }

      validateButtonOptionsList(buttonOptions);

      buttonOptions = JSON.parse(JSON.stringify(buttonOptions));
    } catch (error) {
      callback(null, error);
      return;
    }
    paymentMethodsHandler.canMakePayment((supportedMethods: string[], hostedError: HostedErrorEntity) => {
      try {
        if (hostedError) {
          throw hostedError;
        }
        buttonOptions = ShowButtonsHandler.matchSupportedMethods(supportedMethods, buttonOptions);
        if (!buttonOptions || buttonOptions.length === 0) {
          throw HostedError.createUnableToShowButtonsError(
            buttonOptions.map((option) =>
              option.paymentMethod),
            supportedMethods,
          );
        }
        ShowButtonsHandler.displayButtons(buttonOptions)
          .then((displayedPaymentMethods: string[]) => {
            callback(displayedPaymentMethods, null);
          })
          .catch((promiseError) => {
            handleMerchantError(promiseError);
            callback(null, promiseError);
          });
      } catch (error) {
        callback(null, error);
      }
    });
  }

  private static matchSupportedMethods(supportedMethods: string[], buttonOptions: ButtonOption[]): ButtonOption[] {
    return buttonOptions.filter((option) =>
      supportedMethods.indexOf(option.paymentMethod) !== -1);
  }

  private static displayButtons(supportedButtonOptions: ButtonOption[]): Promise<string[]> {
    const displayedPaymentMethods: string[] = [];
    const notExistingContainers: string[] = [];
    supportedButtonOptions.forEach((supportedButtonOption) => {
      try {
        const button = ShowButtonsHandler.createButton(supportedButtonOption);
        displayedPaymentMethods.push(supportedButtonOption.paymentMethod);
        if (supportedButtonOption.paymentMethod === APPLEPAY) {
          log(LogMessage.createSuccessfulCreationOfButtonMessage(supportedButtonOption.paymentMethod));
          button.onclick = (): void => {
            context.invocationId = generateGUID();
            appleSession.handleSessionLifecycle(supportedButtonOption.supportedNetworks);
          };
        }
      } catch (hostedError) {
        notExistingContainers.push(supportedButtonOption.selector);
      }
    });
    return ShowButtonsHandler.resolveDisplayedPaymentMethods(displayedPaymentMethods, notExistingContainers);
  }

  private static createButton(buttonOption: ButtonOption): HTMLElement {
    const button = document.getElementById(buttonOption.selector);
    if (button) {
      if (buttonOption.paymentMethod === APPLEPAY) {
        ShowButtonsHandler.applyButtonAppleStyle(button, buttonOption.color, buttonOption.type);
        return button;
      }
    }
    throw HostedError.createNoContainerElementFoundError(buttonOption.selector);
  }

  private static applyButtonAppleStyle(button: HTMLElement, colorStyle: string, type: string): void {
    button.style.setProperty('display', 'inline-block');
    button.style.setProperty('-webkit-appearance', '-apple-pay-button');
    const buttonType = type || DEFAULT_TYPE;
    button.style.setProperty('-apple-pay-button-type', buttonType);
    const buttonColor = colorStyle || BLACK_COLOR;
    button.style.setProperty('-apple-pay-button-style', buttonColor);
  }

  private static resolveDisplayedPaymentMethods(
    displayedPaymentMethods: string[],
    notExistingContainers: string[],
  ): Promise<string[]> {
    if (displayedPaymentMethods.length !== 0 && notExistingContainers.length !== 0) {
      console.warn(HostedError.createNoContainerElementFoundError(notExistingContainers.join(', ')));
      return Promise.resolve(displayedPaymentMethods);
    }
    if (displayedPaymentMethods.length !== 0) {
      return Promise.resolve(displayedPaymentMethods);
    }
    throw HostedError.createNoContainerElementFoundError(notExistingContainers.join(', '));
  }
}

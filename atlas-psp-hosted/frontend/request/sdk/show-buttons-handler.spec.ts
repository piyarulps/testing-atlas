import * as Logger from 'common/logger';
import * as MerchantErrorHandler from 'sdk/merchant-error-handler';
import * as Util from 'hosted-utils';
import * as Validation from 'sdk/options-validation';
import { appleSession } from 'sdk/apple-session';
import { context } from 'sdk/context';
import { matchError } from 'common/test-util';
import { paymentMethodsHandler } from 'sdk/payment-methods-handler';
import { ShowButtonsHandler } from 'sdk/show-buttons-handler';
import { tokenizationHandler } from 'sdk/tokenization-handler';
import {
  APPLEPAY,
  BLACK_COLOR,
  ButtonOption,
  CanMakePaymentFunctionCallback,
  DEFAULT_TYPE,
  WHITE_OUTLINE_COLOR,
} from 'sdk/public-api';

const INVOCATION_ID = '313ba3e3-932b-473f-a2e2-d6dbf052d466';

const DEFAULT_BUTTON = document.createElement('DEFAULT_BUTTON');
const DEFAULT_BUTTON_ID = 'x-paysafe-apple-pay-button';
DEFAULT_BUTTON.id = DEFAULT_BUTTON_ID;
document.body.appendChild(DEFAULT_BUTTON);

const BUTTON_ID = 'payment-button';
const BUTTON = document.createElement('BUTTON');
BUTTON.id = BUTTON_ID;
document.body.appendChild(BUTTON);
const PAY_BUTTON_TYPE = 'pay';
const SUCCESSFUL_BUTTON_CREATION_MESSAGE = 'Successful creation of APPLEPAY button.';

describe('Show buttons handler', () => {
  let buttonOptions: ButtonOption[];

  let canMakePaymentSpy: jasmine.Spy;
  let appleSessionHandleSessionLifecycleSpy: jasmine.Spy;
  let styleSetPropertySpy: jasmine.Spy;
  let isTokenizationCallbackSetSpy: jasmine.Spy;
  let utilGenerateGuidSpy: jasmine.Spy;
  let validationValidateButtonOptionsListSpy: jasmine.Spy;
  let loggerLogSpy: jasmine.Spy;
  let handleMerchantErrorSpy: jasmine.Spy;

  beforeEach(() => {
    canMakePaymentSpy = spyOn(paymentMethodsHandler, 'canMakePayment').and.callFake((callback: any) => {
      callback([APPLEPAY], null);
    });

    isTokenizationCallbackSetSpy = spyOn(tokenizationHandler, 'isTokenizationCallbackSet').and.returnValue(true);
    appleSessionHandleSessionLifecycleSpy = spyOn(appleSession, 'handleSessionLifecycle');
    styleSetPropertySpy = spyOn(BUTTON.style, 'setProperty').and.stub();
    utilGenerateGuidSpy = spyOn(Util, 'generateGUID').and.returnValue(INVOCATION_ID);
    validationValidateButtonOptionsListSpy = spyOn(Validation, 'validateButtonOptionsList').and.callThrough();
    loggerLogSpy = spyOn(Logger, 'log').and.stub();
    handleMerchantErrorSpy = spyOn(MerchantErrorHandler, 'handleMerchantError').and.stub();
    buttonOptions = [
      {
        paymentMethod: APPLEPAY,
        selector: BUTTON_ID,
        color: WHITE_OUTLINE_COLOR,
        type: PAY_BUTTON_TYPE,
      },
    ];
  });

  it('should invoke callback with error when no supported payments found', (done: DoneFn) => {
    canMakePaymentSpy.and.callFake((callback: CanMakePaymentFunctionCallback) => {
      callback(null, Util.HostedError.createNoAvailablePaymentMethodsError());
    });

    ShowButtonsHandler.showButtons((displayedPaymentMethods, error) => {
      expect(displayedPaymentMethods).toBeNull();
      matchError(error, Util.HostedError.createNoAvailablePaymentMethodsError());
      done();
    }, buttonOptions);
  });

  it('should invoke callback with error when button id not found found', (done: DoneFn) => {
    const INVALID_CONTAINER = 'invalid';
    buttonOptions[0].selector = INVALID_CONTAINER;
    ShowButtonsHandler.showButtons((displayedPaymentMethods, error) => {
      expect(displayedPaymentMethods).toBeNull();
      matchError(error, Util.HostedError.createNoContainerElementFoundError(INVALID_CONTAINER));
      done();
    }, buttonOptions);
  });

  it('should invoke callback with error when button options are invalid', (done: DoneFn) => {
    const INVALID_PAYMENT_METHOD = 'invalid';
    const INVALID_BUTTON_OPTIONS: ButtonOption[] = [
      {
        paymentMethod: INVALID_PAYMENT_METHOD,
        selector: '123',
      },
    ];
    ShowButtonsHandler.showButtons((displayedPaymentMethods, actualError) => {
      expect(displayedPaymentMethods).toBeNull();
      matchError(actualError, Util.HostedError.createInvalidPaymentMethodError(INVALID_PAYMENT_METHOD));
      expect(canMakePaymentSpy).not.toHaveBeenCalled();
      done();
    }, INVALID_BUTTON_OPTIONS);
  });

  it('should invoke callback with error if tokenization callback is not set', (done: DoneFn) => {
    isTokenizationCallbackSetSpy.and.returnValue(false);

    ShowButtonsHandler.showButtons((displayedPaymentMethods, actualError) => {
      expect(displayedPaymentMethods).toBeNull();
      matchError(actualError, Util.HostedError.createTokenizationCallbackNotProvidedError());
      expect(canMakePaymentSpy).not.toHaveBeenCalled();
      done();
    }, buttonOptions);
  });

  it('should handle apple pay session lifecycle on button click', (done: DoneFn) => {
    appleSessionHandleSessionLifecycleSpy.and.callFake(() => {
      expect(utilGenerateGuidSpy).toHaveBeenCalled();
      expect(context.invocationId).toEqual(INVOCATION_ID);
      done();
    });
    ShowButtonsHandler.showButtons((displayedPaymentMethods, error) => {
      expect(handleMerchantErrorSpy).not.toHaveBeenCalled();
      expect(displayedPaymentMethods).toEqual([APPLEPAY]);
      expect(error).toBeNull();
      BUTTON.click();
    }, buttonOptions);
  });

  it('should apply button styles', (done: DoneFn) => {
    ShowButtonsHandler.showButtons((displayedPaymentMethods, error) => {
      expect(displayedPaymentMethods).toEqual([APPLEPAY]);
      expect(error).toBeNull();
      expect(styleSetPropertySpy).toHaveBeenCalledTimes(4);
      const styleSetPropertyCalls = new Map(styleSetPropertySpy.calls.allArgs() as any);
      matchButtonStyles(styleSetPropertyCalls, PAY_BUTTON_TYPE, WHITE_OUTLINE_COLOR);
      done();
    }, buttonOptions);
  });

  it('should apply button options if not provided', (done: DoneFn) => {
    const defaultButtonStyleSetPropertySpy = spyOn(DEFAULT_BUTTON.style, 'setProperty').and.stub();
    ShowButtonsHandler.showButtons((displayedPaymentMethods, error) => {
      expect(displayedPaymentMethods).toEqual([APPLEPAY]);
      expect(error).toBeNull();
      expect(defaultButtonStyleSetPropertySpy).toHaveBeenCalledTimes(4);
      const styleSetPropertyCalls = new Map(defaultButtonStyleSetPropertySpy.calls.allArgs() as any);
      matchButtonStyles(styleSetPropertyCalls, PAY_BUTTON_TYPE, BLACK_COLOR);
      done();
    });
  });

  it('should apply default button styles', (done: DoneFn) => {
    delete buttonOptions[0].color;
    delete buttonOptions[0].type;
    ShowButtonsHandler.showButtons((displayedPaymentMethods, error) => {
      expect(displayedPaymentMethods).toEqual([APPLEPAY]);
      expect(error).toBeNull();
      expect(styleSetPropertySpy).toHaveBeenCalledTimes(4);
      const styleSetPropertyCalls = new Map(styleSetPropertySpy.calls.allArgs() as any);
      matchButtonStyles(styleSetPropertyCalls, DEFAULT_TYPE, BLACK_COLOR);
      done();
    }, buttonOptions);
  });

  it('should invoke result callback when from multiple button options at least one button container id is valid',
    (done: DoneFn) => {
      const MUTLIPLE_BUTTON_OPTIONS: ButtonOption[] = [
        {
          paymentMethod: APPLEPAY,
          selector: BUTTON_ID,
        },
        {
          paymentMethod: 'GOOGLEPAY',
          selector: 'google-pay',
        },
      ];
      validationValidateButtonOptionsListSpy.and.stub();
      canMakePaymentSpy.and.callFake((callback: any) => {
        callback([APPLEPAY, 'GOOGLEPAY'], null);
      });

      ShowButtonsHandler.showButtons((displayedPaymentMethods, error) => {
        expect(displayedPaymentMethods).toEqual([APPLEPAY]);
        expect(error).toBeNull();
        done();
      }, MUTLIPLE_BUTTON_OPTIONS);
    });

  it('should invoke error callback when from multiple button options all button container id\'s are invalid',
    (done: DoneFn) => {
      const MUTLIPLE_BUTTON_OPTIONS: ButtonOption[] = [
        {
          paymentMethod: 'SAMSUNGPAY',
          selector: 'samsung-pay',
        },
        {
          paymentMethod: 'GOOGLEPAY',
          selector: 'google-pay',
        },
      ];
      validationValidateButtonOptionsListSpy.and.stub();
      canMakePaymentSpy.and.callFake((callback: any) => {
        callback(['SAMSUNGPAY', 'GOOGLEPAY'], null);
      });

      ShowButtonsHandler.showButtons((displayedPaymentMethods, error) => {
        expect(displayedPaymentMethods).toBeNull();
        matchError(error, Util.HostedError.createNoContainerElementFoundError('samsung-pay, google-pay'));
        done();
      }, MUTLIPLE_BUTTON_OPTIONS);
    });

  it('should log conversion message for successful creation of apple pay button', (done: DoneFn) => {
    loggerLogSpy.and.callFake((message: Util.LogMessageEntity) => {
      expect(message.type).toEqual(Util.LogType.CONVERSION);
      expect(message.message).toEqual(SUCCESSFUL_BUTTON_CREATION_MESSAGE);
      done();
    });

    ShowButtonsHandler.showButtons((displayedPaymentMethods, error) => {
      expect(displayedPaymentMethods).toEqual([APPLEPAY]);
      expect(error).toBeNull();
    }, buttonOptions);
  });

  it('should invoke handleSessionLifecycle with supportedNetworks', (done: DoneFn) => {
    const SUPPORTED_NETWORKS = ['VISA', 'MASTERCARD'];
    buttonOptions[0].supportedNetworks = SUPPORTED_NETWORKS;
    appleSessionHandleSessionLifecycleSpy.and.callFake((supportedNetworks: string) => {
      expect(supportedNetworks).toEqual(SUPPORTED_NETWORKS);
      done();
    });
    ShowButtonsHandler.showButtons((displayedPaymentMethods, error) => {
      expect(displayedPaymentMethods).toEqual([APPLEPAY]);
      expect(error).toBeNull();
      BUTTON.click();
    }, buttonOptions);
  });
});

function matchButtonStyles(styleSetPropertyMap: Map<{}, {}>, type: string, color: string): void {
  expect(styleSetPropertyMap.get('display')).toEqual('inline-block');
  expect(styleSetPropertyMap.get('-webkit-appearance')).toEqual('-apple-pay-button');
  expect(styleSetPropertyMap.get('-apple-pay-button-type')).toEqual(type);
  expect(styleSetPropertyMap.get('-apple-pay-button-style')).toEqual(color);
}

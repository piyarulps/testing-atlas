import * as Logger from 'common/logger';
import * as Validation from 'sdk/options-validation';
import { context } from 'sdk/context';
import { matchError } from 'common/test-util';
import { paymentMethodsHandler } from 'sdk/payment-methods-handler';
import { ShowButtonsHandler } from 'sdk/show-buttons-handler';
import { tokenizationHandler } from 'sdk/tokenization-handler';
import {
  APPLEPAY,
  ButtonOption,
  CanMakePaymentFunctionCallback,
  OnTokenizationFunctionCallback,
  Options,
  ShowButtonsFunctionCallback,
  TokenizationEvent,
  WHITE_OUTLINE_COLOR,
} from 'sdk/public-api';
import {
  BasicValidation, Environment, HostedError, HostedErrorEntity, LogMessageEntity, LogType,
} from 'hosted-utils';
import {
  canMakePayment, init, onTokenization, showButtons, updateOptions,
} from 'sdk/index';

const API_KEY
  = 'T1QtMjA2OkItcDEtMC01ODUyOWM5NS0wLTMwMmMwMjE0MTdhMWY3'
  + 'NmJkOGU0NTQ5MWI0M2VkMWYzYTVmYzJmNGJhNzM5NmEzNTAyMTQxYzJlMjkyMzk4NTM3ZTljNDhmYmUwMThkNGYyZjM4ZDU2ZTQ2OWJl';
const CORRELATION_ID = '2a8966f0-4c38-4b6e-9a2e-1ce41b92cbed';
const URL = 'hosted.test.com/';
const INIT_FUNCTION_INVOCATION_MESSAGE = 'Invocation of paysafe request init function.';
const CAN_MAKE_PAYMENT_FUNCTION_INVOCATION_MESSAGE = 'Invocation of paysafe request canMakePayment function.';
const UPDATE_FUNCTION_INVOCATION_MESSAGE = 'Invocation of paysafe request update function.';
const EXPECTED_JSON_PARSE_ERROR_MESSAGES = [
  'Unexpected token T in JSON at position 0',
  'JSON.parse: unexpected character at line 1 column 1 of the JSON data',
  'JSON.parse Error: Invalid character at position:1',
  'JSON Parse error: Unexpected identifier "Test"',
];

describe('[UNIT] Paysafe Request.', () => {
  let options: Options;
  let expectedOptions: Options;

  let paymentMethodsHandlerLoadPaymentMethodsSpy: jasmine.Spy;
  let verifyInitializedSpy: jasmine.Spy;
  let verifyNotInitializedSpy: jasmine.Spy;
  let setEnvironmentSpy: jasmine.Spy;
  let validateCallbackSpy: jasmine.Spy;
  let loggerLogSpy: jasmine.Spy;
  let isEnvironmentValidSpy: jasmine.Spy;

  beforeEach(() => {
    spyOn(Environment, 'resolveEnvironmentUrl').and.returnValue(URL);
    paymentMethodsHandlerLoadPaymentMethodsSpy = spyOn(paymentMethodsHandler, 'loadPaymentMethods').and.stub();
    verifyInitializedSpy = spyOn(context, 'verifyInitialized').and.stub();
    verifyNotInitializedSpy = spyOn(context, 'verifyNotInitialized').and.stub();
    setEnvironmentSpy = spyOn(context, 'setEnvironment').and.stub();
    validateCallbackSpy = spyOn(Validation, 'validateCallback').and.stub();
    loggerLogSpy = spyOn(Logger, 'log').and.stub();
    isEnvironmentValidSpy = spyOn(Validation, 'isEnvironmentValid').and.returnValue(true);

    options = {
      amount: 1232,
      currency: 'USD',
      country: 'US',
      label: 'Label',
    };

    context.correlationId = CORRELATION_ID;
    context.options = JSON.parse(JSON.stringify(options));
    expectedOptions = JSON.parse(JSON.stringify(options));
  });

  it('init function should pass for valid api key and options', () => {
    const validateOptionsSpy = spyOn(Validation, 'validateOptions');
    const isApiKeySpy = spyOn(BasicValidation, 'isApiKey').and.returnValue(true);
    const contextInitSpy = spyOn(context, 'init');
    const returned = init(API_KEY, options);

    expect(returned).toBeUndefined('init should not return result');
    expect(verifyNotInitializedSpy).toHaveBeenCalled();
    expect(setEnvironmentSpy).toHaveBeenCalled();
    expect(isApiKeySpy).toHaveBeenCalledWith(API_KEY);
    expect(isEnvironmentValidSpy).toHaveBeenCalledWith(expectedOptions);
    expect(validateOptionsSpy).toHaveBeenCalledWith(expectedOptions);
    expect(contextInitSpy).toHaveBeenCalledWith(API_KEY, expectedOptions);
    expect(paymentMethodsHandlerLoadPaymentMethodsSpy).toHaveBeenCalled();
  });

  it('init fuction should load credit-cards.js', () => {
    context.environmentUrl = 'https://example.com/';
    const scriptElement = document.createElement('script');
    const headElement = document.getElementsByTagName('head');
    const headAppendChildSpy = spyOn(headElement[0], 'appendChild').and.stub();
    spyOn(context, 'init').and.stub();
    spyOn(document, 'createElement').and.returnValue(scriptElement);
    spyOn(document, 'getElementsByTagName').and.returnValue(headElement);

    init(API_KEY, options);

    expect(scriptElement.type).toEqual('text/javascript');
    expect(scriptElement.src).toEqual('https://example.com/request/common/credit-cards.js');
    expect(headAppendChildSpy).toHaveBeenCalledWith(scriptElement);
  });

  it('init function should throw unhandled hosted error when unexpected error occurs', () => {
    matchLogMessage();
    verifyNotInitializedSpy.and.callFake(() => {
      throw new Error("Uncaught TypeError: Cannot read property 'message' of undefined");
    });
    try {
      init(API_KEY, options);
      fail('Should have thrown error.');
    } catch (error) {
      const expectedError = HostedError.createUnhandledErrorError();
      expectedError.correlationId = CORRELATION_ID;
      matchError(error, expectedError);
      expect(loggerLogSpy).toHaveBeenCalled();
    }
  });

  it('init fuction should log conversion message for invocation', (done: DoneFn) => {
    loggerLogSpy.and.callFake((message: LogMessageEntity) => {
      expect(message.type).toEqual(LogType.CONVERSION);
      expect(message.message).toEqual(INIT_FUNCTION_INVOCATION_MESSAGE);
      done();
    });

    init(API_KEY, options);
  });

  describe('CanMakePayment function.', () => {
    let paymentMethodsHandlerCanMakePaymentSpy: jasmine.Spy;

    beforeEach(() => {
      paymentMethodsHandlerCanMakePaymentSpy = spyOn(paymentMethodsHandler, 'canMakePayment').and.stub();
    });

    it('should verify context is initialized and the callback is validated', (done: DoneFn) => {
      paymentMethodsHandlerCanMakePaymentSpy.and.callFake((wrappedCallback: CanMakePaymentFunctionCallback) => {
        wrappedCallback(['apple'], null);
      });

      canMakePayment((availablePaymentMethods: string[], error: HostedErrorEntity) => {
        expect(verifyInitializedSpy).toHaveBeenCalled();
        expect(validateCallbackSpy).toHaveBeenCalledWith(jasmine.any(Function));
        expect(availablePaymentMethods).toEqual(['apple']);
        expect(error).toBeNull();
        done();
      });
    });

    it('should wrap callback and set correlation id to the error in the wrapped callback', (done: DoneFn) => {
      const expectedError = HostedError.createNoAvailablePaymentMethodsError();
      matchLogMessage(expectedError);
      paymentMethodsHandlerCanMakePaymentSpy.and.callFake((wrappedCallback: CanMakePaymentFunctionCallback) => {
        wrappedCallback(null, HostedError.createNoAvailablePaymentMethodsError());
      });
      const callback = (availablePaymentMethods: string[], error: HostedErrorEntity): void => {
        expectedError.correlationId = CORRELATION_ID;
        expect(paymentMethodsHandlerCanMakePaymentSpy).toHaveBeenCalled();
        expect(availablePaymentMethods).toBeNull();
        matchError(error, expectedError);
        expect(loggerLogSpy).toHaveBeenCalled();
        done();
      };

      canMakePayment(callback);
    });

    it('should throw unhandled hosted error when unexpected error occurs', () => {
      matchLogMessage();
      verifyInitializedSpy.and.callFake(() => {
        throw new Error("Uncaught TypeError: Cannot read property 'message' of undefined");
      });
      try {
        canMakePayment((): void => {
          fail("Shouldn't have been called");
        });
        fail('Should have thrown error.');
      } catch (error) {
        const expectedError = HostedError.createUnhandledErrorError();
        expectedError.correlationId = CORRELATION_ID;
        matchError(error, expectedError);
        expect(loggerLogSpy).toHaveBeenCalled();
      }
    });

    it('should log conversion message for invocation', (done: DoneFn) => {
      loggerLogSpy.and.callFake((message: LogMessageEntity) => {
        expect(message.type).toEqual(LogType.CONVERSION);
        expect(message.message).toEqual(CAN_MAKE_PAYMENT_FUNCTION_INVOCATION_MESSAGE);
        done();
      });

      canMakePayment(() => { /* empty function */ });
    });

    it('should wrap error thrown from the merchant callback when invoked with availablePaymentMethods', (done: DoneFn) => {
      paymentMethodsHandlerCanMakePaymentSpy.and.callFake((wrappedCallback: CanMakePaymentFunctionCallback) => {
        try {
          wrappedCallback(['apple'], null);
        } catch (error) {
          expect(EXPECTED_JSON_PARSE_ERROR_MESSAGES).toContain(error.merchantError.message);
          done();
        }
      });

      canMakePayment((availablePaymentMethods: string[], error: HostedErrorEntity) => {
        expect(error).toBeNull('Error should be null');
        JSON.parse('Test');
      });
    });

    it('should not wrap error thrown from the merchant callback when invoked with error', (done: DoneFn) => {
      paymentMethodsHandlerCanMakePaymentSpy.and.callFake((wrappedCallback: CanMakePaymentFunctionCallback) => {
        try {
          wrappedCallback(null, HostedError.createNoAvailablePaymentMethodsError());
        } catch (error) {
          expect(EXPECTED_JSON_PARSE_ERROR_MESSAGES).toContain(error.message);
          done();
        }
      });

      canMakePayment((availablePaymentMethods: string[]) => {
        expect(availablePaymentMethods).toBeNull('availablePaymentMethods should be null');
        JSON.parse('Test');
      });
    });
  });

  describe('ShowButtons function.', () => {
    const BUTTONS_OPTIONS = [
      {
        paymentMethod: APPLEPAY,
        selector: 'payment-method',
        color: WHITE_OUTLINE_COLOR,
      },
    ];

    let showButtonsHandlerShowButtonsSpy: jasmine.Spy;

    beforeEach(() => {
      showButtonsHandlerShowButtonsSpy = spyOn(ShowButtonsHandler, 'showButtons').and.stub();
    });

    it('should verify context is initialized and the validateCallback is invoked', (done: DoneFn) => {
      validateCallbackSpy.and.callFake((callbackToValidate: () => void) => {
        callbackToValidate();
      });

      const callback = (): void => {
        expect(verifyInitializedSpy).toHaveBeenCalled();
        expect(validateCallbackSpy).toHaveBeenCalled();
        done();
      };

      showButtons(BUTTONS_OPTIONS, callback);
    });

    it('should invoke showButtonsHandler with correct arguments', (done: DoneFn) => {
      showButtonsHandlerShowButtonsSpy.and.callFake(
        (showButtonsCallback: ShowButtonsFunctionCallback, buttonOptions: ButtonOption[]) => {
          expect(buttonOptions).toEqual(BUTTONS_OPTIONS);
          showButtonsCallback([APPLEPAY], null);
        },
      );
      const callback = (displayedPaymentMethods: string[], error: HostedErrorEntity): void => {
        expect(showButtonsHandlerShowButtonsSpy).toHaveBeenCalled();
        expect(displayedPaymentMethods).toEqual([APPLEPAY]);
        expect(error).toBeNull();
        done();
      };

      showButtons(BUTTONS_OPTIONS, callback);
    });

    it('should correctly wrap the passed callback and set the correlation id to the error', (done: DoneFn) => {
      const expectedError = HostedError.createTokenizationCallbackNotProvidedError();
      matchLogMessage(expectedError);
      showButtonsHandlerShowButtonsSpy.and.callFake((showButtonsCallback: ShowButtonsFunctionCallback) => {
        showButtonsCallback(null, HostedError.createTokenizationCallbackNotProvidedError());
      });
      const callback = (displayedPaymentMethods: string[], error: HostedErrorEntity): void => {
        expectedError.correlationId = CORRELATION_ID;
        matchError(error, expectedError);
        expect(loggerLogSpy).toHaveBeenCalled();
        done();
      };

      showButtons(BUTTONS_OPTIONS, callback);
    });

    it('should invoke showButtonsHandler with missing button options', (done: DoneFn) => {
      showButtonsHandlerShowButtonsSpy.and.callFake(
        (showButtonsCallback: ShowButtonsFunctionCallback, buttonOptions: ButtonOption[]) => {
          expect(buttonOptions).toEqual(undefined);
          showButtonsCallback([APPLEPAY], null);
        },
      );
      const callback = (displayedPaymentMethods: string[], error: HostedErrorEntity): void => {
        expect(showButtonsHandlerShowButtonsSpy).toHaveBeenCalled();
        expect(displayedPaymentMethods).toEqual([APPLEPAY]);
        expect(error).toBeNull();
        done();
      };

      showButtons(callback);
    });

    it('should throw unhandled hosted error when unexpected error occurs', () => {
      matchLogMessage();
      verifyInitializedSpy.and.callFake(() => {
        throw new Error("Uncaught TypeError: Cannot read property 'message' of undefined");
      });
      try {
        showButtons(BUTTONS_OPTIONS, (): void => {
          fail("Shouldn't have been invoked");
        });
        fail('Should have thrown error.');
      } catch (error) {
        const expectedError = HostedError.createUnhandledErrorError();
        expectedError.correlationId = CORRELATION_ID;
        matchError(error, expectedError);
        expect(loggerLogSpy).toHaveBeenCalled();
      }
    });

    it('should wrap error thrown from the merchant callback when invoked with displayedPaymentMethods', (done: DoneFn) => {
      showButtonsHandlerShowButtonsSpy.and.callFake((showButtonsCallback: ShowButtonsFunctionCallback) => {
        try {
          showButtonsCallback([APPLEPAY], null);
        } catch (error) {
          expect(EXPECTED_JSON_PARSE_ERROR_MESSAGES).toContain(error.merchantError.message);
          done();
        }
      });

      showButtons(BUTTONS_OPTIONS, (displayedPaymentMethods: string[], error: HostedErrorEntity) => {
        expect(error).toBeNull('Error should be null');
        JSON.parse('Test');
      });
    });

    it('should not wrap error thrown from the merchant callback when invoked with error', (done: DoneFn) => {
      showButtonsHandlerShowButtonsSpy.and.callFake((showButtonsCallback: ShowButtonsFunctionCallback) => {
        try {
          showButtonsCallback(null, HostedError.createTokenizationCallbackNotProvidedError());
        } catch (error) {
          expect(EXPECTED_JSON_PARSE_ERROR_MESSAGES).toContain(error.message);
          done();
        }
      });

      showButtons(BUTTONS_OPTIONS, (displayedPaymentMethods: string[]) => {
        expect(displayedPaymentMethods).toBeNull('displayedPaymentMethods should be null');
        JSON.parse('Test');
      });
    });
  });

  describe('OnTokenization function.', () => {
    let setOnTokenizationCallbackSpy: jasmine.Spy;

    beforeEach(() => {
      setOnTokenizationCallbackSpy = spyOn(tokenizationHandler, 'setOnTokenizationCallback').and.stub();
    });

    it('should verify context is initialized and the callback is validated', (done: DoneFn) => {
      validateCallbackSpy.and.callFake((callbackToValidate: () => void) => {
        callbackToValidate();
      });

      const callback = (): void => {
        expect(verifyInitializedSpy).toHaveBeenCalled();
        expect(validateCallbackSpy).toHaveBeenCalled();
        done();
      };

      onTokenization(callback);
    });

    it('should pass wrapped callback to setOnTokenizationCallback', (done: DoneFn) => {
      const expectedError = HostedError.createAppleMerchantValidationError();
      matchLogMessage(expectedError);
      setOnTokenizationCallbackSpy.and.callFake((wrappedCallback: OnTokenizationFunctionCallback) => {
        wrappedCallback(null, HostedError.createAppleMerchantValidationError());
      });
      const callback = (event: TokenizationEvent, error: HostedErrorEntity): void => {
        expectedError.correlationId = CORRELATION_ID;
        expect(setOnTokenizationCallbackSpy).toHaveBeenCalled();
        expect(event).toBeNull();
        matchError(error, expectedError);
        expect(loggerLogSpy).toHaveBeenCalled();
        done();
      };

      onTokenization(callback);
    });

    it('should throw unhandled hosted error when unexpected error occurs', () => {
      matchLogMessage();
      verifyInitializedSpy.and.callFake(() => {
        throw new Error("Uncaught TypeError: Cannot read property 'message' of undefined");
      });
      try {
        onTokenization((): void => {
          fail("Shouldn't have been invoked");
        });
        fail('Should have thrown error.');
      } catch (error) {
        const expectedError = HostedError.createUnhandledErrorError();
        expectedError.correlationId = CORRELATION_ID;
        matchError(error, expectedError);
        expect(loggerLogSpy).toHaveBeenCalled();
      }
    });

    it('should wrap error thrown from the merchant callback when invoked with tokenizationEvent', (done: DoneFn) => {
      setOnTokenizationCallbackSpy.and.callFake((wrappedCallback: any) => {
        try {
          wrappedCallback({ result: { token: '1234567890' } }, null);
        } catch (error) {
          expect(EXPECTED_JSON_PARSE_ERROR_MESSAGES).toContain(error.merchantError.message);
          done();
        }
      });

      onTokenization((event: TokenizationEvent, error: HostedErrorEntity) => {
        expect(error).toBeNull('Error should be null');
        JSON.parse('Test');
      });
    });

    it('should not wrap error thrown from the merchant callback when invoked with error', (done: DoneFn) => {
      setOnTokenizationCallbackSpy.and.callFake((wrappedCallback: any) => {
        try {
          wrappedCallback(null, HostedError.createAppleMerchantValidationError());
        } catch (error) {
          expect(EXPECTED_JSON_PARSE_ERROR_MESSAGES).toContain(error.message);
          done();
        }
      });

      onTokenization((event: TokenizationEvent) => {
        expect(event).toBeNull('tokenizationEvent should be null');
        JSON.parse('Test');
      });
    });
  });

  describe('updateOptions functions.', () => {
    let validateOptionsSpy: jasmine.Spy;
    let validateUpdateEnvironmentSpy: jasmine.Spy;
    let assignSpy: jasmine.Spy;

    beforeEach(() => {
      validateOptionsSpy = spyOn(Validation, 'validateOptions');
      validateUpdateEnvironmentSpy = spyOn(Validation, 'validateUpdateEnvironment');
      assignSpy = spyOn(Object, 'assign').and.callThrough();
    });

    it('should invoke assign and validate functions with correct params', () => {
      assignSpy.and.callFake((target: any, source1: any, source2: any): any => {
        expect(target).toEqual({});
        expect(source1).toEqual(expectedOptions);
        expect(source2).toEqual(expectedOptions);
        return expectedOptions;
      });

      updateOptions(options);

      expect(verifyInitializedSpy).toHaveBeenCalled();
      expect(assignSpy).toHaveBeenCalled();
      expect(validateOptionsSpy).toHaveBeenCalledWith(expectedOptions);
      expect(validateUpdateEnvironmentSpy).toHaveBeenCalledWith(undefined, undefined);
    });

    it('should throw unhandled hosted error when unexpected error occurs', () => {
      matchLogMessage();
      verifyInitializedSpy.and.callFake(() => {
        throw new Error("Uncaught TypeError: Cannot read property 'message' of undefined");
      });
      try {
        updateOptions(options);
        fail('Should have thrown error.');
      } catch (error) {
        const expectedError = HostedError.createUnhandledErrorError();
        expectedError.correlationId = CORRELATION_ID;
        matchError(error, expectedError);
        expect(loggerLogSpy).toHaveBeenCalled();
      }
    });

    it('should log conversion message for invocation', (done: DoneFn) => {
      loggerLogSpy.and.callFake((message: LogMessageEntity) => {
        expect(message.type).toEqual(LogType.CONVERSION);
        expect(message.message).toEqual(UPDATE_FUNCTION_INVOCATION_MESSAGE);
        done();
      });

      updateOptions(options);
    });
  });

  function matchLogMessage(expectedMessage?: any): void {
    loggerLogSpy.and.callFake((message: LogMessageEntity) => {
      if (message.type === LogType.ERROR) {
        expect(message.message).toEqual(expectedMessage || jasmine.any(String));
      }
    });
  }
});

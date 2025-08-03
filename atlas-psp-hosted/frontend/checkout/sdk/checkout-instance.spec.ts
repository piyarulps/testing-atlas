import { CallbackWrapper } from 'internal/src/app/shared/models/callback-wrapper';
import { handleLifecycle } from 'sdk/checkout-instance';
import { SetupConfigurationMessage } from 'common/communication-contract';
import {
  Checkout, CloseCallback, ResultCallback, SetupOptions, TokenizationResult,
} from 'sdk/public-api';
import {
  getCommunication, HostedError, HostedErrorEntity, InputField, MessageCallback,
} from 'hosted-utils';

const API_KEY = 'OT-Test-API-Key';
const INSTANCE_ID = 'OT-Test-Instance-Id';

const EVENT_CLOSE = 'Close';
const EVENT_POPSTATE = 'popstate';

const MERCHANT_URL = `http://${window.location.hostname}:${window.location.port}/context.html`;

describe('[UNIT TEST] Checkout instance.', () => {
  let communicationOnSpy: jasmine.Spy;
  let communicationSendSpy: jasmine.Spy;
  let addEventListenerSpy: jasmine.Spy;
  let inputFieldIsMicrosoftBrowserSpy: jasmine.Spy;
  let iframeElementMock: any;
  const iframeContentWindow: any = {};
  const noop: any = (): void => { /** Empty function */ };

  let options: SetupOptions;

  beforeEach(() => {
    communicationOnSpy = spyOn(getCommunication(), 'on').and.stub();
    communicationSendSpy = spyOn(getCommunication(), 'send').and.stub();
    addEventListenerSpy = spyOn(window, 'addEventListener').and.stub();
    inputFieldIsMicrosoftBrowserSpy = spyOn(InputField, 'isMicrosoftBrowser').and.returnValue(false);
    iframeElementMock = jasmine.createSpyObj('iframeElement', [
      'getIFrameWindow',
      'sendSetup',
      'onReady',
      'subscribeForTokenizeResult',
      'hide',
      'show',
      'removeIframe',
    ]);
    iframeElementMock.getIFrameWindow.and.returnValue(iframeContentWindow);

    iframeElementMock.sendSetup.and.callFake((setupMsg: SetupConfigurationMessage, callback: any) => {
      callback(null);
    });

    options = {
      amount: 1000,
      currency: 'EUR',
      companyName: 'Eleon',
    };
  });

  it("should subscribe for 'close' and 'tokenizeResult' messages from the checkout iframe", () => {
    handleLifecycle(iframeElementMock, INSTANCE_ID, API_KEY, options, noop);

    expect(communicationOnSpy).toHaveBeenCalledWith(EVENT_CLOSE, iframeContentWindow, jasmine.any(Function));
    expect(iframeElementMock.subscribeForTokenizeResult).toHaveBeenCalledWith(jasmine.any(Function));
  });

  it("should send 'configuration' message and show the iframe on ready", (done: DoneFn) => {
    const EXPECTED_CONFIGURATION_MESSAGE: SetupConfigurationMessage = {
      apiKey: API_KEY,
      version: '$VERSION$',
      instanceId: INSTANCE_ID,
      options: {
        amount: options.amount,
        currency: options.currency,
        companyName: options.companyName,
        merchantUrl: MERCHANT_URL,
        environmentUrl: 'https://hosted.paysafe.com/',
        accounts: undefined,
        holderName: undefined,
        imageUrl: undefined,
        locale: undefined,
        billingAddress: undefined,
        shippingAddress: undefined,
        buttonColor: undefined,
        buttonLabel: undefined,
        preferredPaymentMethod: undefined,
        paymentMethodDetails: undefined,
        paymentMethodHeaders: undefined,
        displayPaymentMethods: undefined,
        singleUseProfileToken: undefined,
        showSaveCardCheckboxes: undefined,
        hideAmount: undefined,
        threeDS: { useThreeDSecureVersion2: false },
        maskCvv: undefined,
      },
    };

    iframeElementMock.sendSetup.and.callFake(
      (setupMsg: SetupConfigurationMessage, readyCallback: (setupError: HostedErrorEntity) => void) => {
        expect(setupMsg).toEqual(EXPECTED_CONFIGURATION_MESSAGE);
        readyCallback(null);
        expect(iframeElementMock.show.calls.count()).toEqual(1);
        done();
      },
    );

    handleLifecycle(iframeElementMock, INSTANCE_ID, API_KEY, options, noop);
  });

  it("should send 'configuration' where preferredPaymentMethod is in lowercase", (done: DoneFn) => {
    const CONFIGURATION_OPTIONS: SetupOptions = {
      amount: 1000,
      currency: 'EUR',
      companyName: 'Eleon',
      preferredPaymentMethod: 'DiReCTDeBit',
    };

    const EXPECTED_CONFIGURATION_MESSAGE: SetupConfigurationMessage = {
      apiKey: API_KEY,
      version: '$VERSION$',
      instanceId: INSTANCE_ID,
      options: {
        amount: options.amount,
        currency: options.currency,
        companyName: options.companyName,
        merchantUrl: MERCHANT_URL,
        environmentUrl: 'https://hosted.paysafe.com/',
        accounts: undefined,
        holderName: undefined,
        imageUrl: undefined,
        locale: undefined,
        billingAddress: undefined,
        shippingAddress: undefined,
        buttonColor: undefined,
        buttonLabel: undefined,
        preferredPaymentMethod: 'directdebit',
        paymentMethodDetails: undefined,
        paymentMethodHeaders: undefined,
        displayPaymentMethods: undefined,
        singleUseProfileToken: undefined,
        showSaveCardCheckboxes: undefined,
        hideAmount: undefined,
        threeDS: { useThreeDSecureVersion2: false },
        maskCvv: undefined,
      },
    };

    iframeElementMock.sendSetup.and.callFake((setupMsg: SetupConfigurationMessage) => {
      expect(setupMsg).toEqual(EXPECTED_CONFIGURATION_MESSAGE);
      done();
    });

    handleLifecycle(iframeElementMock, INSTANCE_ID, API_KEY, CONFIGURATION_OPTIONS, noop);
  });

  it("when preferredPaymentMethod is missing from 'configuration' then lowercase transformation shall be ignored", (done: DoneFn) => {
    const CONFIGURATION_OPTIONS: SetupOptions = {
      amount: 1000,
      currency: 'EUR',
      companyName: 'Eleon',
    };

    const EXPECTED_CONFIGURATION_MESSAGE: SetupConfigurationMessage = {
      apiKey: API_KEY,
      version: '$VERSION$',
      instanceId: INSTANCE_ID,
      options: {
        amount: options.amount,
        currency: options.currency,
        companyName: options.companyName,
        merchantUrl: MERCHANT_URL,
        environmentUrl: 'https://hosted.paysafe.com/',
        accounts: undefined,
        holderName: undefined,
        imageUrl: undefined,
        locale: undefined,
        billingAddress: undefined,
        shippingAddress: undefined,
        buttonColor: undefined,
        buttonLabel: undefined,
        preferredPaymentMethod: undefined,
        paymentMethodDetails: undefined,
        paymentMethodHeaders: undefined,
        displayPaymentMethods: undefined,
        singleUseProfileToken: undefined,
        showSaveCardCheckboxes: undefined,
        hideAmount: undefined,
        threeDS: { useThreeDSecureVersion2: false },
        maskCvv: undefined,
      },
    };

    iframeElementMock.sendSetup.and.callFake((setupMsg: SetupConfigurationMessage) => {
      expect(setupMsg).toEqual(EXPECTED_CONFIGURATION_MESSAGE);
      done();
    });

    handleLifecycle(iframeElementMock, INSTANCE_ID, API_KEY, CONFIGURATION_OPTIONS, noop);
  });

  it('should invoke result callback with error if error is returned from sendSetup, iframe shall not show', (done: DoneFn) => {
    iframeElementMock.sendSetup.and.callFake((setupMsg: SetupConfigurationMessage, callback: any) => {
      callback(HostedError.createFailedToInitializeCheckoutError());
    });

    const callbackWrapper: CallbackWrapper = {
      resultCallback: (instance: Checkout, errorResponse: HostedErrorEntity) => {
        matchError(errorResponse, HostedError.createFailedToInitializeCheckoutError());
        expect(iframeElementMock.show.calls.any()).toEqual(false);
        done();
      },
    };
    handleLifecycle(
      iframeElementMock,
      INSTANCE_ID,
      API_KEY,
      options,
      callbackWrapper,
    );
  });

  it("should call iframeElement.hide on 'close' event if checkout is opened", (done: DoneFn) => {
    listenForOnCloseRegistration((callback: MessageCallback) => {
      callback(null);
      expect(iframeElementMock.hide).toHaveBeenCalledTimes(1);
      iframeElementMock.hide.and.callFake(() => {
        fail('iframeElement.hide() is called.');
      });
      callback(null);
      done();
    });

    handleLifecycle(iframeElementMock, INSTANCE_ID, API_KEY, options, noop);
  });

  it("should invoke close callback on 'close' event", (done: DoneFn) => {
    listenForOnCloseRegistration((callback: MessageCallback) =>
      callback(null));

    const callbackWrapper: CallbackWrapper = {
      resultCallback: noop,
      closeCallback: (stage: string) => {
        expect(stage).toEqual('BeforePayment');
        done();
      },
    };

    handleLifecycle(
      iframeElementMock,
      INSTANCE_ID,
      API_KEY,
      options,
      callbackWrapper,
    );
  });

  it("should invoke close callback with stage during payment on 'close' event", (done: DoneFn) => {
    let closeEventCallback: MessageCallback;
    listenForOnCloseRegistration((callback: MessageCallback) => {
      closeEventCallback = callback;
    });

    simulateTokenization(
      '123',
      () => {
        closeEventCallback(null);
      },
      (stage: string) => {
        expect(stage).toEqual('DuringPayment');
        done();
      },
    );
  });

  it('should invoke setup callback with correct params on tokenize result event', (done: DoneFn) => {
    const PAYMENT_TOKEN = 'payment-token';
    simulateTokenization(PAYMENT_TOKEN, (instance: Checkout, error: HostedErrorEntity, result: TokenizationResult) => {
      expect(result.token).toBe(PAYMENT_TOKEN);
      done();
    });
  });

  it('should throw error on instance is open invocation with arguments', (done: DoneFn) => {
    simulateTokenization('123', (instance: Checkout) => {
      const isOpenFn: Function = instance.isOpen;
      try {
        isOpenFn(3);
      } catch (exception) {
        matchError(exception, HostedError.createInvalidNumberOfArgumentsError(INSTANCE_ID));
        done();
      }
    });
  });

  it('should return correct result on is open invocation', (done: DoneFn) => {
    let closeEventCallback: MessageCallback;
    listenForOnCloseRegistration((callback: MessageCallback) => {
      closeEventCallback = callback;
    });

    simulateTokenization('123', (instance: Checkout) => {
      expect(instance.isOpen()).toBeTruthy();
      closeEventCallback(null);
      expect(instance.isOpen()).toBeFalsy();
      done();
    });
  });

  it('should throw error on instance flow close invocation with arguments', (done: DoneFn) => {
    simulateTokenization('123', (instance: Checkout) => {
      const closeFn: Function = instance.close;
      try {
        closeFn(3);
      } catch (exception) {
        matchError(exception, HostedError.createInvalidNumberOfArgumentsError(INSTANCE_ID));
        done();
      }
    });
  });

  it('should send flow control close event on instance flow close invocation', (done: DoneFn) => {
    simulateTokenization('123', (instance: Checkout) => {
      instance.close();
      expect(communicationSendSpy).toHaveBeenCalledWith('FlowControlClose', iframeContentWindow, undefined);
      done();
    });
  });

  it("shouldn't send flow control close event on instance close invocation if checkout is closed", (done: DoneFn) => {
    listenForOnCloseRegistration((callback: MessageCallback) => {
      callback(undefined);
    });

    simulateTokenization('123', (instance: Checkout) => {
      instance.close();
      communicationSendSpy.and.callFake(() => {
        fail('Communication send is called.');
      });
      done();
    });
  });

  it('should invoke close callback with stage after payment on instance flow close invocation', (done: DoneFn) => {
    let closeEventCallback: MessageCallback;
    listenForOnCloseRegistration((callback: MessageCallback) => {
      closeEventCallback = callback;
    });

    simulateTokenization(
      '123',
      (instance: Checkout) => {
        instance.close();
        closeEventCallback(null);
      },
      (stage: string) => {
        expect(stage).toEqual('AfterPayment');
        done();
      },
    );
  });

  it('should send flow control success event on instance flow show success screen invocation', (done: DoneFn) => {
    simulateTokenization('123', (instance: Checkout) => {
      const DETAILS = 'Payment processed';
      const TITLE = 'Payment processed. Title';
      instance.showSuccessScreen(DETAILS, TITLE);
      expect(communicationSendSpy).toHaveBeenCalledWith('FlowControlSuccess', iframeContentWindow, {
        additionalDetails: DETAILS,
        title: TITLE,
        paymentDetails: undefined,
      });
      done();
    });
  });

  it('should send flow control success event with paymentDetails on instance flow show success screen invocation', (done: DoneFn) => {
    simulateTokenization('123', (instance: Checkout) => {
      const DETAILS = 'Payment processed';
      const TITLE = 'Payment processed. Title';
      const PAYMENT_DETAILS = 'Card charged.';
      instance.showSuccessScreen(DETAILS, TITLE, PAYMENT_DETAILS);
      expect(communicationSendSpy).toHaveBeenCalledWith('FlowControlSuccess', iframeContentWindow, {
        additionalDetails: DETAILS,
        title: TITLE,
        paymentDetails: PAYMENT_DETAILS,
      });
      done();
    });
  });

  it('should send flow control success event with empty paymentDetails on instance flow show success screen invocation', (done: DoneFn) => {
    simulateTokenization('123', (instance: Checkout) => {
      const DETAILS = 'Payment processed';
      const TITLE = 'Payment processed. Title';
      const PAYMENT_DETAILS = '';
      instance.showSuccessScreen(DETAILS, TITLE, PAYMENT_DETAILS);
      expect(communicationSendSpy).toHaveBeenCalledWith('FlowControlSuccess', iframeContentWindow, {
        additionalDetails: DETAILS,
        title: TITLE,
        paymentDetails: PAYMENT_DETAILS,
      });
      done();
    });
  });

  it("shouldn't send flow control success event on instance close invocation if checkout is closed", (done: DoneFn) => {
    listenForOnCloseRegistration((callback: MessageCallback) => {
      callback(undefined);
    });

    simulateTokenization('123', (instance: Checkout) => {
      instance.showSuccessScreen('Payment processed');
      communicationSendSpy.and.callFake(() => {
        fail('Communication send is called.');
      });
      done();
    });
  });

  it('should throw error on instance flow show success screen invocation with too many arguments', (done: DoneFn) => {
    simulateTokenization('123', (instance: Checkout) => {
      const showSuccessScreenFn: Function = instance.showSuccessScreen;
      try {
        showSuccessScreenFn(1, 2, 3, 4);
      } catch (error) {
        matchError(error, HostedError.createInvalidNumberOfArgumentsError(INSTANCE_ID));
        done();
      }
    });
  });

  it('should throw error on instance flow show success screen invocation with invalid detail type', (done: DoneFn) => {
    simulateTokenization('123', (instance: Checkout) => {
      const DETAILS: any = 4612421641;
      try {
        instance.showSuccessScreen(DETAILS);
      } catch (error) {
        matchError(error, HostedError.createInvalidDetailsError(INSTANCE_ID));
        done();
      }
    });
  });

  it('should throw error on instance flow show success screen invocation with invalid title type', (done: DoneFn) => {
    simulateTokenization('123', (instance: Checkout) => {
      const DETAILS = 'Payment processed';
      const TITLE: any = 4612421641;
      try {
        instance.showSuccessScreen(DETAILS, TITLE);
      } catch (error) {
        matchError(error, HostedError.createInvalidTitleError(INSTANCE_ID));
        done();
      }
    });
  });

  it('should throw error on instance flow show success screen invocation with invalid paymentDetails type', (done: DoneFn) => {
    simulateTokenization('123', (instance: Checkout) => {
      const DETAILS = 'Payment declined';
      const TITLE: any = '4612421641';
      const PAYMENT_DETAILS: any = 4612421641;
      try {
        instance.showSuccessScreen(DETAILS, TITLE, PAYMENT_DETAILS);
      } catch (error) {
        matchError(error, HostedError.createInvalidPaymentDetailsError(INSTANCE_ID));
        done();
      }
    });
  });

  it('should throw error on instance flow show success screen invocation with too long details', (done: DoneFn) => {
    simulateTokenization('123', (instance: Checkout) => {
      const DETAILS_201
        = 'Count Characters is a useful online character and word counting tool. '
        + 'It allows you to count the number of characters, or count the number of words in a sentence, '
        + 'a letter, or block of text. Nowhere o.';
      try {
        instance.showSuccessScreen(DETAILS_201);
      } catch (error) {
        matchError(error, HostedError.createInvalidDetailsError(INSTANCE_ID));
        done();
      }
    });
  });

  it('should throw error on instance flow show success screen invocation with too long title', (done: DoneFn) => {
    simulateTokenization('123', (instance: Checkout) => {
      const DETAILS = 'Payment processed';
      const TITLE_51 = 'Count Characters is a useful online character and w';
      try {
        instance.showSuccessScreen(DETAILS, TITLE_51);
      } catch (error) {
        matchError(error, HostedError.createInvalidTitleError(INSTANCE_ID));
        done();
      }
    });
  });

  it('should throw error on instance flow show success screen invocation with too long payment details', (done: DoneFn) => {
    simulateTokenization('123', (instance: Checkout) => {
      const DETAILS = 'Payment processed';
      const TITLE = 'TITLE';
      const PAYMENT_DETAILS = 'A'.repeat(101);
      try {
        instance.showSuccessScreen(DETAILS, TITLE, PAYMENT_DETAILS);
      } catch (error) {
        matchError(error, HostedError.createInvalidPaymentDetailsError(INSTANCE_ID));
        done();
      }
    });
  });

  it('should invoke close callback with stage after payment on instance flow show success screen invocation', (done: DoneFn) => {
    let closeEventCallback: MessageCallback;
    listenForOnCloseRegistration((callback: MessageCallback) => {
      closeEventCallback = callback;
    });

    simulateTokenization(
      '123',
      (instance: Checkout) => {
        instance.showSuccessScreen();
        closeEventCallback(null);
      },
      (stage: string) => {
        expect(stage).toEqual('AfterPayment');
        done();
      },
    );
  });

  it('should send flow control failure event on instance flow show failure screen invocation', (done: DoneFn) => {
    simulateTokenization('123', (instance: Checkout) => {
      const DETAILS = 'Payment declined';
      const TITLE = 'Payment declined. Title';

      instance.showFailureScreen(DETAILS, TITLE);
      expect(communicationSendSpy).toHaveBeenCalledWith('FlowControlFailure', iframeContentWindow, {
        additionalDetails: DETAILS,
        title: TITLE,
      });
      done();
    });
  });

  it("should trigger 'popstate' listener on browser backbutton click if checkout is opened", (done: DoneFn) => {
    addEventListenerSpy.and.callFake((event: string, callback: Function) => {
      if (event === EVENT_POPSTATE) {
        callback();
        expect(communicationSendSpy).toHaveBeenCalledWith('FlowControlClose', iframeContentWindow, undefined);
        done();
      }
    });
    handleLifecycle(iframeElementMock, INSTANCE_ID, API_KEY, options, noop);
  });

  it("shouldn't send flow control failure event on instance close invocation if checkout is closed", (done: DoneFn) => {
    listenForOnCloseRegistration((callback: MessageCallback) => {
      callback(undefined);
    });

    simulateTokenization('123', (instance: Checkout) => {
      instance.showFailureScreen('Payment declined');
      communicationSendSpy.and.callFake(() => {
        fail('Communication send is called.');
      });
      done();
    });
  });

  it('should throw error on instance flow show failure screen invocation with too many arguments', (done: DoneFn) => {
    simulateTokenization('123', (instance: Checkout) => {
      const showFailureScreenFn: Function = instance.showFailureScreen;
      try {
        showFailureScreenFn(1, 2, 3);
      } catch (error) {
        matchError(error, HostedError.createInvalidNumberOfArgumentsError(INSTANCE_ID));
        done();
      }
    });
  });

  it('should throw error on instance flow show failure screen invocation with invalid detail type', (done: DoneFn) => {
    simulateTokenization('123', (instance: Checkout) => {
      const DETAILS: any = 4612421641;
      try {
        instance.showFailureScreen(DETAILS);
      } catch (error) {
        matchError(error, HostedError.createInvalidDetailsError(INSTANCE_ID));
        done();
      }
    });
  });

  it('should throw error on instance flow show failure screen invocation with invalid title type', (done: DoneFn) => {
    simulateTokenization('123', (instance: Checkout) => {
      const DETAILS = 'Payment declined';
      const TITLE: any = 4612421641;
      try {
        instance.showFailureScreen(DETAILS, TITLE);
      } catch (error) {
        matchError(error, HostedError.createInvalidTitleError(INSTANCE_ID));
        done();
      }
    });
  });

  it('should invoke close callback with stage after payment on instance flow show failure screen invocation', (done: DoneFn) => {
    let closeEventCallback: MessageCallback;
    listenForOnCloseRegistration((callback: MessageCallback) => {
      closeEventCallback = callback;
    });

    simulateTokenization(
      '123',
      (instance: Checkout) => {
        instance.showFailureScreen();
        closeEventCallback(null);
      },
      (stage: string) => {
        expect(stage).toEqual('BeforePayment');
        done();
      },
    );
  });

  it("should trigger 'history.go' if checkout is closed", () => {
    if (supportsHistoryApi()) {
      const historyGoSpy: jasmine.Spy = spyOn(window.history, 'go');
      iframeElementMock.onReady.and.callFake((callback: (error: HostedErrorEntity) => void) => {
        callback(null);
      });
      listenForOnCloseRegistration((callback: MessageCallback) => {
        callback(null);
      });
      handleLifecycle(iframeElementMock, INSTANCE_ID, API_KEY, options, noop);
      expect(window.history.state).toEqual(jasmine.objectContaining({ Paysafe: 'Paysafe' }));
      expect(historyGoSpy).toHaveBeenCalledWith(-1);
    }
  });

  it("should trigger 'history.go' with correct index", () => {
    if (supportsHistoryApi()) {
      const historyGoSpy: jasmine.Spy = spyOn(window.history, 'go');
      iframeElementMock.onReady.and.callFake((callback: (error: HostedErrorEntity) => void) => {
        callback(null);
      });
      listenForOnCloseRegistration((callback: MessageCallback) => {
        window.history.pushState({ Paysafe: 'Paysafe' }, 'Paysafe checkout', window.location.href);
        window.history.pushState({ Paysafe: 'Paysafe' }, 'Paysafe checkout', window.location.href);
        callback(null);
      });
      handleLifecycle(iframeElementMock, INSTANCE_ID, API_KEY, options, noop);
      expect(window.history.state).toEqual(jasmine.objectContaining({ Paysafe: 'Paysafe' }));
      expect(historyGoSpy).toHaveBeenCalledWith(-3);
    }
  });

  it('should throw an error if singleUseProfileToken is invalid', (done: DoneFn) => {
    iframeElementMock.sendSetup.and.callFake((setupMsg: SetupConfigurationMessage, callback: any) => {
      callback(HostedError.createInvalidSingleUseProfileTokenError());
    });

    const callbackWrapper: CallbackWrapper = {
      resultCallback: (instance: Checkout, errorResponse: HostedErrorEntity) => {
        matchError(errorResponse, HostedError.createInvalidSingleUseProfileTokenError());
        expect(iframeElementMock.show.calls.any()).toEqual(false);
        done();
      },
    };

    handleLifecycle(
      iframeElementMock,
      INSTANCE_ID,
      API_KEY,
      options,
      callbackWrapper,
    );
  });

  it('should throw an error if showSaveCardCheckboxes is invalid', (done: DoneFn) => {
    const CONFIGURATION_OPTIONS: SetupOptions = {
      amount: 1000,
      currency: 'EUR',
      companyName: 'Eleon',
    };

    (CONFIGURATION_OPTIONS as any).showSaveCardCheckboxes = 'test';

    iframeElementMock.sendSetup.and.callFake((setupMsg: SetupConfigurationMessage, callback: any) => {
      callback(HostedError.createInvalidShowSaveCardCheckboxesValue());
    });

    const callbackWrapper: CallbackWrapper = {
      resultCallback: (instance: Checkout, errorResponse: HostedErrorEntity) => {
        matchError(errorResponse, HostedError.createInvalidShowSaveCardCheckboxesValue());
        expect(iframeElementMock.show.calls.any()).toEqual(false);
        done();
      },
    };

    handleLifecycle(
      iframeElementMock,
      INSTANCE_ID,
      API_KEY,
      CONFIGURATION_OPTIONS,
      callbackWrapper,
    );
  });

  it('should throw an error if hideAmount is invalid', (done: DoneFn) => {
    const CONFIGURATION_OPTIONS: SetupOptions = {
      amount: 1000,
      currency: 'EUR',
      companyName: 'Eleon',
    };

    (CONFIGURATION_OPTIONS as any).hideAmount = 'test';

    iframeElementMock.sendSetup.and.callFake((setupMsg: SetupConfigurationMessage, callback: any) => {
      callback(HostedError.createInvalidHideAmountValue());
    });

    const callbackWrapper: CallbackWrapper = {
      resultCallback: (instance: Checkout, errorResponse: HostedErrorEntity) => {
        matchError(errorResponse, HostedError.createInvalidHideAmountValue());
        expect(iframeElementMock.show.calls.any()).toEqual(false);
        done();
      },
    };

    handleLifecycle(
      iframeElementMock,
      INSTANCE_ID,
      API_KEY,
      CONFIGURATION_OPTIONS,
      callbackWrapper,
    );
  });

  it('should send save card and set as default card values in tokenization message', (done: DoneFn) => {
    const CONFIGURATION_OPTIONS: SetupOptions = {
      amount: 1000,
      currency: 'EUR',
      companyName: 'Eleon',
      showSaveCardCheckboxes: true,
    };

    iframeElementMock.subscribeForTokenizeResult.and.callFake((messageCallback: MessageCallback) => {
      messageCallback({
        error: null,
        token: null,
        saveInstrument: true,
        setInstrumentAsDefault: true,
      });
    });

    const callbackWrapper: CallbackWrapper = {
      resultCallback: (instance: Checkout, error: HostedErrorEntity, result: TokenizationResult) => {
        expect(result.saveInstrument).toBeTruthy();
        expect(result.setInstrumentAsDefault).toBeTruthy();
        done();
      },
    };

    handleLifecycle(
      iframeElementMock,
      INSTANCE_ID,
      API_KEY,
      CONFIGURATION_OPTIONS,
      callbackWrapper,
    );
  });

  it("should call iframeElement.removeIframe on 'close' event and microsoft browser", (done: DoneFn) => {
    inputFieldIsMicrosoftBrowserSpy.and.returnValue(true);
    listenForOnCloseRegistration((callback: MessageCallback) => {
      callback(null);
      expect(iframeElementMock.hide).not.toHaveBeenCalled();
      expect(iframeElementMock.removeIframe).toHaveBeenCalledTimes(1);
      done();
    });

    handleLifecycle(iframeElementMock, INSTANCE_ID, API_KEY, options, noop);
  });

  [
    { initial: ['DirectDebit', 'Cards'], lowerCase: ['directdebit', 'cards'] },
    { initial: ['Cards'], lowerCase: ['cards'] },
  ].forEach((displayPaymentMethods) => {
    it("should send 'configuration' where displayPaymentMethods is in lowercase", (done: DoneFn) => {
      const CONFIGURATION_OPTIONS: SetupOptions = {
        amount: 1000,
        currency: 'EUR',
        companyName: 'Eleon',
        displayPaymentMethods: displayPaymentMethods.initial,
      };

      const EXPECTED_CONFIGURATION_MESSAGE: SetupConfigurationMessage = {
        apiKey: API_KEY,
        version: '$VERSION$',
        instanceId: INSTANCE_ID,
        options: {
          amount: options.amount,
          currency: options.currency,
          companyName: options.companyName,
          merchantUrl: MERCHANT_URL,
          environmentUrl: 'https://hosted.paysafe.com/',
          accounts: undefined,
          holderName: undefined,
          imageUrl: undefined,
          locale: undefined,
          billingAddress: undefined,
          shippingAddress: undefined,
          buttonColor: undefined,
          buttonLabel: undefined,
          preferredPaymentMethod: undefined,
          paymentMethodDetails: undefined,
          paymentMethodHeaders: undefined,
          displayPaymentMethods: displayPaymentMethods.lowerCase,
          singleUseProfileToken: undefined,
          showSaveCardCheckboxes: undefined,
          hideAmount: undefined,
          threeDS: { useThreeDSecureVersion2: false },
          maskCvv: undefined,
        },
      };

      iframeElementMock.sendSetup.and.callFake((setupMsg: SetupConfigurationMessage) => {
        expect(setupMsg).toEqual(EXPECTED_CONFIGURATION_MESSAGE);
        done();
      });

      handleLifecycle(iframeElementMock, INSTANCE_ID, API_KEY, CONFIGURATION_OPTIONS, noop);
    });
  });

  function simulateTokenization(token: string, resultCallback: ResultCallback, closeCallback?: CloseCallback): void {
    iframeElementMock.subscribeForTokenizeResult.and.callFake((messageCallback: MessageCallback) => {
      messageCallback({ error: null, token });
    });

    const callbackWrapper: CallbackWrapper = {
      resultCallback,
      closeCallback,
    };
    handleLifecycle(iframeElementMock, INSTANCE_ID, API_KEY, options, callbackWrapper);
  }

  function listenForOnCloseRegistration(callback: (messageCallback: MessageCallback) => void): void {
    communicationOnSpy.and.callFake((event: string, sender: Window, messageCallback: MessageCallback) => {
      if (event === EVENT_CLOSE) {
        callback(messageCallback);
      }
    });
  }

  function matchError(actual: any, expected: any): void {
    expect(actual.code).toEqual(expected.code);
    expect(actual.detailedMessage).toEqual(expected.detailedMessage);
    expect(actual.displayMessage).toEqual(expected.displayMessage);
    expect(actual.correlationId).toEqual(expected.correlationId);
  }

  function supportsHistoryApi(): boolean {
    return !!(window.history && window.history.pushState) && navigator.userAgent.match('MSIE 10.0;') === null;
  }
});

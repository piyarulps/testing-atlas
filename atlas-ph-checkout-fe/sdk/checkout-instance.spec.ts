import { CommunicationEvent, SetupConfigurationMessage } from "../common/communication-contract";
import {
  getCommunication,
  HostedError,
  HostedErrorEntity,
  MessageCallback
  } from "../utils";
import { handleLifecycle, PaymentHandleStatus } from "./checkout-instance";
import {
  Checkout,
  CloseCallback,
  ResultCallback,
  SetupOptions,
  TokenizationResult
  } from "./public-api";

const API_KEY = "OT-Test-API-Key";
const INSTANCE_ID = "OT-Test-Instance-Id";

const EVENT_CLOSE = "Close";
const EVENT_POPSTATE = "popstate";

const EVENT_CHECKOUT_EXPIRED = "CheckoutExpired";

describe("Checkout instance", () => {

  let communicationOnSpy: jasmine.Spy;
  let communicationSendSpy: jasmine.Spy;
  let addEventListenerSpy: jasmine.Spy;
  let iframeElementMock: any;
  let iframeContentWindow = {};

  let options: SetupOptions;

  beforeEach(() => {
    communicationOnSpy = spyOn(getCommunication(), "on").and.stub();
    communicationSendSpy = spyOn(getCommunication(), "send").and.stub();
    addEventListenerSpy = spyOn(window, "addEventListener").and.stub();
    iframeElementMock = jasmine.createSpyObj("iframeElement", ["getIFrameWindow", "sendSetup", "onReady",
      "subscribeForTokenizeResult", "hide", "show"]);
    iframeElementMock.getIFrameWindow.and.returnValue(iframeContentWindow);

    iframeElementMock.sendSetup.and.callFake((setupMsg: SetupConfigurationMessage, callback: any) => {
      callback(null);
    });

    options = {
      amount: 1000,
      currency: "EUR",
      merchantRefNum: "1546428282313",
      billingAddress: {
        street: "street",
        city: "city",
        state: "state",
        country: "country",
        zip: "12345"
      },
      customer: {
        firstName: "firstName",
        lastName: "lastName",
        email: "email"
      },
      threeDs: {
        merchantUrl: "merchantURL",
        messageCategory: "MSG_CATEGORY",
        authenticationPurpose: "authenticationPurpose",
        deviceChannel: "deviceChannel"
      }
    };
  });

  it("should subscribe for 'close', 'checkoutExpired' and 'tokenizeResult' messages from the checkout iframe", () => {
    handleLifecycle(iframeElementMock, INSTANCE_ID, API_KEY, options, () => {});

    expect(communicationOnSpy.calls.argsFor(0))
    .toEqual([EVENT_CHECKOUT_EXPIRED, iframeContentWindow, jasmine.any(Function)]);
    expect(communicationOnSpy.calls.argsFor(1))
    .toEqual([CommunicationEvent.PAYMENT_HANDLE_CREATED, iframeContentWindow, jasmine.any(Function)]);
    expect(communicationOnSpy.calls.argsFor(2))
    .toEqual([CommunicationEvent.PAYMENT_HANDLE_REDIRECT, iframeContentWindow, jasmine.any(Function)]);
    expect(communicationOnSpy.calls.argsFor(3))
        .toEqual([EVENT_CLOSE, iframeContentWindow, jasmine.any(Function)]);
    expect(iframeElementMock.subscribeForTokenizeResult).toHaveBeenCalledWith(jasmine.any(Function));
  });

  it("should send 'configuration' message and show the iframe on ready", (done: DoneFn) => {
    const EXPECTED_CONFIGURATION_MESSAGE: SetupConfigurationMessage = {
      apiKey: API_KEY,
      version: "$VERSION$",
      instanceId: INSTANCE_ID,
      options: {
        amount: options.amount,
        currency: options.currency,
        environmentUrl: "https://hosted.atlas.com/",
        locale: undefined,
        singleUseCustomerToken: undefined,
        skin: undefined,
        canEditAmount: undefined,
        billingAddress: {
          street: "street",
          city: "city",
          state: "state",
          country: "country",
          zip: "12345"
        },
        customer: {
          firstName: "firstName",
          lastName: "lastName",
          email: "email"
        },
        threeDs: {
          merchantUrl: "merchantURL",
          messageCategory: "MSG_CATEGORY",
          authenticationPurpose: "authenticationPurpose",
          deviceChannel: "deviceChannel"
        },
        paymentMethodDetails: undefined,
        liveMode: true,
        simulator: undefined,
        merchantRefNum: "1546428282313",
        merchantDescriptor: undefined,
        payout: undefined,
        payoutConfig: undefined,
        displayPaymentMethods: undefined,
        shippingDetails: undefined
      }
    };

    iframeElementMock.sendSetup.and.callFake((setupMsg: SetupConfigurationMessage,
                                              readyCallback: (setupError: HostedErrorEntity) => void) => {
      expect(setupMsg).toEqual(EXPECTED_CONFIGURATION_MESSAGE);
      readyCallback(null);
      expect(iframeElementMock.show.calls.count()).toEqual(1);
      done();
    });

    handleLifecycle(iframeElementMock, INSTANCE_ID, API_KEY, options, () => {});
  });

  it("should invoke result callback with error if error is returned from sendSetup, iframe shall not show",
    (done: DoneFn) => {

    iframeElementMock.sendSetup.and.callFake((setupMsg: SetupConfigurationMessage, callback: any) => {
      callback(HostedError.createFailedToInitializeCheckoutError());
    });

    handleLifecycle(iframeElementMock, INSTANCE_ID, API_KEY, options,
      (instance: Checkout, errorResponse: HostedErrorEntity, result: TokenizationResult) => {
        matchError(errorResponse, HostedError.createFailedToInitializeCheckoutError());
        expect(iframeElementMock.show.calls.any()).toEqual(false);
        done();
    });
  });

  it("should call iframeElement.hide on 'close' event if checkout is opened", (done: DoneFn) => {
    listenForOnCloseRegistration((callback: MessageCallback) => {
      callback(null);
      expect(iframeElementMock.hide).toHaveBeenCalledTimes(1);
      iframeElementMock.hide.and.callFake(() => { fail("iframeElement.hide() is called."); });
      callback(null);
      done();
    });

    handleLifecycle(iframeElementMock, INSTANCE_ID, API_KEY, options, () => {});
  });

  it("should invoke close callback on 'close' event", (done: DoneFn) => {
    listenForOnCloseRegistration((callback: MessageCallback) => callback(null));

    handleLifecycle(iframeElementMock, INSTANCE_ID, API_KEY, options, () => {}, (stage: string, expired: boolean) => {
      expect(stage).toEqual(PaymentHandleStatus.NOT_CREATED);
      expect(expired).toEqual(false);
      done();
    });
  });

  it("should set expired to true on getting event for checkout expiry", (done: DoneFn) => {
    listenForCheckoutExpiry((callback: MessageCallback) => callback(null));

    handleLifecycle(iframeElementMock, INSTANCE_ID, API_KEY, options, () => {}, (stage: string, expired: boolean) => {
      expect(expired).toEqual(true);
      done();
    });
  });

  it("should invoke close callback with stage during payment on 'close' event", (done: DoneFn) => {
    let closeEventCallback: MessageCallback;
    listenForOnCloseRegistration((callback: MessageCallback) => { closeEventCallback = callback; });

    simulateTokenization("123", (instance: Checkout, error: HostedErrorEntity, result: TokenizationResult) => {
        closeEventCallback(null);
      }, (stage: string, expired: boolean) => {
        expect(stage).toEqual(PaymentHandleStatus.PAYABLE);
        done();
      }
    );
  });

  it("should invoke setup callback with correct params on tokenize result event", (done: DoneFn) => {
    const PAYMENT_TOKEN = "payment-token";
    simulateTokenization(PAYMENT_TOKEN, (instance: Checkout, error: HostedErrorEntity, result: TokenizationResult) => {
      expect(result.paymentHandleToken).toBe(PAYMENT_TOKEN);
      done();
    });
  });

  it("should throw error on instance is open invocation with arguments", (done: DoneFn) => {
    simulateTokenization("123", (instance: Checkout, error: HostedErrorEntity, result: TokenizationResult) => {
      let isOpenFn = <any>instance.isOpen;
      try {
        isOpenFn(3);
      } catch (error) {
        matchError(error, HostedError.createInvalidNumberOfArgumentsError(INSTANCE_ID));
        done();
      }
    });
  });

  it("should return correct result on is open invocation", (done: DoneFn) => {
    let closeEventCallback: MessageCallback;
    listenForOnCloseRegistration((callback: MessageCallback) => { closeEventCallback = callback; });

    simulateTokenization("123", (instance: Checkout, error: HostedErrorEntity, result: TokenizationResult) => {
      expect(instance.isOpen()).toBeTruthy();
      closeEventCallback(null);
      expect(instance.isOpen()).toBeFalsy();
      done();
    });
  });

  it("should throw error on instance flow close invocation with arguments", (done: DoneFn) => {
    simulateTokenization("123", (instance: Checkout, error: HostedErrorEntity, result: TokenizationResult) => {
      let closeFn = <any>instance.close;
      try {
        closeFn(3);
      } catch (error) {
        matchError(error, HostedError.createInvalidNumberOfArgumentsError(INSTANCE_ID));
        done();
      }
    });
  });

  it("should send flow control close event on instance flow close invocation", (done: DoneFn) => {
    simulateTokenization("123", (instance: Checkout, error: HostedErrorEntity, result: TokenizationResult) => {
      instance.close();
      expect(communicationSendSpy).toHaveBeenCalledWith("FlowControlClose", iframeContentWindow, undefined);
      done();
    });
  });

  it("shouldn't send flow control close event on instance close invocation if checkout is closed", (done: DoneFn) => {
    listenForOnCloseRegistration((callback: MessageCallback) => { callback(undefined); });

    simulateTokenization("123", (instance: Checkout, error: HostedErrorEntity, result: TokenizationResult) => {
      instance.close();
      communicationSendSpy.and.callFake(() => { fail("Communication send is called."); });
      done();
    });
  });

  it("should invoke close callback with stage after payment on instance flow close invocation", (done: DoneFn) => {
    let closeEventCallback: MessageCallback;
    listenForOnCloseRegistration((callback: MessageCallback) => { closeEventCallback = callback; });

    simulateTokenization("123", (instance: Checkout, error: HostedErrorEntity, result: TokenizationResult) => {
        instance.close();
        closeEventCallback(null);
      }, (stage: string, expired: boolean) => {
        expect(stage).toEqual(PaymentHandleStatus.PAYABLE);
        done();
      }
    );
  });

  it("should set stage parameter on payment handle creation", (done: DoneFn) => {
    sendPaymentHandleCreation((callback: MessageCallback) => callback(null));

    handleLifecycle(iframeElementMock, INSTANCE_ID, API_KEY, options, () => {}, (stage: string, expired: boolean) => {
      expect(stage).toEqual(PaymentHandleStatus.INITIATED);
      done();
    });
  });

  it("should set stage parameter on payment handle with redirect", (done: DoneFn) => {
    sendRedirectPaymentHandleCreation((callback: MessageCallback) => callback(null));

    handleLifecycle(iframeElementMock, INSTANCE_ID, API_KEY, options, () => {}, (stage: string, expired: boolean) => {
      expect(stage).toEqual(PaymentHandleStatus.REDIRECT);
      done();
    });
  });

  it("should send flow control success event on instance flow show success screen invocation", (done: DoneFn) => {
    simulateTokenization("123", (instance: Checkout, error: HostedErrorEntity, result: TokenizationResult) => {
      const DETAILS = "Payment processed";
      instance.showSuccessScreen(DETAILS);
      expect(communicationSendSpy).toHaveBeenCalledWith("FlowControlSuccess", iframeContentWindow, DETAILS);
      done();
    });
  });

  it("shouldn't send flow control success event on instance close invocation if checkout is closed", (done: DoneFn) => {
    listenForOnCloseRegistration((callback: MessageCallback) => { callback(undefined); });

    simulateTokenization("123", (instance: Checkout, error: HostedErrorEntity, result: TokenizationResult) => {
      instance.showSuccessScreen("Payment processed");
      communicationSendSpy.and.callFake(() => { fail("Communication send is called."); });
      done();
    });
  });

  it("should throw error on instance flow show success screen invocation with too many arguments", (done: DoneFn) => {
    simulateTokenization("123", (instance: Checkout, error: HostedErrorEntity, result: TokenizationResult) => {
      let showSuccessScreenFn = <any>instance.showSuccessScreen;
      try {
        showSuccessScreenFn(1, 2);
      } catch (error) {
        matchError(error, HostedError.createInvalidNumberOfArgumentsError(INSTANCE_ID));
        done();
      }
    });
  });

  it("should throw error on instance flow show success screen invocation with invalid detail type", (done: DoneFn) => {
    simulateTokenization("123", (instance: Checkout, error: HostedErrorEntity, result: TokenizationResult) => {
      const DETAILS = <any>4612421641;
      try {
        instance.showSuccessScreen(DETAILS);
      } catch (error) {
        matchError(error, HostedError.createInvalidDetailsError(INSTANCE_ID));
        done();
      }
    });
  });

  it("should throw error on instance flow show success screen invocation with too long details", (done: DoneFn) => {
    simulateTokenization("123", (instance: Checkout, error: HostedErrorEntity, result: TokenizationResult) => {
      const DETAILS_201 = "Count Characters is a useful online character and word counting tool. It allows you to "
        + "count the number of characters, or count the number of words in a sentence, a letter, or block of text. "
        + "Nowhere o.";
      try {
        instance.showSuccessScreen(DETAILS_201);
      } catch (error) {
        matchError(error, HostedError.createInvalidDetailsError(INSTANCE_ID));
        done();
      }
    });
  });

  it("should invoke close callback with stage after payment on instance flow show success screen invocation",
        (done: DoneFn) => {
    let closeEventCallback: MessageCallback;
    listenForOnCloseRegistration((callback: MessageCallback) => { closeEventCallback = callback; });

    simulateTokenization("123", (instance: Checkout, error: HostedErrorEntity, result: TokenizationResult) => {
        instance.showSuccessScreen();
        closeEventCallback(null);
      }, (stage: string, expired: boolean) => {
        expect(stage).toEqual(PaymentHandleStatus.PAYABLE);
        done();
      }
    );
  });

  it("should send flow control failure event on instance flow show failure screen invocation", (done: DoneFn) => {
    simulateTokenization("123", (instance: Checkout, error: HostedErrorEntity, result: TokenizationResult) => {
      const DETAILS = "Payment declined";
      instance.showFailureScreen(DETAILS);
      expect(communicationSendSpy).toHaveBeenCalledWith("FlowControlFailure", iframeContentWindow, DETAILS);
      done();
    });
  });

  it("should trigger 'popstate' listener on browser backbutton click if checkout is opened", (done: DoneFn) => {
    addEventListenerSpy.and.callFake((event: string, callback: Function) => {
      if (event === EVENT_POPSTATE) {
        callback();
        expect(communicationSendSpy).toHaveBeenCalledWith("FlowControlClose", iframeContentWindow, undefined);
        done();
      }
    });
    handleLifecycle(iframeElementMock, INSTANCE_ID, API_KEY, options, () => {});
  });

  it("shouldn't send flow control failure event on instance close invocation if checkout is closed", (done: DoneFn) => {
    listenForOnCloseRegistration((callback: MessageCallback) => { callback(undefined); });

    simulateTokenization("123", (instance: Checkout, error: HostedErrorEntity, result: TokenizationResult) => {
      instance.showFailureScreen("Payment declined");
      communicationSendSpy.and.callFake(() => { fail("Communication send is called."); });
      done();
    });
  });

  it("should throw error on instance flow show failure screen invocation with too many arguments", (done: DoneFn) => {
    simulateTokenization("123", (instance: Checkout, error: HostedErrorEntity, result: TokenizationResult) => {
      let showFailureScreenFn = <any>instance.showFailureScreen;
      try {
        showFailureScreenFn(1, 2);
      } catch (error) {
        matchError(error, HostedError.createInvalidNumberOfArgumentsError(INSTANCE_ID));
        done();
      }
    });
  });

  it("should throw error on instance flow show failure screen invocation with invalid detail type", (done: DoneFn) => {
    simulateTokenization("123", (instance: Checkout, error: HostedErrorEntity, result: TokenizationResult) => {
      const DETAILS = <any>4612421641;
      try {
        instance.showFailureScreen(DETAILS);
      } catch (error) {
        matchError(error, HostedError.createInvalidDetailsError(INSTANCE_ID));
        done();
      }
    });
  });

  it("should invoke close callback with stage after payment on instance flow show failure screen invocation",
        (done: DoneFn) => {
    let closeEventCallback: MessageCallback;
    listenForOnCloseRegistration((callback: MessageCallback) => { closeEventCallback = callback; });

    simulateTokenization("123", (instance: Checkout, error: HostedErrorEntity, result: TokenizationResult) => {
        instance.showFailureScreen();
        closeEventCallback(null);
      }, (stage: string, expired: boolean) => {
        expect(stage).toEqual(PaymentHandleStatus.PAYABLE);
        done();
      }
    );
  });

  xit("should trigger 'history.go' if checkout is closed", () => {
    if (supportsHistoryApi()) {
      let historyGoSpy = spyOn(history, "go");
      iframeElementMock.onReady.and.callFake((callback: (error: HostedErrorEntity) => void) => {
        callback(null);
      });
      listenForOnCloseRegistration((callback: MessageCallback) => {
        callback(null);
      });
      handleLifecycle(iframeElementMock, INSTANCE_ID, API_KEY, options, () => {});
      expect(history.state).toEqual(jasmine.objectContaining({ Atlas: "Atlas" }));
      expect(historyGoSpy).toHaveBeenCalled();
    }
  });

  function simulateTokenization(token: string, resultCallback: ResultCallback, closeCallback?: CloseCallback): void {
    iframeElementMock.subscribeForTokenizeResult.and.callFake((messageCallback: MessageCallback) => {
      messageCallback({ error: null, paymentHandleToken: token });
    });
    handleLifecycle(iframeElementMock, INSTANCE_ID, API_KEY, options, resultCallback, closeCallback);
  }

  function listenForOnCloseRegistration(callback: (messageCallback: MessageCallback) => void): void {
    communicationOnSpy.and.callFake((event: string, sender: Window, messageCallback: MessageCallback) => {
      if (event === EVENT_CLOSE) {
        callback(messageCallback);
      }
    });
  }

  function sendPaymentHandleCreation(callback: (messageCallback: MessageCallback) => void) {
    communicationOnSpy.and.callFake((event: string, sender: Window, listenerCallback: () => void) => {
      if (event === CommunicationEvent.PAYMENT_HANDLE_CREATED) {
        listenerCallback();
      } else if (event === EVENT_CLOSE) {
        callback(listenerCallback);
      }
    });
  }

  function sendRedirectPaymentHandleCreation(callback: (messageCallback: MessageCallback) => void) {
    communicationOnSpy.and.callFake((event: string, sender: Window, listenerCallback: () => void) => {
      if (event === CommunicationEvent.PAYMENT_HANDLE_REDIRECT) {
        listenerCallback();
      } else if (event === EVENT_CLOSE) {
        callback(listenerCallback);
      }
    });
  }

  function listenForCheckoutExpiry(callback: (messageCallback: MessageCallback) => void): void {
    communicationOnSpy.and.callFake((event: string, sender: Window, messageCallback: MessageCallback) => {
      if (event === EVENT_CHECKOUT_EXPIRED) {
        callback(messageCallback);
      }
      if (event === EVENT_CLOSE) {
        callback(messageCallback);
      }
    });
  }

  function matchError(actual: any, expected: any) {
    expect(actual.code).toEqual(expected.code);
    expect(actual.detailedMessage).toEqual(expected.detailedMessage);
    expect(actual.displayMessage).toEqual(expected.displayMessage);
    expect(actual.correlationId).toEqual(expected.correlationId);
  }

  function supportsHistoryApi(): boolean {
    return !!(window.history && history.pushState) && navigator.userAgent.match("MSIE 10.0;") === null;
  }
});

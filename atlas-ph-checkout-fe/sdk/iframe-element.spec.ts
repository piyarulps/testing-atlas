import { CommunicationEvent, SetupConfigurationMessage } from "../common/communication-contract";
import {
  getCommunication,
  HostedError,
  HostedErrorEntity,
  iosHelper,
  MessageCallback
  } from "../utils";
import { IFrameElement } from "./iframe-element";

describe("IFrame element", () => {

  const ENVIRONMENT = "http://environment.url/";
  const PRELOADED_IFRAME_ID = "preloaded-atlas-checkout";
  const EXPECTED_CONFIGURATION_MESSAGE: SetupConfigurationMessage = {
    apiKey: "OT-123",
    version: "1.2.0",
    instanceId: "instance-id-123",
    options: {
      amount: 500,
      currency: "USD",
      merchantRefNum: "11345561122334222"
    }
  };

  let communicationOnSpy: jasmine.Spy;
  let communicationSendSpy: jasmine.Spy;
  let communicationSubscribeSpy: jasmine.Spy;
  let isDeviceIosSpy: jasmine.Spy;

  beforeEach(() => {
    communicationSendSpy = spyOn(getCommunication(), "send");
    communicationOnSpy = spyOn(getCommunication(), "on");
    communicationSubscribeSpy = spyOn(getCommunication(), "subscribe");
    isDeviceIosSpy = spyOn(iosHelper, "isDeviceIos");
  });

  afterEach(() => {
    let iframe = document.getElementsByName("atlas-checkout")[0];
    iframe && iframe.parentElement.removeChild(iframe);
  });

  it("create should create preloaded iframe", () => {
    let iframeElement = IFrameElement.create(ENVIRONMENT);

    let iframe = <HTMLIFrameElement>document.getElementById(PRELOADED_IFRAME_ID);
    expect(iframeElement.getIFrameWindow()).toBe(iframe.contentWindow);
    expect(iframe).toBeDefined();
    expect(iframe.name).toBe("atlas-checkout");
    expect(iframe.src).toBe(ENVIRONMENT + "checkout/v2/index.html");
    expect(iframe.style.display).toBe("none");
  });

  it("create should call iosHelper appendElement if device is ios", () => {
    let appendElementSpy = spyOn(iosHelper, "appendElement");
    isDeviceIosSpy.and.returnValue(true);
    IFrameElement.create(ENVIRONMENT);

    expect(appendElementSpy).toHaveBeenCalledWith(jasmine.any(HTMLIFrameElement));
  });

  it("create should return same iframeElement if called with same environment", () => {
    let firstElement = IFrameElement.create(ENVIRONMENT);
    let secondElement = IFrameElement.create(ENVIRONMENT);

    expect(firstElement).toBe(secondElement);
  });

  it("create should return new iframeElement if called with different environment", () => {
    let firstElement = IFrameElement.create(ENVIRONMENT);
    let secondElement = IFrameElement.create("http://different-environment.url/");

    expect(firstElement).not.toBe(secondElement);
  });

  it("create should return new iframeElement if the environment is the same but iframe is deleted", () => {
    let firstElement = IFrameElement.create(ENVIRONMENT);
    let iframe = document.getElementById(PRELOADED_IFRAME_ID);
    iframe.parentElement.removeChild(iframe);

    let secondElement = IFrameElement.create(ENVIRONMENT);

    expect(firstElement).not.toBe(secondElement);
  });

  it("create should return new iframeElement if timeout for loading has passed", () => {
    jasmine.clock().install();
    let firstElement = IFrameElement.create(ENVIRONMENT);
    jasmine.clock().tick(60 * 1000);
    let secondElement = IFrameElement.create("http://different-environment.url/");

    expect(firstElement).not.toBe(secondElement);
    jasmine.clock().uninstall();
  });

  it("create should register for LOADED and TOKENIZE_RESULT events", () => {
    let readyOnCalled = false;
    let tokenizeSubscribeCalled = false;

    communicationOnSpy.and.callFake((event: string, target: Window, callback: MessageCallback) => {
      let iframe = <HTMLIFrameElement>document.getElementById(PRELOADED_IFRAME_ID);
      expect(target).toBe(iframe.contentWindow);
      expect(event).toBe(CommunicationEvent.LOADED);
      expect(typeof callback).toBe("function");
      expect(readyOnCalled).toBeFalsy();
      readyOnCalled = true;
    });

    communicationSubscribeSpy.and.callFake((event: string, target: Window, callback: MessageCallback) => {
      let iframe = <HTMLIFrameElement>document.getElementById(PRELOADED_IFRAME_ID);
      expect(target).toBe(iframe.contentWindow);
      expect(event).toBe(CommunicationEvent.TOKENIZE_RESULT);
      expect(typeof callback).toBe("function");
      expect(tokenizeSubscribeCalled).toBeFalsy();
      tokenizeSubscribeCalled = true;
    });

    IFrameElement.create(ENVIRONMENT);

    expect(readyOnCalled).toBeTruthy();
    expect(tokenizeSubscribeCalled).toBeTruthy();
  });

  it("create should append skin query param to iframe url in presence of skin parameter", () => {
    let urlToBeLoaded = `${ENVIRONMENT}checkout/v2/index.html?skin=default`;
    let iframeElement = IFrameElement.create(ENVIRONMENT, "default");
    let iframe = <HTMLIFrameElement>document.getElementById(PRELOADED_IFRAME_ID);
    expect(iframe.contentWindow).toEqual(iframeElement.getIFrameWindow());
    expect(iframe.src).toEqual(urlToBeLoaded);
  });

  it("create should recreate iframe when any of the parameters environmentUrl, skin changes", () => {
    let iframeElement = IFrameElement.create(ENVIRONMENT);
    let iframe = <HTMLIFrameElement>document.getElementById(PRELOADED_IFRAME_ID);
    expect(iframe.contentWindow).toEqual(iframeElement.getIFrameWindow());
    let nextIframeElement = IFrameElement.create(ENVIRONMENT, "default");
    let nextIframe = <HTMLIFrameElement>document.getElementById(PRELOADED_IFRAME_ID);
    expect(nextIframe.contentWindow).toEqual(nextIframeElement.getIFrameWindow());
    expect(iframe.contentWindow).not.toEqual(nextIframeElement.getIFrameWindow());
  });

  it("sendSetup should invoke callback with error if loaded event timed out", (done: DoneFn) => {
    jasmine.clock().install();
    let iframeElement = IFrameElement.create(ENVIRONMENT);

    iframeElement.sendSetup(null, (errorResponse: HostedErrorEntity) => {
      matchError(errorResponse, HostedError.createFailedToInitializeCheckoutError());
      jasmine.clock().uninstall();
      done();
    });

    jasmine.clock().tick(60 * 1000);

  });

  it("sendSetup should invoke callback with error if ready event timed out", (done: DoneFn) => {
    jasmine.clock().install();
    communicationOnSpy.and.callFake((event: string, targetWindow: Window, callback: MessageCallback) => {
      if (event === CommunicationEvent.LOADED) {
        callback(null);
      }
    });

    let iframeElement = IFrameElement.create(ENVIRONMENT);

    iframeElement.sendSetup(null, (errorResponse: HostedErrorEntity) => {
      matchError(errorResponse, HostedError.createFailedToInitializeCheckoutError());
      jasmine.clock().uninstall();
      done();
    });

    jasmine.clock().tick(5500);

  });

  it("show should set proper id and style", () => {
    let iframeElement = IFrameElement.create(ENVIRONMENT);

    iframeElement.show();

    let iframes = document.getElementsByName("atlas-checkout");
    expect(iframes.length).toBe(1);
    expect(iframes[0].style.display).toBe("block");
    expect(iframes[0].id).toBe("atlas-checkout");
  });

  it("hide should hide the checkout iframe", () => {
    let readyOnCalledTimes = 0;
    communicationOnSpy.and.callFake((event: string, target: Window, callback: MessageCallback) => {
      let iframe = <HTMLIFrameElement>document.getElementById(PRELOADED_IFRAME_ID);
      expect(target).toBe(iframe.contentWindow);
      expect(event).toBe(CommunicationEvent.LOADED);
      expect(typeof callback).toBe("function");
      readyOnCalledTimes += 1;
    });

    let iframeElement = IFrameElement.create(ENVIRONMENT);
    isDeviceIosSpy.and.returnValue(false);

    iframeElement.show();
    iframeElement.hide();

    let iframes = document.getElementsByName("atlas-checkout");
    expect(iframes.length).toBe(1);
    expect(readyOnCalledTimes).toBe(1);
  });

  it("hide should invoke iosHelper if device is ios", () => {
    isDeviceIosSpy.and.returnValue(true);
    let resolveIosStylesSpy = spyOn(iosHelper, "resolveIosStyles");
    let appendElementSpy = spyOn(iosHelper, "appendElement");
    let scrollToDefaultPositionSpy = spyOn(iosHelper, "scrollToDefaultPosition");
    let removeBodyStylesSpy = spyOn(iosHelper, "removeBodyStyles");
    let createElementSpy = spyOn(document, "createElement");
    createElementSpy.and.callThrough();

    let iframeElement = IFrameElement.create(ENVIRONMENT);
    iframeElement.show();
    iframeElement.hide();

    expect(createElementSpy).toHaveBeenCalledWith("iframe");
    expect(appendElementSpy).toHaveBeenCalledWith(jasmine.any(HTMLIFrameElement));
    expect(resolveIosStylesSpy).toHaveBeenCalledTimes(1);
    expect(isDeviceIosSpy).toHaveBeenCalledTimes(3);
    expect(scrollToDefaultPositionSpy).toHaveBeenCalledTimes(1);
    expect(removeBodyStylesSpy).toHaveBeenCalledTimes(1);
  });

  it("tokenize should be invoked on TOKENIZE_RESULT event", (done: DoneFn) => {
    let tokenizeMessage = { "token": "SCMd9yeE1jHfozPW" };
    let tokenizeCallback: MessageCallback;
    communicationSubscribeSpy.and.callFake((event: string, targetWindow: Window, callback: MessageCallback) => {
      if (event === CommunicationEvent.TOKENIZE_RESULT) {
        tokenizeCallback = callback;
      }
    });
    let iframeElement = IFrameElement.create(ENVIRONMENT);

    iframeElement.subscribeForTokenizeResult((message: any) => {
      expect(message).toBe(tokenizeMessage);
      done();
    });
    tokenizeCallback(tokenizeMessage);
  });

  it("should set isLoading true when sendSetup is invoked", (done: DoneFn) => {
    communicationOnSpy.and.callFake((event: string, targetWindow: Window, callback: MessageCallback) => {
      if (event === CommunicationEvent.LOADED) {
        callback(null);
      }
    });
    communicationSendSpy.and.callFake((event: string, targetWindow: Window, message: SetupConfigurationMessage) => {
      if (event === CommunicationEvent.CONFIGURATION) {
        let iframe = document.getElementById(PRELOADED_IFRAME_ID);
        expect((<any>iframe).isLoading).toBeTruthy();
        expect(message).toEqual(EXPECTED_CONFIGURATION_MESSAGE);
        done();
      }
    });

    let iframeElement = IFrameElement.create(ENVIRONMENT);

    iframeElement.sendSetup(EXPECTED_CONFIGURATION_MESSAGE, () => {});
  });

  function matchError(actual: any, expected: any) {
    expect(actual.code).toEqual(expected.code);
    expect(actual.detailedMessage).toEqual(expected.detailedMessage);
    expect(actual.displayMessage).toEqual(expected.displayMessage);
  }
});

import { IFrameElement } from 'sdk/iframe-element';
import { VERSION } from 'sdk/meta-info';
import {
  CommunicationEvent, SetupConfigurationMessage,
} from 'common/communication-contract';
import {
  getCommunication, HostedError, HostedErrorEntity, iosHelper, MessageCallback,
} from 'hosted-utils';

describe('[UNIT TEST] IFrame element.', () => {
  const ENVIRONMENT = 'http://localhost:9876/';
  const PRELOADED_IFRAME_ID = 'preloaded-paysafe-checkout';
  const EXPECTED_CONFIGURATION_MESSAGE: SetupConfigurationMessage = {
    apiKey: 'OT-123',
    version: '1.2.0',
    instanceId: 'instance-id-123',
    options: {
      amount: 500,
      currency: 'USD',
      companyName: 'Heavy Metal Ltd.',
      merchantUrl: 'https://example.com',
    },
  };

  let communicationOnSpy: jasmine.Spy;
  let communicationSendSpy: jasmine.Spy;
  let communicationSubscribeSpy: jasmine.Spy;
  let communicationUnsubscribeSpy: jasmine.Spy;
  let isDeviceIosSpy: jasmine.Spy;

  beforeEach(() => {
    communicationSendSpy = spyOn(getCommunication(), 'send');
    communicationOnSpy = spyOn(getCommunication(), 'on');
    communicationSubscribeSpy = spyOn(getCommunication(), 'subscribe');
    communicationUnsubscribeSpy = spyOn(getCommunication(), 'unsubscribeForAllEvents');
    isDeviceIosSpy = spyOn(iosHelper, 'isDeviceIos');
  });

  afterEach(() => {
    const iframe: HTMLElement = document.getElementsByName('paysafe-checkout')[0];
    if (iframe) {
      iframe.parentElement.removeChild(iframe);
    }
  });

  it('create should create preloaded iframe', () => {
    const iframeElement: IFrameElement = IFrameElement.create(ENVIRONMENT);

    const iframe: HTMLIFrameElement = document.getElementById(PRELOADED_IFRAME_ID) as HTMLIFrameElement;
    expect(iframeElement.getIFrameWindow()).toBe(iframe.contentWindow);
    expect(iframe).toBeDefined();
    expect(iframe.name).toBe('paysafe-checkout');
    expect(iframe.src).toBe(`${ENVIRONMENT}checkout/${VERSION}/index.html`);
    expect(iframe.style.display).toBe('none');
    expect(iframe.title).toBe('Secured Payment');
  });

  it('create should call iosHelper appendElement if device is ios', () => {
    const appendElementSpy: jasmine.Spy = spyOn(iosHelper, 'appendElement');
    isDeviceIosSpy.and.returnValue(true);
    IFrameElement.create(ENVIRONMENT);

    expect(appendElementSpy).toHaveBeenCalledWith(jasmine.any(HTMLIFrameElement));
  });

  it('create should return same iframeElement if called with same environment', () => {
    const firstElement: IFrameElement = IFrameElement.create(ENVIRONMENT);
    const secondElement: IFrameElement = IFrameElement.create(ENVIRONMENT);

    expect(firstElement).toBe(secondElement);
  });

  it('create should return new iframeElement if called with different environment', () => {
    const firstElement: IFrameElement = IFrameElement.create(ENVIRONMENT);
    const secondElement: IFrameElement = IFrameElement.create('http://different-environment.url/');

    expect(firstElement).not.toBe(secondElement);
  });

  it('create should unsubscribe for all events for the preloaded Iframe', (done: DoneFn) => {
    const iframeElement: IFrameElement = IFrameElement.create(ENVIRONMENT);
    communicationUnsubscribeSpy.and.callFake((frameReference: Window) => {
      expect(iframeElement.getIFrameWindow()).toEqual(frameReference);
      done();
    });

    IFrameElement.create('http://different-environment.url/');
  });

  it('create should return new iframeElement if the environment is the same but iframe is deleted', () => {
    const firstElement: IFrameElement = IFrameElement.create(ENVIRONMENT);
    const iframe: HTMLElement = document.getElementById(PRELOADED_IFRAME_ID);
    iframe.parentElement.removeChild(iframe);

    const secondElement: IFrameElement = IFrameElement.create(ENVIRONMENT);

    expect(firstElement).not.toBe(secondElement);
  });

  it('create should return new iframeElement if timeout for loading has passed', () => {
    jasmine.clock().install();
    const firstElement: IFrameElement = IFrameElement.create(ENVIRONMENT);
    jasmine.clock().tick(5000);
    const secondElement: IFrameElement = IFrameElement.create('http://different-environment.url/');

    expect(firstElement).not.toBe(secondElement);
    jasmine.clock().uninstall();
  });

  it('create should register for LOADED, TOKENIZE_RESULT, SAVED_CARD_MODIFICATION, events', () => {
    IFrameElement.create(ENVIRONMENT);

    expect(communicationOnSpy).toHaveBeenCalledTimes(1);
    expect(communicationSubscribeSpy).toHaveBeenCalledTimes(2);
    expect(communicationOnSpy).toHaveBeenCalledWith(CommunicationEvent.LOADED, getIframe(PRELOADED_IFRAME_ID),
      jasmine.any(Function));
    expect(communicationSubscribeSpy).toHaveBeenCalledWith(CommunicationEvent.TOKENIZE_RESULT,
      getIframe(PRELOADED_IFRAME_ID), jasmine.any(Function));
    expect(communicationSubscribeSpy).toHaveBeenCalledWith(CommunicationEvent.SAVED_CARD_MODIFICATION,
      getIframe(PRELOADED_IFRAME_ID), jasmine.any(Function));
  });

  it('sendSetup should invoke callback with error if loaded event timed out', (done: DoneFn) => {
    jasmine.clock().install();
    const iframeElement: IFrameElement = IFrameElement.create(ENVIRONMENT);

    iframeElement.sendSetup(null, (errorResponse: HostedErrorEntity) => {
      matchError(errorResponse, HostedError.createFailedToInitializeCheckoutError());
      jasmine.clock().uninstall();
      done();
    });

    jasmine.clock().tick(5000);
  });

  it('sendSetup should invoke callback with error if ready event timed out', (done: DoneFn) => {
    jasmine.clock().install();
    communicationOnSpy.and.callFake((event: string, targetWindow: Window, callback: MessageCallback) => {
      if (event === CommunicationEvent.LOADED) {
        callback(null);
      }
    });

    const iframeElement: IFrameElement = IFrameElement.create(ENVIRONMENT);

    iframeElement.sendSetup(null, (errorResponse: HostedErrorEntity) => {
      matchError(errorResponse, HostedError.createFailedToInitializeCheckoutError());
      jasmine.clock().uninstall();
      done();
    });

    jasmine.clock().tick(5500);
  });

  it('show should set proper id and style', () => {
    const iframeElement: IFrameElement = IFrameElement.create(ENVIRONMENT);

    iframeElement.show();

    const iframes: NodeListOf<HTMLIFrameElement> = document.getElementsByName('paysafe-checkout') as NodeListOf<
      HTMLIFrameElement
    >;
    expect(iframes.length).toBe(1);
    expect(iframes[0].style.display).toBe('block');
    expect(iframes[0].id).toBe('paysafe-checkout');
  });

  it('hide should set properties and register for LOADED event', () => {
    let readyOnCalledTimes = 0;
    communicationOnSpy.and.callFake((event: string, target: Window, callback: MessageCallback) => {
      const iframe: HTMLIFrameElement = document.getElementById(PRELOADED_IFRAME_ID) as HTMLIFrameElement;
      expect(target).toBe(iframe.contentWindow);
      expect(event).toBe(CommunicationEvent.LOADED);
      expect(typeof callback).toBe('function');
      readyOnCalledTimes += 1;
    });

    const iframeElement: IFrameElement = IFrameElement.create(ENVIRONMENT);
    isDeviceIosSpy.and.returnValue(false);

    iframeElement.show();
    iframeElement.hide();

    const iframes: NodeListOf<HTMLIFrameElement> = document.getElementsByName('paysafe-checkout') as NodeListOf<
      HTMLIFrameElement
    >;
    expect(iframes.length).toBe(1);
    expect(iframes[0].style.display).toBe('none');
    expect(iframes[0].id).toBe('preloaded-paysafe-checkout');
    expect(readyOnCalledTimes).toBe(2);
  });

  it('hide should invoke iosHelper if device is ios', () => {
    isDeviceIosSpy.and.returnValue(true);
    const resolveIosStylesSpy: jasmine.Spy = spyOn(iosHelper, 'resolveIosStyles');
    const appendElementSpy: jasmine.Spy = spyOn(iosHelper, 'appendElement');
    const scrollToDefaultPositionSpy: jasmine.Spy = spyOn(iosHelper, 'scrollToDefaultPosition');
    const removeBodyStylesSpy: jasmine.Spy = spyOn(iosHelper, 'removeBodyStyles');
    const createElementSpy: jasmine.Spy = spyOn(document, 'createElement');
    const contentWindowMock = jasmine.createSpyObj('contentWindow', ['focus']);
    createElementSpy.and.callThrough();

    const iframeElement: IFrameElement = IFrameElement.create(ENVIRONMENT);
    spyOn(iframeElement, 'getIFrameWindow').and.returnValue(contentWindowMock);
    iframeElement.show();
    iframeElement.hide();

    expect(createElementSpy).toHaveBeenCalledWith('iframe');
    expect(appendElementSpy).toHaveBeenCalledWith(jasmine.any(HTMLIFrameElement));
    expect(resolveIosStylesSpy).toHaveBeenCalledTimes(1);
    expect(isDeviceIosSpy).toHaveBeenCalledTimes(3);
    expect(scrollToDefaultPositionSpy).toHaveBeenCalledTimes(1);
    expect(removeBodyStylesSpy).toHaveBeenCalledTimes(1);
    expect(contentWindowMock.focus).toHaveBeenCalledTimes(1);
  });

  it('tokenize should be invoked on TOKENIZE_RESULT event', (done: DoneFn) => {
    const tokenizeMessage: any = { token: 'SCMd9yeE1jHfozPW' };
    let tokenizeCallback: MessageCallback;
    communicationSubscribeSpy.and.callFake((event: string, targetWindow: Window, callback: MessageCallback) => {
      if (event === CommunicationEvent.TOKENIZE_RESULT) {
        tokenizeCallback = callback;
      }
    });
    const iframeElement: IFrameElement = IFrameElement.create(ENVIRONMENT);

    iframeElement.subscribeForTokenizeResult((message: any) => {
      expect(message).toBe(tokenizeMessage);
      done();
    });
    tokenizeCallback(tokenizeMessage);
  });

  it('should set isLoading true when sendSetup is invoked', (done: DoneFn) => {
    communicationOnSpy.and.callFake((event: string, targetWindow: Window, callback: MessageCallback) => {
      if (event === CommunicationEvent.LOADED) {
        callback(null);
      }
    });
    communicationSendSpy.and.callFake((event: string, targetWindow: Window, message: SetupConfigurationMessage) => {
      if (event === CommunicationEvent.CONFIGURATION) {
        const iframe: HTMLElement = document.getElementById(PRELOADED_IFRAME_ID);
        expect((iframe as any).isLoading).toBeTruthy();
        expect(message).toEqual(EXPECTED_CONFIGURATION_MESSAGE);
        done();
      }
    });

    const iframeElement: IFrameElement = IFrameElement.create(ENVIRONMENT);

    iframeElement.sendSetup(EXPECTED_CONFIGURATION_MESSAGE, () => { /** Empty function */ });
  });

  it('should remove iframe when removeIframe is invoked', () => {
    const iframeElement: IFrameElement = IFrameElement.create(ENVIRONMENT);
    expect(document.getElementById(PRELOADED_IFRAME_ID)).not.toBeNull();

    iframeElement.removeIframe();
    expect(document.getElementById(PRELOADED_IFRAME_ID)).toBeNull();
  });

  function matchError(actual: any, expected: any): void {
    expect(actual.code).toEqual(expected.code);
    expect(actual.detailedMessage).toEqual(expected.detailedMessage);
    expect(actual.displayMessage).toEqual(expected.displayMessage);
  }
});

function getIframe(PRELOADED_IFRAME_ID: string): any {
  return (document.getElementById(PRELOADED_IFRAME_ID) as HTMLIFrameElement).contentWindow;
}

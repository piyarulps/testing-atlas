import { VERSION } from 'sdk/meta-info';
import {
  CommunicationEvent, SetupConfigurationMessage,
} from 'common/communication-contract';
import {
  getCommunication, HostedError, HostedErrorEntity, iosHelper, MessageCallback,
} from 'hosted-utils';

class IFrameElement {
  private static preloaded: IFrameElement;

  private iframe: HTMLIFrameElement;

  private isLoaded: boolean;

  private hasLoadingTimeoutPassed: boolean;

  private onLoadedCallback: OnReadyCallback;

  private tokenizeCallback: MessageCallback;

  private modifySavedCardCallback: MessageCallback;

  private constructor(environmentUrl: string) {
    this.createIframe(environmentUrl);
    this.listenForLoaded();
    getCommunication().subscribe(CommunicationEvent.TOKENIZE_RESULT, this.iframe.contentWindow, IFrameElement.tokenize);
    getCommunication().subscribe(CommunicationEvent.SAVED_CARD_MODIFICATION, this.iframe.contentWindow,
      IFrameElement.modifySavedCardCallback);
  }

  public static create(environmentUrl: string): IFrameElement {
    const iframeDeleted = !document.getElementById('preloaded-paysafe-checkout');
    if (
      IFrameElement.preloaded
      && (iframeDeleted
        || IFrameElement.preloaded.iframe.src.indexOf(environmentUrl) !== 0
        || IFrameElement.preloaded.hasLoadingTimeoutPassed)
    ) {
      if (!iframeDeleted) {
        getCommunication().unsubscribeForAllEvents(IFrameElement.preloaded.iframe.contentWindow);
        IFrameElement.preloaded.iframe.parentElement.removeChild(IFrameElement.preloaded.iframe);
      }
      IFrameElement.preloaded = undefined;
    }

    if (!IFrameElement.preloaded) {
      IFrameElement.preloaded = new IFrameElement(environmentUrl);
    }
    return IFrameElement.preloaded;
  }

  private static tokenize(message: any): void {
    if (IFrameElement.preloaded.tokenizeCallback) {
      IFrameElement.preloaded.tokenizeCallback(message);
    }
  }

  private static modifySavedCardCallback(message: any): void {
    if (IFrameElement.preloaded.modifySavedCardCallback) {
      IFrameElement.preloaded.modifySavedCardCallback(message);
    }
  }

  public getIFrameWindow(): Window {
    return this.iframe.contentWindow;
  }

  public removeIframe(): void {
    this.iframe.parentNode.removeChild(this.iframe);
  }

  public sendSetup(setupMessage: SetupConfigurationMessage, callback: OnReadyCallback): void {
    (this.iframe as any).isLoading = true;
    const wrappedCallback: OnReadyCallback = (errorResponse: HostedErrorEntity): void => {
      (this.iframe as any).isLoading = false;
      callback(errorResponse);
    };
    if (this.isLoaded) {
      this.sendSetupMessage(setupMessage, wrappedCallback);
    } else {
      this.onLoaded((error: HostedErrorEntity) => {
        if (error) {
          wrappedCallback(error);
        } else {
          this.sendSetupMessage(setupMessage, wrappedCallback);
        }
      });
    }
  }

  public show(): void {
    this.iframe.style.display = 'block';
    this.iframe.id = 'paysafe-checkout';
    if (iosHelper.isDeviceIos()) {
      iosHelper.resolveIosStyles();
    }
    this.getIFrameWindow().focus();
  }

  public hide(): void {
    this.iframe.style.display = 'none';
    this.iframe.id = 'preloaded-paysafe-checkout';
    this.handleIosStyles();
    this.listenForLoaded();
    this.tokenizeCallback = undefined;
    this.modifySavedCardCallback = undefined;
  }

  public subscribeForTokenizeResult(callback: MessageCallback): void {
    this.tokenizeCallback = callback;
  }

  public subscribeForModiifySavedCard(callback: MessageCallback): void {
    this.modifySavedCardCallback = callback;
  }

  private onLoaded(callback: OnReadyCallback): void {
    if (this.isLoaded) {
      callback(null);
    } else if (this.hasLoadingTimeoutPassed) {
      callback(HostedError.createFailedToInitializeCheckoutError());
    } else {
      this.onLoadedCallback = callback;
    }
  }

  private sendSetupMessage(setupMessage: SetupConfigurationMessage, callback: OnReadyCallback): void {
    let isTimeoutCallbackExecuted = false;
    getCommunication().send(
      CommunicationEvent.CONFIGURATION,
      this.getIFrameWindow(),
      setupMessage,
      (error: HostedErrorEntity) => {
        if (!isTimeoutCallbackExecuted) {
          clearTimeout(invokeOnReadyCallback);
          callback(error);
        }
      },
    );

    const invokeOnReadyCallback: NodeJS.Timeout = setTimeout(() => {
      isTimeoutCallbackExecuted = true;
      callback(HostedError.createFailedToInitializeCheckoutError());
    }, 5000);
  }

  private createIframe(environmentUrl: string): void {
    this.iframe = document.createElement('iframe');
    this.iframe.id = 'preloaded-paysafe-checkout';
    this.iframe.name = 'paysafe-checkout';
    this.iframe.title = 'Secured Payment';
    this.iframe.src = `${environmentUrl}checkout/${VERSION}/index.html`;
    this.iframe.style.cssText
      = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; border-width: 0px; z-index: 2147483647;'
      + 'display: none;';
    if (iosHelper.isDeviceIos()) {
      iosHelper.appendElement(this.iframe);
    } else {
      document.body.appendChild(this.iframe);
    }
  }

  private listenForLoaded(): void {
    this.isLoaded = false;
    this.hasLoadingTimeoutPassed = false;
    getCommunication().on(CommunicationEvent.LOADED, this.iframe.contentWindow, () => {
      this.isLoaded = !this.hasLoadingTimeoutPassed;
      if (this.isLoaded && this.onLoadedCallback) {
        this.onLoadedCallback(null);
        this.onLoadedCallback = undefined;
      }
      clearTimeout(invokeOnReadyCallback);
    });
    const invokeOnReadyCallback: NodeJS.Timeout = setTimeout(() => {
      this.hasLoadingTimeoutPassed = !this.isLoaded;
      if (this.hasLoadingTimeoutPassed && this.onLoadedCallback) {
        this.onLoadedCallback(HostedError.createFailedToInitializeCheckoutError());
      }
    }, 5000);
  }

  private handleIosStyles = (): void => {
    if (iosHelper.isDeviceIos()) {
      iosHelper.scrollToDefaultPosition();
      iosHelper.removeBodyStyles();
    }
  };
}

type OnReadyCallback = (errorResponse: HostedErrorEntity) => void;

export { IFrameElement };

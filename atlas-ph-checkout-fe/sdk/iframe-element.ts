import { CommunicationEvent, SetupConfigurationMessage } from "../common/communication-contract";
import {
  getCommunication,
  HostedError,
  HostedErrorEntity,
  iosHelper,
  MessageCallback
  } from "../utils";

class IFrameElement {
  private static preloaded: IFrameElement;
  private static iframeId = "preloaded-atlas-checkout";
  private static iframeName = "atlas-checkout";
  private iframe: HTMLIFrameElement;
  private isLoaded: boolean;
  private hasLoadingTimeoutPassed: boolean;
  private onLoadedCallback: OnReadyCallback;
  private tokenizeCallback: MessageCallback;

  private constructor(environmentUrl: string, skin?: string) {
    this.createIframe(environmentUrl, skin);
    this.listenForLoaded();
    getCommunication().subscribe(CommunicationEvent.TOKENIZE_RESULT, this.iframe.contentWindow, IFrameElement.tokenize);
  }

  public static create(environmentUrl: string, skin?: string): IFrameElement {
    let iframeDeleted = !document.getElementById(IFrameElement.iframeId);
    if (IFrameElement.shouldRemovePreloadedIframe(environmentUrl, skin, iframeDeleted)) {
      !iframeDeleted && IFrameElement.preloaded.iframe.parentElement.removeChild(IFrameElement.preloaded.iframe);
      IFrameElement.preloaded = undefined;
    }
    return (IFrameElement.preloaded || (IFrameElement.preloaded = new IFrameElement(environmentUrl, skin)));
  }

  private static shouldRemovePreloadedIframe(environmentUrl: string, skin: string, iframeDeleted: boolean): boolean {
    return (
      IFrameElement.preloaded &&
      (
        iframeDeleted ||
        IFrameElement.preloaded.hasLoadingTimeoutPassed ||
        IFrameElement.isLoadingNewSkin(environmentUrl, skin)
      )
    );
  }

  public getIFrameWindow(): Window {
    return this.iframe.contentWindow;
  }

  public sendSetup(setupMessage: SetupConfigurationMessage, callback: OnReadyCallback): void {
    (this.iframe as any).isLoading = true;
    let wrappedCallback = (errorResponse: HostedErrorEntity) => {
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
    this.iframe.style.display = "block";
    this.iframe.id = IFrameElement.iframeName;
    if (iosHelper.isDeviceIos()) {
      iosHelper.resolveIosStyles();
    }
  }

  public hide(): void {
    this.iframe.style.display = "none";
    this.iframe.id = "preloaded-atlas-checkout";
    this.handleIosStyles();
    this.tokenizeCallback = undefined;
  }

  public subscribeForTokenizeResult(callback: MessageCallback): void {
    this.tokenizeCallback = callback;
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

  private sendSetupMessage(setupMessage: SetupConfigurationMessage, callback: OnReadyCallback) {
    let isTimeoutCallbackExecuted = false;
    getCommunication().send(CommunicationEvent.CONFIGURATION, this.getIFrameWindow(), setupMessage,
      (error: HostedErrorEntity) => {
        if (!isTimeoutCallbackExecuted) {
          clearTimeout(invokeOnReadyCallback);
          callback(error);
        }
    });

    let invokeOnReadyCallback = setTimeout(() => {
      isTimeoutCallbackExecuted = true;
      callback(HostedError.createFailedToInitializeCheckoutError());
    }, 5000);
  }

  private createIframe(environmentUrl: string, skin?: string): void {
    this.iframe = document.createElement("iframe");
    this.iframe.id = IFrameElement.iframeId;
    this.iframe.name = IFrameElement.iframeName;
    this.iframe.src = IFrameElement.prepareIFrameSrcUrl(environmentUrl, skin);
    this.iframe.style.cssText
        = "position: fixed; top: 0; left: 0; width: 100%; height: 100%; border-width: 0px; z-index: 2147483647;"
        + "display: none;";
    if (iosHelper.isDeviceIos()) {
      iosHelper.appendElement(this.iframe);
    } else {
      document.body.appendChild(this.iframe);
    }
  }

  private static prepareIFrameSrcUrl(environmentUrl: string, skin?: string): string {
    let url;
    environmentUrl = environmentUrl.charAt(environmentUrl.length - 1) === "/" ?
                    environmentUrl.slice(0, environmentUrl.length - 1) : environmentUrl;
    if (skin) {
      url = `${environmentUrl}/checkout/v2/index.html?skin=${skin}`;
    } else {
      url = `${environmentUrl}/checkout/v2/index.html`;
    }
    return url;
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
    let invokeOnReadyCallback = setTimeout(() => {
      this.hasLoadingTimeoutPassed = !this.isLoaded;
      if (this.hasLoadingTimeoutPassed && this.onLoadedCallback) {
        this.onLoadedCallback(HostedError.createFailedToInitializeCheckoutError());
      }
    }, 60 * 1000);
  }

  private handleIosStyles(): void {
    if (iosHelper.isDeviceIos()) {
      iosHelper.scrollToDefaultPosition();
      iosHelper.removeBodyStyles();
    }
  }

  private static tokenize(message: any): void {
    if (IFrameElement.preloaded.tokenizeCallback) {
      IFrameElement.preloaded.tokenizeCallback(message);
    }
  }

  private static isLoadingNewSkin(environmentUrl: string, skin: string) {
    let a = document.createElement("a"), path, iFrameSrc;
    a.href = IFrameElement.preloaded && IFrameElement.preloaded.iframe.src;
    path = `${a.protocol}//${a.hostname}${a.pathname}${a.search}`;
    iFrameSrc = this.prepareIFrameSrcUrl(environmentUrl, skin);
    return iFrameSrc !== path;
  }

}

interface OnReadyCallback {
  (errorResponse: HostedErrorEntity): void;
}

export { IFrameElement };

import { CommunicationEvent } from "../common/communication-contract";
import { getCommunication, HostedError, iosHelper } from "../utils";
class IFrameElement {
    static preloaded;
    static iframeId = "preloaded-atlas-checkout";
    static iframeName = "atlas-checkout";
    iframe;
    isLoaded;
    hasLoadingTimeoutPassed;
    onLoadedCallback;
    tokenizeCallback;
    constructor(environmentUrl, skin) {
        this.createIframe(environmentUrl, skin);
        this.listenForLoaded();
        getCommunication().subscribe(CommunicationEvent.TOKENIZE_RESULT, this.iframe.contentWindow, IFrameElement.tokenize);
    }
    static create(environmentUrl, skin) {
        let iframeDeleted = !document.getElementById(IFrameElement.iframeId);
        if (IFrameElement.shouldRemovePreloadedIframe(environmentUrl, skin, iframeDeleted)) {
            !iframeDeleted && IFrameElement.preloaded.iframe.parentElement.removeChild(IFrameElement.preloaded.iframe);
            IFrameElement.preloaded = undefined;
        }
        return (IFrameElement.preloaded || (IFrameElement.preloaded = new IFrameElement(environmentUrl, skin)));
    }
    static shouldRemovePreloadedIframe(environmentUrl, skin, iframeDeleted) {
        return (IFrameElement.preloaded &&
            (iframeDeleted ||
                IFrameElement.preloaded.hasLoadingTimeoutPassed ||
                IFrameElement.isLoadingNewSkin(environmentUrl, skin)));
    }
    getIFrameWindow() {
        return this.iframe.contentWindow;
    }
    sendSetup(setupMessage, callback) {
        this.iframe.isLoading = true;
        let wrappedCallback = (errorResponse) => {
            this.iframe.isLoading = false;
            callback(errorResponse);
        };
        if (this.isLoaded) {
            this.sendSetupMessage(setupMessage, wrappedCallback);
        }
        else {
            this.onLoaded((error) => {
                if (error) {
                    wrappedCallback(error);
                }
                else {
                    this.sendSetupMessage(setupMessage, wrappedCallback);
                }
            });
        }
    }
    show() {
        this.iframe.style.display = "block";
        this.iframe.id = IFrameElement.iframeName;
        if (iosHelper.isDeviceIos()) {
            iosHelper.resolveIosStyles();
        }
    }
    hide() {
        this.iframe.style.display = "none";
        this.iframe.id = "preloaded-atlas-checkout";
        this.handleIosStyles();
        this.tokenizeCallback = undefined;
    }
    subscribeForTokenizeResult(callback) {
        this.tokenizeCallback = callback;
    }
    onLoaded(callback) {
        if (this.isLoaded) {
            callback(null);
        }
        else if (this.hasLoadingTimeoutPassed) {
            callback(HostedError.createFailedToInitializeCheckoutError());
        }
        else {
            this.onLoadedCallback = callback;
        }
    }
    sendSetupMessage(setupMessage, callback) {
        let isTimeoutCallbackExecuted = false;
        getCommunication().send(CommunicationEvent.CONFIGURATION, this.getIFrameWindow(), setupMessage, (error) => {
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
    createIframe(environmentUrl, skin) {
        this.iframe = document.createElement("iframe");
        this.iframe.id = IFrameElement.iframeId;
        this.iframe.name = IFrameElement.iframeName;
        this.iframe.src = IFrameElement.prepareIFrameSrcUrl(environmentUrl, skin);
        this.iframe.style.cssText
            = "position: fixed; top: 0; left: 0; width: 100%; height: 100%; border-width: 0px; z-index: 2147483647;"
                + "display: none;";
        if (iosHelper.isDeviceIos()) {
            iosHelper.appendElement(this.iframe);
        }
        else {
            document.body.appendChild(this.iframe);
        }
    }
    static prepareIFrameSrcUrl(environmentUrl, skin) {
        let url;
        environmentUrl = environmentUrl.charAt(environmentUrl.length - 1) === "/" ?
            environmentUrl.slice(0, environmentUrl.length - 1) : environmentUrl;
        if (skin) {
            url = `${environmentUrl}/checkout/v2/index.html?skin=${skin}`;
        }
        else {
            url = `${environmentUrl}/checkout/v2/index.html`;
        }
        return url;
    }
    listenForLoaded() {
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
    handleIosStyles() {
        if (iosHelper.isDeviceIos()) {
            iosHelper.scrollToDefaultPosition();
            iosHelper.removeBodyStyles();
        }
    }
    static tokenize(message) {
        if (IFrameElement.preloaded.tokenizeCallback) {
            IFrameElement.preloaded.tokenizeCallback(message);
        }
    }
    static isLoadingNewSkin(environmentUrl, skin) {
        let a = document.createElement("a"), path, iFrameSrc;
        a.href = IFrameElement.preloaded && IFrameElement.preloaded.iframe.src;
        path = `${a.protocol}//${a.hostname}${a.pathname}${a.search}`;
        iFrameSrc = this.prepareIFrameSrcUrl(environmentUrl, skin);
        return iFrameSrc !== path;
    }
}
export { IFrameElement };
//# sourceMappingURL=iframe-element.js.map
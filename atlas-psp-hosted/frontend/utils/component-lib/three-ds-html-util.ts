import { getCommunication } from './communication';
import { HostedError } from './errors/error';
import { iosHelper } from './ios-helper';
import { Style, StyleHelper } from './style-helper';

export type FormDetails = {
  acsUrl: string;
  instanceId: string;
  paReq: string;
  invocationId: string;
  assetUrl: string;
  environmentUrl: string;
  appName: string;
  version: string;
};

export class ThreeDSHtmlUtil {
  private static readonly STYLES: Style = {
    '#paysafe-3ds-overlay': {
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      'z-index': 2147483644,
      'background-color': '#585858',
      opacity: 0.6,
    },
    '#paysafe-3ds-bank-div': {
      background: 'white',
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      margin: '0 auto',
      width: '100%',
      height: '100%',
      'z-index': 2147483645,
      opacity: 1,
    },
    '#paysafe-3ds-bank-iframe': {
      position: 'absolute',
      top: '1%',
      'margin-left': '1%',
      'margin-right': '1%',
      width: '98%',
      height: '98%',
      'border-width': '0px',
      'z-index': 2147483646,
    },
    '#paysafe-3ds-close-button': {
      position: 'absolute',
      'background-color': 'white',
      color: '#585858',
      border: 'solid',
      'border-width': 'thin',
      'border-color': '#585858',
      top: '0px',
      right: '0px',
      padding: '5px',
      margin: '12px 12px 0px 0px',
      outline: 'none',
      'font-size': '24px',
      'line-height': '24px',
      cursor: 'pointer',
      opacity: '0.7',
      'z-index': 2147483647,
    },
    '#paysafe-3ds-close-button:hover': {
      opacity: 1,
      transition: 'opacity 0.2s ease',
      display: 'block',
    },
    '@media (min-width: 801px)': {
      '#paysafe-3ds-bank-div': {
        top: '5%',
        width: '95%',
        height: '90%',
      },
    },
    '@media (min-width: 1025px)': {
      '#paysafe-3ds-bank-div': {
        top: '10%',
        width: '90%',
        height: '80%',
      },
    },
  };

  private static overlay: HTMLDivElement;

  private static bankDiv: HTMLDivElement;

  public static openBankIframeMock(details: FormDetails, callback: Function): Window {
    ThreeDSHtmlUtil.resolveStyles(details.appName);
    return ThreeDSHtmlUtil.load3dSecureIframe(details, callback);
  }

  public static removeThreeDSElements(): void {
    ThreeDSHtmlUtil.overlay.parentElement.removeChild(ThreeDSHtmlUtil.overlay);
    ThreeDSHtmlUtil.bankDiv.parentElement.removeChild(ThreeDSHtmlUtil.bankDiv);
    ThreeDSHtmlUtil.handleIosStyles();
  }

  private static resolveStyles(appName: string): void {
    if (appName === 'paysafe.checkout') {
      ThreeDSHtmlUtil.STYLES['#paysafe-3ds-overlay'] = {};
    }
  }

  private static load3dSecureIframe(details: FormDetails, callback: Function): Window {
    ThreeDSHtmlUtil.overlay = ThreeDSHtmlUtil.createOverlay();

    ThreeDSHtmlUtil.bankDiv = ThreeDSHtmlUtil.createBankDiv();

    const form = ThreeDSHtmlUtil.createForm(details);
    ThreeDSHtmlUtil.overlay.appendChild(form);

    const bankIframe = ThreeDSHtmlUtil.createBankIframe();
    ThreeDSHtmlUtil.bankDiv.appendChild(bankIframe);

    const closeButton = ThreeDSHtmlUtil.createCloseButton(callback, bankIframe);
    ThreeDSHtmlUtil.bankDiv.appendChild(closeButton);

    if (iosHelper.isDeviceIos()) {
      iosHelper.appendElement(ThreeDSHtmlUtil.overlay);
      iosHelper.appendElement(ThreeDSHtmlUtil.bankDiv);
      iosHelper.resolveIosStyles();
    } else {
      document.body.appendChild(ThreeDSHtmlUtil.overlay);
      document.body.appendChild(ThreeDSHtmlUtil.bankDiv);
    }
    StyleHelper.applyStyle(ThreeDSHtmlUtil.STYLES);

    form.submit();

    return bankIframe.contentWindow;
  }

  private static createOverlay(): HTMLDivElement {
    const overlayEl = document.createElement('div');
    overlayEl.id = 'paysafe-3ds-overlay';
    return overlayEl;
  }

  private static createForm(details: FormDetails): HTMLFormElement {
    const formEl = document.createElement('form');
    formEl.id = 'paysafe-3ds-form';
    formEl.target = 'paysafe-3ds-bank-iframe';
    formEl.method = 'post';
    formEl.action = details.acsUrl;

    formEl.appendChild(ThreeDSHtmlUtil.createInput('PaReq', details.paReq));
    formEl.appendChild(
      ThreeDSHtmlUtil.createInput('TermUrl', ThreeDSHtmlUtil.constructTermUrl(details.environmentUrl, details.version)),
    );
    formEl.appendChild(
      ThreeDSHtmlUtil.createInput(
        'MD',
        ThreeDSHtmlUtil.constructMercantFields(details.instanceId, details.invocationId, details.appName),
      ),
    );

    return formEl;
  }

  private static createInput(name: string, value: string): HTMLInputElement {
    const inputEl = document.createElement('input');
    inputEl.type = 'hidden';
    inputEl.name = name;
    inputEl.value = value;
    return inputEl;
  }

  private static createBankDiv(): HTMLDivElement {
    const bankDivEl = document.createElement('div');
    bankDivEl.id = 'paysafe-3ds-bank-div';
    return bankDivEl;
  }

  private static createBankIframe(): HTMLIFrameElement {
    const bankIframeEl = document.createElement('iframe');
    bankIframeEl.id = 'paysafe-3ds-bank-iframe';
    bankIframeEl.name = 'paysafe-3ds-bank-iframe';
    return bankIframeEl;
  }

  private static createCloseButton(callback: Function, bankIframe: HTMLIFrameElement): HTMLDivElement {
    const closeButtonEl = document.createElement('div');
    closeButtonEl.id = 'paysafe-3ds-close-button';
    closeButtonEl.innerHTML = '&#10005';
    closeButtonEl.onclick = (): void => {
      getCommunication().unsubscribeForAllEvents(bankIframe.contentWindow);
      ThreeDSHtmlUtil.removeThreeDSElements();
      callback(HostedError.createAbortedAuthenticationError);
    };
    return closeButtonEl;
  }

  private static constructTermUrl(environmentUrl: string, version: string): string {
    return `${environmentUrl}api/v1/three-d-secure/results/${version}`;
  }

  private static constructMercantFields(instanceId: string, invocationId: string, appName: string): string {
    return `correlationId=${instanceId};invocationId=${invocationId};appName=${appName}`;
  }

  private static handleIosStyles(): void {
    if (iosHelper.isDeviceIos()) {
      iosHelper.scrollToDefaultPosition();
      iosHelper.removeBodyStyles();
    }
  }
}

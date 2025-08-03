import { Injectable } from '@angular/core';
import { LogDetails } from './../../../../utils/component-lib/logger';
import { ATLAS_CHECKOUT } from './../../../../utils/component-lib/utilities';

export const URLS: { [key: string]: string } = {
  GET_CUSTOMER_PROFILE: '/paymenthub/v1/singleusecustomertokens/{customerId}',
  SEARCH_CUSTOMER_PROFILE: '/paymenthub/v1/singleusecustomertokens/search',
  CREATE_PAYMENT_HANDLE: '/paymenthub/v1/paymenthandles',
  GET_PAYMENT_METHODS:
    '/paymenthub/v1/paymentmethods?currencyCode={currencyCode}',
  SINGLE_USE_PAYMENT_HANDLES: '/paymenthub/v1/singleusepaymenthandles',
  FIND_SINGLE_USE_PAYMENT_HANDLE:
    '/paymenthub/v1/singleusepaymenthandles/search',
  GET_PAYMENT_HANDLE_STATUS: '/paymenthub/v1/paymenthandles/{paymentHandleId}',
  GET_THREAT_MATRIX_ORG_ID: '/checkout/api/v1/devicefingerprinting',
  GET_MERCHANT_CONFIGURATION: '/admin/paymenthub/v1/merchantConfiguration',
  FETCH_MERCHANT_CONFIG: '/paymenthub/v1/merchantconfigurations',
  FETCH_WHITELABEL_CONFIG: '/checkout/v2/whitelabel/v1/whitelabelconfigs',
  BIN_LOOKUP: '/checkout/v2/binlookup/'
};

@Injectable()
export class ConfigService {
  URLS = {} as any;
  PAGE_URLS = Object.freeze({
    REDIRECT_SUCCESS: `${this.getUrlPrefix()}/pages/redirect-success.html`,
    REDIRECT_FAILURE: `${this.getUrlPrefix()}/pages/redirect-error.html`,
    REDIRECT_CLOSE: `${this.getUrlPrefix()}/pages/redirect-close.html`
  });
  private apiKey: string;
  private environmentUrl: string;
  private instanceId: string;
  private version: string;
  private simulator: string;
  private liveMode: boolean;
  private layout: string;

  constructor() {}

  setEnvironmentUrl(environmentUrl: string) {
    environmentUrl =
      environmentUrl.charAt(environmentUrl.length - 1) === '/'
        ? environmentUrl.slice(0, environmentUrl.length - 1)
        : environmentUrl;
    this.environmentUrl = environmentUrl;
    Object.keys(URLS).forEach((url) => {
      this.URLS[url] = `${environmentUrl}${URLS[url]}`;
    });
  }

  getEnvironmentUrl() {
    return this.environmentUrl;
  }

  getApiKey() {
    return this.apiKey;
  }

  setApiKey(apiKey: string) {
    this.apiKey = apiKey;
  }

  setInstanceId(instanceId: string) {
    this.instanceId = instanceId;
  }

  setVersion(version: string) {
    this.version = version;
  }

  setSimulator(simulator: string) {
    this.simulator = simulator;
  }

  setLiveMode(liveMode: boolean) {
    this.liveMode = liveMode;
  }

  getSimulator() {
    return this.simulator;
  }

  getLiveMode() {
    return this.liveMode;
  }

  setLayout(layout: string) {
    this.layout = layout;
  }

  getLayout() {
    return this.layout;
  }

  getUrlPrefix(): string {
    let pathName = location.pathname
      .replace('/index.html', '/')
      .replace('//', '/');
    pathName =
      pathName.charAt(pathName.length - 1) === '/'
        ? pathName.slice(0, pathName.length - 1)
        : pathName;
    return `${location.origin}${pathName}`;
  }

  constructLogDetails(): LogDetails {
    return {
      environmentUrl: this.environmentUrl,
      clientInfo: {
        correlationId: this.instanceId,
        apiKey: this.apiKey,
        version: this.version,
        appName: ATLAS_CHECKOUT
      }
    };
  }
}

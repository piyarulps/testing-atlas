import { Injectable } from '@angular/core';
import { forkJoin, of } from 'rxjs';
import { Subject } from 'rxjs';
import { CustomerProfile } from '../../../../sdk/public-api';
import {
  AmountFormatter,
  ATLAS_CHECKOUT,
  ClientInfo,
  DeviceFingerprintingResponse,
  generateGUID,
  HostedError,
  MessageCallback
} from '../../../../utils';
import { GlobalStateService } from '../../services/global-state.service';
import { Translation, TRANSLATIONS } from '../shared/translations';
import {
  DIRECT_DEBIT_FIELDS,
  getAllDirectDebitPaymentMethods
} from '../utils/direct-debit.utils';
import {
  PaymentMethodDetails,
  SalvageConfiguration,
  ShippingDetails,
  ThreeDs
} from './../../../../common/communication-contract';
import { MerchantDescriptor, PayoutConfig } from './../../../../sdk/public-api';
import {
  COLORSET,
  DARK_THEME_DEFAULTS,
  DEFAULT_THEME_DEFAULTS,
  PRIMARYSET,
  SECONDARYSET
} from './../shared/constants';
import {
  AccountInformation,
  BillingAddress,
  CommunicationProvider,
  SetupConfigurationMessage
} from './communication.provider';
import { ConfigService } from './config.service';
import {
  CustomerSavedDetailsService,
  SavedAddress,
  SavedCustomerDetails,
  SavedPaymentHandle
} from './customer-saved-details.service';
import { PaymentMethodsService } from './payment-methods.service';
import { UtilService } from './util.service';
import { WhitelabellingService } from './whitelabelling.service';
import { catchError } from 'rxjs/operators';

const PAYSAFE_LOGO = './assets/images/paysafe-logo.svg';
const CURRENCY_SIGN: { [currency: string]: string } = {
  GBP: String.fromCharCode(163),
  USD: String.fromCharCode(36),
  CAD: String.fromCharCode(36),
  EUR: String.fromCharCode(8364)
};
const INVALID_CREDENTIALS_ERROR_CODE = '5279';

declare const _initThreatMatrix: Function;

@Injectable()
export class SetupConfigProvider {
  threatMatrixInitialized: boolean;
  billingAddress: BillingAddress;
  holderName: string;
  apiKey: string;
  version: string;
  instanceId: string;
  amount: number;
  currency: string;
  companyName: string;
  merchantUrl: string;
  environment: string;
  imageUrl: string = PAYSAFE_LOGO;
  accounts: AccountInformation;
  locale: string;
  buttonColor: string = '#7887E6';
  displayAmount: string = '';
  displayButtonAmount: string = '';
  displayCurrency: string = '';
  translation: Translation = TRANSLATIONS['en_US'];
  paymentMethodsConfig: any = {};
  preferredPaymentMethod: string;
  configurationReceivedSubject = new Subject<void>();
  savedCustomerDetailsSubject = new Subject<void>();
  amountUpdatedSubject = new Subject<void>();
  configurationReceived$ = this.configurationReceivedSubject.asObservable();
  savedCustomerDetails$ = this.savedCustomerDetailsSubject.asObservable();
  amountUpdated$ = this.amountUpdatedSubject.asObservable();
  deviceFingerprintingResponse: DeviceFingerprintingResponse;
  paymentMethodDetails: PaymentMethodDetails;
  paymentMethodHeaders: string;
  customerId: string;
  customer: CustomerProfile;
  customerSavedData: SavedCustomerDetails;
  canEditAmount: boolean;
  merchantRefNum: string;
  merchantDescriptor: MerchantDescriptor;
  payout: boolean;
  payoutConfig: PayoutConfig;
  displayPaymentMethods: string[];
  savedCardsLoadingFailed: boolean;
  selectedPaymentMethod: any;
  salvageConfiguration: SalvageConfiguration;
  threeDs: ThreeDs;
  shippingDetails: ShippingDetails;
  directDebitType: string;
  imageBank: any = {
    footerLogo: 'assets/images/footer-icons/default-theme/powered-by-atlas.svg',
    trustMarkerLogos: [
      'assets/images/footer-icons/default-theme/visa-secure-trustmark.svg',
      'assets/images/footer-icons/default-theme/master-card.svg'
    ],
    savedCardsLogo: 'assets/images/pay-with/default-theme/saved-cards.svg',
    mobNewCardsLogo: 'assets/images/pay-with/default-theme/add-new-card.svg',
    savedAccountsLogo:
      'assets/images/pay-with/default-theme/saved-accounts.svg',
    mobNewAccountLogo:
      'assets/images/pay-with/default-theme/add-new-account.svg',
    brandLogo: {
      url: 'assets/images/header-icons/atlas.svg',
      isToShow: false
    }
  };
  theme: string = '';
  payoutHeading: string = 'Secure Withdrawal';
  paymentHeading: string = 'Secure Payment';
  footerText: string = 'For any queries please email us at support@atlas.com';
  merchantConfiguration: any = {};
  accountConfiguration: any = {};
  private savedPaymentHandlesLoaded: boolean;
  private _savedAddresses: SavedAddress[] = [];
  private savedPaymentHandles: SavedPaymentHandle[] = [];
  private deletedPaymentHandlesIds: string[] = [];
  tradeMarkLogos: any = [];
  cardsList: any;
  set savedAddresses(addresses: any[]) {
    this._savedAddresses = addresses;
  }
  setupOptionsSaved: any = {};
  get savedAddresses() {
    return this.utilService.clone(this._savedAddresses);
  }

  DEFAULT_MERCHANT_CONFIG = {
    maxNoOfSavedCards: 99,
    isAutoSave: false,
    isRemoveDeleteButton: false,
    isAllowOnlySavedCardsForWithdraw: false,
    isDirectRedirect: false,
    checkoutConfiguration: {
      card: {
        blockEditBillingDetails: false
      }
    }
  };
  buttonPrimaryColorConst = '--buttonPrimaryColor';
  buttonPrimaryHoverColorConst = '--buttonPrimaryHoverColor';
  amountBackgroundColorConst = '--amountBackgroundColor';

  constructor(
    private communication: CommunicationProvider,
    private configService: ConfigService,
    private paymentMethodsService: PaymentMethodsService,
    private customerSavedDetailsService: CustomerSavedDetailsService,
    private utilService: UtilService,
    private globalStateService: GlobalStateService,
    private whitelabelService: WhitelabellingService
  ) {
    this.cardsList = this.utilService.cardsList;
    this.registerConfigurationListener();
    communication.sendLoaded();
  }

  private registerConfigurationListener() {
    this.communication.onConfiguration(
      (message: SetupConfigurationMessage, reply: MessageCallback) => {
        this.apiKey = message.apiKey;
        this.version = message.version;
        this.instanceId = message.instanceId;
        let options = message.options;
        this.setupOptionsSaved = options;
        this.amount = options.amount;
        this.currency = options.currency;
        this.environment = options.environmentUrl;
        this.locale = options.locale;
        this.billingAddress = options.billingAddress;
        this.translation = this.locale
          ? TRANSLATIONS[this.locale]
          : TRANSLATIONS['en_US'];
        this.displayAmount = this.constructDisplayAmount(
          this.amount,
          this.currency
        );
        this.displayButtonAmount = this.utilService.addDelimiterToButtonText(
          this.displayAmount
        );
        this.displayCurrency = CURRENCY_SIGN[this.currency]
          ? ''
          : this.currency;
        this.configService.setApiKey(this.apiKey);
        this.configService.setEnvironmentUrl(options.environmentUrl);
        this.configService.setInstanceId(this.instanceId);
        this.configService.setVersion(this.version);
        this.configService.setLiveMode(options.liveMode);
        this.configService.setSimulator(options.simulator);
        this.paymentMethodDetails = options.paymentMethodDetails;
        this.customerId = options.singleUseCustomerToken;
        this.customer = options.customer;
        this.canEditAmount = options.canEditAmount;
        this.merchantRefNum = options.merchantRefNum;
        this.merchantDescriptor = options.merchantDescriptor;
        this.shippingDetails = options.shippingDetails;
        this.threeDs = options.threeDs;
        this.payout = options.payout;
        this.payoutConfig = options.payoutConfig;
        this.displayPaymentMethods = options.displayPaymentMethods;
        this.fetchPaymentMethodsAndMerchantConfiguration(reply);
        this.fetchCustomerDetails();
      }
    );
  }

  /**
   * This ensures that before loading the checkout, both payment methods
   * and merchant configuration have been fetched. If any of them fail,
   * then the checkout is not loaded (expect for a 404 for merchant configuration,
   * in which case it uses a default merchant configuration).
   * So dependent components can be sure that if checkout has been loaded,
   * then merchant configuration as well as payment methods have been retrieved.
   */
  private fetchPaymentMethodsAndMerchantConfiguration(reply: MessageCallback) {
    forkJoin(
      this.paymentMethodsService.fetchPaymentMethods(this.currency),
      this.paymentMethodsService
        .getMerchantConfiguration().pipe(
          catchError((err: any) => {
            if (err.status === 404) {
              return of(this.DEFAULT_MERCHANT_CONFIG);
            } else {
              throw err;
            }
          })
        ),
      this.whitelabelService.getWhitelabellingConfig()
    ).subscribe(
      ([paymentMethods, merchantConfig]) => {
        this.merchantConfiguration = merchantConfig;
        this.handlePaymentMethodsResponse(paymentMethods, reply);
        this.configurationReceivedSubject.next();
        this.setWhitelabellingConfig();
      },
      (error) => {
        if (error.code === INVALID_CREDENTIALS_ERROR_CODE) {
          reply(HostedError.createInvalidApiKeyError());
        } else {
          reply(HostedError.createFailedToInitializeCheckoutError());
        }
      }
    );
  }

  private handlePaymentMethodsResponse(
    data: any,
    reply: MessageCallback
  ): void {
    if (!(data && data.paymentMethods && data.paymentMethods.length)) {
      reply(HostedError.createNoAvailablePaymentMethodsError());
      return;
    }
    this.paymentMethodsConfig.paymentMethods = [];
    this.filterPaymentMethods(data, reply);
    this.setDirectDebitType();
    this.setAccountConfiguration();

    if (!this.paymentMethodsConfig.paymentMethods.length) {
      reply(HostedError.createNoAvailablePaymentMethodsError());
      return;
    }

    if (
      this.merchantConfiguration &&
      this.merchantConfiguration.isUsingSharedApiKey &&
      !this.checkAccountIdsForSharedAPIKey()
    ) {
      reply(HostedError.createMissingAccountIdsForSharedAPIKeyError());
      return;
    }

    reply(null);
  }

  private checkAccountIdsForSharedAPIKey() {
    let accountIdsPresent = true;
    this.paymentMethodsConfig.paymentMethods.forEach((paymentMethod: any) => {
      const accountIdFromMerchant =
        (this.paymentMethodDetails as any)[
          paymentMethod.paymentMethod.toLowerCase()
        ] &&
        (this.paymentMethodDetails as any)[
          paymentMethod.paymentMethod.toLowerCase()
        ].accountId;
      if (!accountIdFromMerchant || !accountIdFromMerchant.length) {
        accountIdsPresent = false;
      }
    });
    return accountIdsPresent;
  }

  private setAccountConfiguration() {
    this.paymentMethodsConfig.paymentMethods.forEach((paymentMethod: any) => {
      if (paymentMethod.paymentMethod === 'CARD') {
        this.accountConfiguration = paymentMethod.accountConfiguration;
      }
    });
  }

  private setDirectDebitType() {
    let allDDPaymentMethods = getAllDirectDebitPaymentMethods();
    let availableDDPaymentMethods: string[] = [];
    this.paymentMethodsConfig.paymentMethods.forEach((paymentMethod: any) => {
      if (allDDPaymentMethods.indexOf(paymentMethod.paymentMethod) !== -1) {
        availableDDPaymentMethods.push(paymentMethod.paymentMethod);
      }
    });
    // for duplicate DD payment methods, don't set any directDebitType
    if (availableDDPaymentMethods.length !== 1) {
      this.directDebitType = undefined;
      return;
    }

    this.paymentMethodsConfig.paymentMethods.forEach((paymentMethod: any) => {
      for (let key in DIRECT_DEBIT_FIELDS) {
        if (key === paymentMethod.paymentMethod) {
          this.directDebitType = key;
          return;
        }
      }
    });
  }

  private checkDuplicateInObject(method: string, inputArray: any) {
    let filtered: any;
    filtered = inputArray.filter((o: any) =>
      Object.keys(o).some(
        (k) =>
          typeof o[k] === 'string' &&
          o[k].toLowerCase() === method.toLowerCase()
      )
    );
    return filtered;
  }

  private filterPaymentMethods(data: any, reply?: MessageCallback) {
    let filteredPaymentMethods: any[] = [];
    data.paymentMethods.forEach((paymentMethod: any) => {
      const accountIdFromMerchant =
        (this.paymentMethodDetails as any)[
          paymentMethod.paymentMethod.toLowerCase()
        ] &&
        (this.paymentMethodDetails as any)[
          paymentMethod.paymentMethod.toLowerCase()
        ].accountId;
      if (
        !accountIdFromMerchant ||
        +paymentMethod.accountId === +accountIdFromMerchant
      ) {
        filteredPaymentMethods.push(paymentMethod);
      }
    });

    if (this.displayPaymentMethods) {
      filteredPaymentMethods.forEach((filteredPaymentMethod) => {
        if (
          this.displayPaymentMethods.indexOf(
            filteredPaymentMethod.paymentMethod.toLowerCase()
          ) > -1
        ) {
          this.paymentMethodsConfig.paymentMethods.push(filteredPaymentMethod);
        }
      });
    } else {
      this.paymentMethodsConfig.paymentMethods = filteredPaymentMethods;
    }
    this.validateMultiplePaymentMethods(filteredPaymentMethods, reply);
    this.validateCardsPaymentMethodThreeDSConfig(filteredPaymentMethods, reply);
  }

  private validateMultiplePaymentMethods(
    filteredPaymentMethods: any,
    reply: MessageCallback
  ) {
    filteredPaymentMethods.forEach((payMeth: any) => {
      let filteredSet = this.checkDuplicateInObject(
        payMeth.paymentMethod,
        filteredPaymentMethods
      );
      const paymentMethod: string = payMeth.paymentMethod.toLowerCase();
      if (filteredSet.length > 1) {
        if (!this.getMatch(filteredSet, paymentMethod)) {
          if (
            !this.displayPaymentMethods ||
            (this.displayPaymentMethods &&
              this.displayPaymentMethods.indexOf(paymentMethod) !== -1)
          ) {
            reply(HostedError.createMultiplePaymentMethodsError());
          }
        }
      }
    });
  }

  private validateCardsPaymentMethodThreeDSConfig(
    filteredPaymentMethods: any,
    reply: MessageCallback
  ) {
    filteredPaymentMethods.forEach((payMeth: any) => {
      if (
        payMeth.paymentMethod.toLowerCase() === 'card' &&
        payMeth.accountConfiguration &&
        payMeth.accountConfiguration.threeDsVersionConfig
      ) {
        const threedConfig =
          payMeth.accountConfiguration.threeDsVersionConfig || {};
        for (const key in threedConfig) {
          if (threedConfig[key] === 'THREE_D_S_TWO') {
            if (
              !this.setupOptionsSaved.threeDs ||
              !this.setupOptionsSaved.threeDs.deviceChannel
            ) {
              reply(HostedError.createInvalidDeviceChannelError());
            }
          }
        }
      }
    });
  }

  private getMatch(filteredSet: any, paymentMethod: any): boolean {
    let match = false;
    filteredSet.forEach((element: any, index: any) => {
      if (
        (this.paymentMethodDetails as any)[paymentMethod] &&
        (this.paymentMethodDetails as any)[paymentMethod].accountId &&
        (this.paymentMethodDetails as any)[paymentMethod].accountId ===
          element.accountId
      ) {
        match = true;
      }
    });
    return match;
  }

  private saveCustomerDetails(customerData: any): void {
    this.customerSavedData = customerData;
    this._savedAddresses = this.customerSavedData.addresses || [];
    this.savedPaymentHandles = this.customerSavedData.paymentHandles || [];
    this.savedCustomerDetailsSubject.next();
  }

  subscribeForConfigurationReceived(callback: () => void): void {
    this.configurationReceivedSubject.asObservable().subscribe(callback);
  }

  subscribeForSavedCustomerDetailsReceived(callback: () => void): void {
    this.savedCustomerDetailsSubject.asObservable().subscribe(callback);
  }

  getClientInfo(): ClientInfo {
    return {
      correlationId: this.instanceId,
      version: this.version,
      invocationId: generateGUID(),
      appName: ATLAS_CHECKOUT
    };
  }

  constructDisplayAmount(amount: number, currency: string): string {
    if (amount) {
      let decimalPlace = AmountFormatter.getDecimalPlaces(currency);
      let displayAmount: any =
        decimalPlace === 0
          ? amount.toString()
          : (amount / Math.pow(10, decimalPlace)).toString();
      displayAmount = this.utilService.addDelimiterToAmount(+displayAmount);
      return (CURRENCY_SIGN[currency] || '') + displayAmount;
    } else {
      return '';
    }
  }

  fetchCustomerDetails() {
    this.customerSavedDetailsService
      .getCustomerDetails(this.customerId)
      .subscribe(
        (customerData) => {
          this.savedPaymentHandlesLoaded = true;
          this.saveCustomerDetails(customerData);
        },
        (error: any) => {
          this.savedCardsLoadingFailed = true;
          this.saveCustomerDetails({ addresses: [], paymentHandles: [] });
        }
      );
  }

  isSavePaymentHandlesLoaded() {
    return this.savedPaymentHandlesLoaded;
  }

  getSavedPaymentHandles() {
    return this.utilService.clone(this.savedPaymentHandles);
  }

  deletePaymentHandle(paymentHandle: any) {
    this.deletedPaymentHandlesIds.push(paymentHandle.id);
    this.globalStateService.setDeletedPaymentHandleIds(
      this.deletedPaymentHandlesIds
    );
    this.savedPaymentHandles = this.savedPaymentHandles.filter(
      (v: any) => v.id !== paymentHandle.id
    );
    this.savedCustomerDetailsSubject.next();
  }

  replacePaymentHandle(paymentHandleId: string, paymentHandle: any) {
    const index = this.savedPaymentHandles.findIndex(
      (v: any) => v.id === paymentHandleId
    );
    if (index === -1) {
      return;
    }
    this.savedPaymentHandles[index] = paymentHandle;
    this.savedPaymentHandles = this.utilService.clone(this.savedPaymentHandles);
    if (paymentHandle.billingDetails) {
      paymentHandle.billingDetailsId = paymentHandle.billingDetails.id;
      this._savedAddresses.push(paymentHandle.billingDetails);
      delete paymentHandle.billingDetails;
    }
    this.savedCustomerDetailsSubject.next();
  }

  initializeThreatMatrix(orgId: string) {
    if (this.threatMatrixInitialized) {
      return;
    }
    _initThreatMatrix(orgId, this.instanceId);
    this.threatMatrixInitialized = true;
  }

  setWhitelabellingConfig() {
    let colors: any;
    let images: any;
    colors = this.whitelabelService.getwhitelabelColors();
    images = this.whitelabelService.getwhitelabelImages();
    const content: any = this.whitelabelService.getwhitelabelContent() || {};
    this.setContent(content);
    for (let key in content) {
      this.paymentHeading =
        key === 'headerTitle' && content[key] !== null
          ? content[key]
          : this.paymentHeading;
      this.footerText =
        key === 'footerSupportText' && content[key] !== null
          ? content[key]
          : this.footerText;
    }
    this.theme = this.whitelabelService.getwhitelabelTheme();
    this.setStyleInBody(colors, this.theme);
    const themeUrl =
      this.whitelabelService.getwhitelabelTheme() === 'dark'
        ? '/dark-theme'
        : '/default-theme';
    let brandLogo = this.getBrandLogo(images, themeUrl);
    this.createImageBank(images, themeUrl, brandLogo);
  }

  getBrandLogo(images: any, themeUrl: any) {
    let brandLogo = {
      url: `assets/images/header-icons${themeUrl}/atlas.svg`,
      isToShow: false
    };
    if (images && images.logo && images.logo !== '') {
      brandLogo.url = images.logo;
      brandLogo.isToShow = true;
    }
    return brandLogo;
  }

  createImageBank(images: any, themeUrl: any, brandLogo: any) {
    this.setFooterLogoInWithdraw(images, themeUrl);
    this.imageBank = {
      footerLogo:
        typeof images.poweredByPaysafeLogo !== 'undefined'
          ? `assets/images/footer-icons${themeUrl}/powered-by-atlas.svg`
          : '',
      trustMarkerLogos: this.tradeMarkLogos,
      savedCardsLogo: `assets/images/pay-with${themeUrl}/saved-cards.svg`,
      mobNewCardsLogo: `assets/images/pay-with${themeUrl}/add-new-card.svg`,
      savedAccountsLogo: `assets/images/pay-with${themeUrl}/saved-accounts.svg`,
      mobNewAccountLogo: `assets/images/pay-with${themeUrl}/add-new-account.svg`,
      brandLogo
    };
  }

  private setLogos(images: any, themeUrl: any) {
    const visaLogo =
      typeof images.visaMarker !== 'undefined'
        ? `assets/images/footer-icons${themeUrl}/visa-secure-trustmark.svg`
        : '';
    const mcLogo =
      typeof images.masterCardMarker !== 'undefined'
        ? `assets/images/footer-icons${themeUrl}/master-card.svg`
        : '';
    return [visaLogo, mcLogo];
  }

  setFooterLogoInWithdraw(images: any, themeUrl: any) {
    const [visaLogo, mcLogo] = this.setLogos(images, themeUrl);
    this.tradeMarkLogos = !this.payout
      ? [visaLogo, mcLogo]
      : this.accountConfiguration && this.accountConfiguration.withdrawalConfig
        ? (this.accountConfiguration.withdrawalConfig['VI'] ||
            this.accountConfiguration.withdrawalConfig['VE']) &&
          (this.accountConfiguration.withdrawalConfig['MC'] ||
            this.accountConfiguration.withdrawalConfig['MD'])
          ? [visaLogo, mcLogo]
          : this.accountConfiguration.withdrawalConfig['MC'] ||
              this.accountConfiguration.withdrawalConfig['MD']
            ? [mcLogo]
            : [visaLogo]
        : [visaLogo];
  }

  setContent(content: any) {
    for (let key in content) {
      this.paymentHeading =
        key === 'headerTitle' && content[key] !== null
          ? content[key]
          : this.paymentHeading;
      this.footerText =
        key === 'footerSupportText' && content[key] !== null
          ? content[key]
          : this.footerText;
    }
  }

  private setStyleInBody(jsonData: any, theme: string) {
    const primarySet = PRIMARYSET;
    const sedondarySet = SECONDARYSET;
    const defaultset = DEFAULT_THEME_DEFAULTS;
    const darkthemeSet = DARK_THEME_DEFAULTS;
    let colorSet = COLORSET;
    if (theme === 'dark') {
      return this.setStyles({ ...jsonData, ...darkthemeSet });
    } else {
      for (const key in colorSet) {
        this.colorComputing(key, colorSet, primarySet, sedondarySet, jsonData);
      }
      return this.setStyles({ ...colorSet, ...defaultset });
    }
  }

  colorComputing(
    key: any,
    colorSet: any,
    primarySet: any,
    sedondarySet: any,
    jsonData: any
  ) {
    if (primarySet.indexOf(key) !== -1) {
      colorSet[key] = jsonData[this.buttonPrimaryColorConst] || '#7887e6';
      if (key === this.amountBackgroundColorConst) {
        colorSet[key] = this.utilService.hexCodeWithOpacity(
          jsonData[this.buttonPrimaryColorConst] || '#7887e6',
          '0.2'
        );
      }
      if (key === this.buttonPrimaryHoverColorConst) {
        colorSet[key] = jsonData[this.buttonPrimaryColorConst];
      }
    }
    if (sedondarySet.indexOf(key) !== -1) {
      colorSet[key] = jsonData['--buttonFontColor'] || '#ffffff';
    }
    if (
      key === '--headerBackgroundColor' ||
      key === '--headerCloseIconColor' ||
      key === '--closeIconColor'
    ) {
      colorSet[key] = jsonData[key] || colorSet[key];
    }
    if (key === '--headerTitleFontColor') {
      colorSet['--headerTextColor'] = jsonData[key];
    }
  }

  setStyles(jsonData: any) {
    const root = document.documentElement;
    const stylesConfig: any = {};
    for (const key in jsonData) {
      stylesConfig[key] = jsonData[key];
      root.style.setProperty(key, jsonData[key]);
    }
    return stylesConfig;
  }
}

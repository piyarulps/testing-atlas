import { CheckoutDetailsResponse } from 'internal/src/app/shared/models/checkout-details-response';
import { CheckoutDetailsService } from 'internal/src/app/shared/services/checkout-details.service';
import { DeviceFingerprintingService } from 'internal/src/app/shared/services/device-fingerprinting.service';
import { Injectable } from '@angular/core';
import { PaymentMethod } from 'internal/src/app/shared/models/payment-method';
import { SavedCard } from 'internal/src/app/shared/models/saved-card';
import { Subject } from 'rxjs';
import {
  AccountInformation,
  BillingAddress,
  CommunicationProvider,
  SetupConfigurationMessage,
  ThreeDSv2Options,
} from 'internal/src/app/shared/providers/communication.provider';
import {
  AmountFormatter,
  BasicValidation,
  ClientInfo,
  DeviceFingerprintingResponse,
  generateGUID,
  HostedError,
  HostedErrorEntity,
  MessageCallback,
  PaymentMethodHeaders,
  PAYSAFE_CHECKOUT,
  ThreeDsV2Config,
} from 'hosted-utils';
import { PaymentMethodDetails, PaymentTokenMetaInfo, ShippingAddress } from 'common/communication-contract';
import { Translation, TRANSLATIONS } from 'internal/src/app/shared/translations';

const DEFAULT_LOCALE = 'en_US';
const PAYSAFE_LOGO = './assets/images/paysafe-logo.svg';
const CURRENCY_SIGN: { [currency: string]: string } = {
  GBP: String.fromCharCode(163),
  USD: String.fromCharCode(36),
  EUR: String.fromCharCode(8364),
};

const ERROR_CODES_MAPPING: { [field: string]: (...args: any[]) => HostedErrorEntity } = {
  5279: HostedError.createInvalidApiKeyError,
  9107: HostedError.createInvalidSingleUseProfileTokenError,
};

@Injectable()
export class SetupConfigProvider {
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

  buttonColor = '#7887E6';

  buttonLabel: string;

  displayAmount = '';

  displayCurrency = '';

  translation: Translation = TRANSLATIONS.en_US;

  paymentMethodsConfig: PaymentMethod[];

  savedCards: SavedCard[];

  threeDSecureV2Details: ThreeDsV2Config;

  preferredPaymentMethod: string;

  configurationReceivedSubject: Subject<void> = new Subject<void>();

  deviceFingerprintingSubject: Subject<DeviceFingerprintingResponse> = new Subject<DeviceFingerprintingResponse>();

  paymentMethodDetails: PaymentMethodDetails;

  paymentMethodHeaders: PaymentMethodHeaders;

  singleUseProfileToken: string;

  showSaveCardCheckboxes: boolean;

  hideAmount = false;

  threeDS: ThreeDSv2Options;

  maskCvv: boolean;

  private billingAddress: BillingAddress;

  private shippingAddress: ShippingAddress;

  private holderName: string;

  private displayPaymentMethods: string[];

  constructor(communication: CommunicationProvider, checkoutDetailsService: CheckoutDetailsService) {
    communication.onConfiguration((message: SetupConfigurationMessage, reply: MessageCallback) => {
      this.apiKey = message.apiKey;
      this.version = message.version;
      this.instanceId = message.instanceId;
      const { options } = message;
      this.amount = options.amount;
      this.currency = options.currency;
      this.companyName = options.companyName;
      this.merchantUrl = options.merchantUrl;
      this.holderName = options.holderName || '';
      this.environment = options.environmentUrl;
      this.imageUrl = options.imageUrl || PAYSAFE_LOGO;
      this.accounts = options.accounts || { CC: undefined };
      this.locale = options.locale || DEFAULT_LOCALE;
      this.billingAddress = options.billingAddress;
      this.shippingAddress = options.shippingAddress as ShippingAddress;
      this.buttonColor = options.buttonColor || this.buttonColor;
      this.buttonLabel = options.buttonLabel || this.buttonLabel;
      this.translation = TRANSLATIONS[this.locale];
      this.displayAmount = this.constructDisplayAmount();
      this.displayCurrency = CURRENCY_SIGN[this.currency] ? '' : this.currency;
      this.preferredPaymentMethod = options.preferredPaymentMethod;
      DeviceFingerprintingService.getDeviceFingerprintingData(
        this.instanceId,
        this.apiKey,
        this.environment,
        this.version,
      ).then((deviceFingerprintingResponse: DeviceFingerprintingResponse) => {
        this.deviceFingerprintingSubject.next(deviceFingerprintingResponse);
      });
      this.paymentMethodDetails = options.paymentMethodDetails;
      this.paymentMethodHeaders = options.paymentMethodHeaders;
      this.displayPaymentMethods = options.displayPaymentMethods;
      this.singleUseProfileToken = options.singleUseProfileToken;
      this.showSaveCardCheckboxes = options.showSaveCardCheckboxes;
      this.hideAmount = options.hideAmount || this.hideAmount;
      this.threeDS = options.threeDS;
      this.maskCvv = !!options.maskCvv;

      checkoutDetailsService
        .getCheckoutDetails(
          this.instanceId,
          this.apiKey,
          this.environment,
          this.currency,
          this.version,
          this.singleUseProfileToken,
          this.threeDS.useThreeDSecureVersion2 ? this.accounts : undefined,
        )
        .then((checkoutDetailsResponse: CheckoutDetailsResponse) => {
          this.savedCards = checkoutDetailsResponse.savedCards;
          this.paymentMethodsConfig = checkoutDetailsResponse.paymentMethods;
          this.threeDSecureV2Details = checkoutDetailsResponse.threeDSecureV2Details;
          if (this.displayPaymentMethods) {
            this.resolveWhichPaymentMethodsToDisplay();
          }
          this.configurationReceivedSubject.next();
          reply(this.validate());
        })
        .catch((error: any) => {
          if (error && ERROR_CODES_MAPPING[error.code]) {
            const func: Function = ERROR_CODES_MAPPING[error.code];
            reply(func(error));
          } else if (error instanceof HostedErrorEntity) {
            reply(error);
          } else {
            reply(HostedError.createFailedToInitializeCheckoutError());
          }
        });
    });

    communication.sendLoaded();
  }

  subscribeForConfigurationReceived(callback: () => void): void {
    this.configurationReceivedSubject.asObservable().subscribe(callback);
  }

  subscribeForDeviceFingerprintingReceived(
    callback: (deviceFingerprintingResponse: DeviceFingerprintingResponse) => void,
  ): void {
    this.deviceFingerprintingSubject.asObservable().subscribe(callback);
  }

  getHolderName(): string {
    return this.holderName;
  }

  getBillingAddress(): BillingAddress {
    if (this.billingAddress === undefined) {
      return undefined;
    }
    return JSON.parse(JSON.stringify(this.billingAddress));
  }

  getShippingAddress(): ShippingAddress {
    if (this.shippingAddress === undefined) {
      return undefined;
    }
    return JSON.parse(JSON.stringify(this.shippingAddress));
  }

  getClientInfo(): ClientInfo {
    return {
      correlationId: this.instanceId,
      version: this.version,
      invocationId: generateGUID(),
      appName: PAYSAFE_CHECKOUT,
    };
  }

  private constructDisplayAmount(): string {
    const decimalPlace: number = AmountFormatter.getDecimalPlaces(this.currency);
    const displayAmount: string = AmountFormatter.formatAmount(this.amount, decimalPlace, this.locale);

    return (CURRENCY_SIGN[this.currency] || '') + displayAmount;
  }

  private validate(): HostedErrorEntity {
    let error: HostedErrorEntity = null;
    const paysafecardIsRequired: PaymentMethod = this.paymentMethodsConfig.find(
      (payment: PaymentMethod) =>
        payment.paymentMethod.toLowerCase() === PaymentTokenMetaInfo.PAYSAFECARD.toLowerCase(),
    );

    if (paysafecardIsRequired && !this.isConsumerIdProvided()) {
      error = HostedError.createInvalidPaysafecardConsumerIdParameterError();
    }

    if (this.threeDS.useThreeDSecureVersion2 && !this.threeDSecureV2Details.merchantEnabled) {
      error = HostedError.createThreeDSecureVersion2NotEnabled();
    }

    return error;
  }

  private isConsumerIdProvided(): boolean {
    return (
      BasicValidation.isProvided(this.paymentMethodDetails)
      && BasicValidation.isProvided(this.paymentMethodDetails.paysafecard)
      && BasicValidation.isProvided(this.paymentMethodDetails.paysafecard.consumerId)
    );
  }

  private resolveWhichPaymentMethodsToDisplay(): void {
    const supportedPaymentMethods: string[] = this.paymentMethodsConfig.map(
      (config: PaymentMethod) =>
        config.paymentMethod,
    );
    if (!this.areDisplayPaymentMethodsValid(supportedPaymentMethods)) {
      throw HostedError.createDisplayPaymentMethodsNotSupportedError(supportedPaymentMethods);
    }

    this.paymentMethodsConfig = this.displayPaymentMethods.map((displayPaymentMethod: string) => {
      for (const paymentMethodConfig of this.paymentMethodsConfig) {
        if (displayPaymentMethod === paymentMethodConfig.paymentMethod) {
          return paymentMethodConfig;
        }
      }
      return undefined;
    });
  }

  private areDisplayPaymentMethodsValid(supportedPaymentMethods: string[]): boolean {
    return this.displayPaymentMethods.every(
      (displayPaymentMethod: string) =>
        supportedPaymentMethods.indexOf(displayPaymentMethod) !== -1,
    );
  }
}

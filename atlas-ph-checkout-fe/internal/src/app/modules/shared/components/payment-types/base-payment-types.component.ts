import { OnDestroy, OnInit, Directive } from '@angular/core';
import { Subscription } from 'rxjs';
import {
  Logger,
  LogMessage,
  LogMessageEntity,
  LogType
} from '../../../../../../../utils';
import { getAllDirectDebitPaymentMethods } from '../../../../utils/direct-debit.utils';
import { processSavedCards } from '../../../../utils/saved-cards.util';
import { GlobalStateService } from './../../../../../services/global-state.service';
import { PAYMENT_METHODS } from './../../../../constants/payment-methods';
import { ConfigService } from './../../../../services/config.service';
import { SavedPaymentHandle } from './../../../../services/customer-saved-details.service';
import {
  EVENT_TYPES,
  EventPayload,
  EventService
} from './../../../../services/event.service';
import { SetupConfigProvider } from './../../../../services/setup-config.provider';
import { UtilService } from './../../../../services/util.service';
import { WhitelabellingService } from './../../../../services/whitelabelling.service';

@Directive()
export abstract class BasePaymentTypesComponent implements OnInit, OnDestroy {
  allPaymentMethods :any;
  paymentMethods: any[] = [];
  selectedPaymentMethod: any = {};
  configSubscription: Subscription;
  eventListener: Subscription;
  savedDetailsSubscription: Subscription;
  isPayOut: boolean;
  heading: string;
  paymentHandle: any;
  allDirectDebitPaymentMethods: string[] = [];
  savedCards: SavedPaymentHandle[] = [];
  savedCardsCount: number;
  showCardOnLeft: boolean = true;
  isDirectRedirect = false;
  paymentMethodsProcessed: boolean = false;
  private paymentScenarioHeading = 'Pay with';
  private creditScenarioHeading = 'Credit to';
  mainHeading: string = 'Select Payment Method!';
  mainMessage: string =
    'Select your preferred payment method from the left menu to enter payment details';
  customPaymentMethods: any = [];

  constructor(
    protected utilService: UtilService,
    protected eventService: EventService,
    protected setupConfigProvider: SetupConfigProvider,
    protected configService: ConfigService,
    protected globalStateService: GlobalStateService,
    protected whitelabellingService: WhitelabellingService
  ) {
    this.allPaymentMethods = this.utilService.clone(PAYMENT_METHODS);
  }

  ngOnInit() {
    this.arrangeHeading();
    this.processAvailableMethods(
      this.setupConfigProvider.paymentMethodsConfig.paymentMethods
    );
    this.orderPaymentMethods();
    this.selectDefaultPaymentMethod();
    this.configSubscription =
      this.setupConfigProvider.configurationReceived$.subscribe((data) => {
        this.arrangeHeading();
        this.processAvailableMethods(
          this.setupConfigProvider.paymentMethodsConfig.paymentMethods
        );
        this.orderPaymentMethods();
        this.selectDefaultPaymentMethod();
      });
    if (this.setupConfigProvider.customerSavedData !== undefined) {
      this.arrangeSavedCards();
    }
    this.savedDetailsSubscription =
      this.setupConfigProvider.savedCustomerDetails$.subscribe(() => {
        this.arrangeSavedCards();
      });
    this.listenForEvents();
  }

  protected arrangeSavedCards(): void {
    const deletedPaymentHandlesIds =
      this.globalStateService.getDeletedPaymentHandleIds();
    this.savedCards = processSavedCards(
      this.setupConfigProvider.getSavedPaymentHandles()
    );
    this.savedCards = this.savedCards.filter(
      (v) => deletedPaymentHandlesIds.indexOf(v.id) === -1
    );
    this.savedCardsCount = this.savedCards.length;
    this.showCardOnLeft = !(
      this.isPayOut &&
      this.savedCardsCount < 1 &&
      this.setupConfigProvider.accountConfiguration &&
      this.setupConfigProvider.accountConfiguration
        .allowOnlySavedCardsForWithdrawl
    );
    this.paymentMethodsProcessed = true;
  }

  private listenForEvents() {
    this.eventListener = this.eventService.listen((event: EventPayload) => {
      if (event.type === EVENT_TYPES.USE_SIGHTLINE_AS_SALVAGE_FLOW) {
        const sightlinePaymentMethod = this.paymentMethods.find(
          (v) => v.id === 'sightline'
        );
        this.selectPaymentMethod(null, sightlinePaymentMethod);
        this.paymentHandle = event.data.message;
      } else if (event.type === EVENT_TYPES.USE_VIPPREFERRED_AS_SALVAGE_FLOW) {
        const vipPreferredPaymentMethod = this.paymentMethods.find(
          (v) => v.id === 'vippreferred'
        );
        this.selectPaymentMethod(null, vipPreferredPaymentMethod);
        this.paymentHandle = event.data.message;
      } else if (event.type === EVENT_TYPES.USE_PAYSAFECASH_AS_SALVAGE_FLOW) {
        const paysafeCashPaymentMethod = this.paymentMethods.find(
          (v) => v.id === 'paysafecash'
        );
        this.selectPaymentMethod(null, paysafeCashPaymentMethod);
        this.paymentHandle = event.data.message;
      } else if (event.type === EVENT_TYPES.USE_PAYSAFECARD_AS_SALVAGE_FLOW) {
        const paysafeCardPaymentMethod = this.paymentMethods.find(
          (v) => v.id === 'paysafecard'
        );
        this.selectPaymentMethod(null, paysafeCardPaymentMethod);
        this.paymentHandle = event.data.message;
      } else if (event.type === EVENT_TYPES.USE_SKRILL_AS_SALVAGE_FLOW) {
        const skrillPaymentMethod = this.paymentMethods.find(
          (v) => v.id === 'skrill'
        );
        this.selectPaymentMethod(null, skrillPaymentMethod);
        this.paymentHandle = event.data.message;
      } else if (event.type === EVENT_TYPES.USE_INSTANTACH_AS_SALVAGE_FLOW) {
        const instantACHPaymentMethod = this.paymentMethods.find(
          (v) => v.id === 'instantach'
        );
        this.selectPaymentMethod(null, instantACHPaymentMethod);
        this.paymentHandle = event.data.message;
      }
    });
  }

  processAvailableMethods(methods: any) {
    const imagesList: any = this.whitelabellingService.getwhitelabelImages();
    let playPlusLogo: any = this.getCoBrandedLogo(imagesList);
    const offers: any = this.whitelabellingService.getwhitelabelOffers();
    this.allDirectDebitPaymentMethods = getAllDirectDebitPaymentMethods();
    methods = methods || [];
    this.paymentMethods = [];
    this.selectedPaymentMethod = {};
    this.customPaymentMethods =
      this.whitelabellingService.getCustomPaymentOptions() || [];
    methods.forEach((method: any) => {
      this.allPaymentMethods.forEach((paymentMethod: any, index: number) => {
        this.getOffers(offers, paymentMethod);
        if (
          method.paymentMethod.toLowerCase() ===
            paymentMethod.id.toLowerCase() &&
          this.setupConfigProvider.currency === method.currency &&
          this.filterInvalidApmConfigurations(method) &&
          this.selectValidPayoutPaymentMethods(method) &&
          this.isPayoutIntegrationTypeCheckout(method)
        ) {
          paymentMethod.order = index;
          this.paymentMethods.push(paymentMethod);
        }
        if (playPlusLogo && paymentMethod.id === 'sightline') {
          paymentMethod.imageDark = paymentMethod.image = playPlusLogo;
        }
        if (
          method.paymentMethod &&
          method.paymentMethod === 'CARD' &&
          paymentMethod.id === 'card'
        ) {
          this.setCardsLogo(method, paymentMethod);
        }
      });
    });

    this.paymentMethods.sort((v1, v2) => v1.order - v2.order);
    if (this.paymentMethods.length === 0) {
      this.mainHeading = 'Oops!';
      const flow = this.isPayOut ? 'withdrawal' : 'deposit';
      this.mainMessage = `Looks like you do not have any payment options available for ${flow}.
         Please contact your merchant for further support or queries.`;
    } else {
      this.mainHeading = 'Select Payment Method!';
      this.mainMessage = `Select your preferred payment method from the left menu to enter payment details`;
    }
  }

  private setCardsLogo(method: any, paymentMethod: any) {
    PAYMENT_METHODS.forEach((pm) => {
      if (
        pm.id === 'card' &&
        method.mccDescription &&
        method.mccDescription === 'ONLY_CREDIT_CARD'
      ) {
        paymentMethod.image =
          'assets/images/pay-with/default-theme/credit-card-logo.svg';
        paymentMethod.imageDark =
          'assets/images/pay-with/dark-theme/credit-w-card-logo';
      } else if (
        pm.id === 'card' &&
        method.mccDescription &&
        method.mccDescription === 'ONLY_DEBIT_CARD'
      ) {
        paymentMethod.image =
          'assets/images/pay-with/default-theme/debit-card-logo.svg';
        paymentMethod.imageDark =
          'assets/images/pay-with/dark-theme/debit-w-card-logo.svg';
      }
    });
  }

  orderPaymentMethods() {
    const displayPaymentMethods =
      this.setupConfigProvider.displayPaymentMethods;
    if (!displayPaymentMethods || !displayPaymentMethods.length) {
      return;
    }
    let orderedPaymentMethods: any[] = [];
    let dpm = Array.from(new Set(displayPaymentMethods));
    dpm.forEach((displayMethod) => {
      for (let method of this.paymentMethods) {
        if (method.id === displayMethod) {
          orderedPaymentMethods.push(method);
        }
      }
    });
    this.paymentMethods = orderedPaymentMethods;
  }

  getCoBrandedLogo(imagesList: any) {
    let logo = undefined;
    if (
      imagesList &&
      imagesList.coBrandedPlayPlusLogo &&
      imagesList.coBrandedPlayPlusLogo !== null
    ) {
      logo = imagesList.coBrandedPlayPlusLogo;
    }
    return logo;
  }

  getOffers(offers: any, paymentMethod: any) {
    if (offers) {
      for (let whitelabelmethod in offers) {
        if (paymentMethod.id.toUpperCase() === whitelabelmethod) {
          paymentMethod['offer'] = offers[whitelabelmethod] || '';
        }
      }
    }
  }

  filterInvalidApmConfigurations(method: any) {
    if (method.paymentMethod.toString().toLowerCase() === 'paysafecard') {
      return this.checkValidPaysafeCardConfiguration();
    } else if (
      method.paymentMethod.toString().toLowerCase() === 'paysafecash'
    ) {
      return this.checkValidPaysafeCashConfiguration();
    } else if (method.paymentMethod.toString().toLowerCase() === 'sightline') {
      return this.checkValidSightlineConfiguration();
    } else if (method.paymentMethod.toString().toLowerCase() === 'instantach') {
      return this.checkValidInstantAchConfiguration();
    } else if (method.paymentMethod.toString().toLowerCase() === 'skrill') {
      return this.checkValidSkrillConfiguration();
    } else if (method.paymentMethod.toString().toLowerCase() === 'neteller') {
      return this.checkValidNetellerConfiguration();
    } else if (method.paymentMethod.toString().toLowerCase() === 'paypal') {
      return this.checkValidPaypalConfiguration();
    }
    return true;
  }

  checkValidPaypalConfiguration() {
    const consumerId =
      this.setupConfigProvider.paymentMethodDetails &&
      this.setupConfigProvider.paymentMethodDetails.paypal &&
      this.setupConfigProvider.paymentMethodDetails.paypal.consumerId;
    if (
      this.setupConfigProvider.payout &&
      (consumerId === null || consumerId === undefined)
    ) {
      Logger.log(
        LogMessage.createInvalidPaypalConfiguration(
          this.setupConfigProvider.paymentMethodDetails
        ),
        this.configService.constructLogDetails()
      );
      return false;
    }
    return true;
  }

  checkValidSkrillConfiguration() {
    const consumerId =
      this.setupConfigProvider.paymentMethodDetails &&
      this.setupConfigProvider.paymentMethodDetails.skrill &&
      this.setupConfigProvider.paymentMethodDetails.skrill.consumerId;
    if (
      this.setupConfigProvider.payout &&
      (consumerId === null || consumerId === undefined)
    ) {
      Logger.log(
        LogMessage.createInvalidSkrillConfiguration(
          this.setupConfigProvider.paymentMethodDetails
        ),
        this.configService.constructLogDetails()
      );
      return false;
    }
    return true;
  }

  checkValidNetellerConfiguration() {
    const consumerId =
      this.setupConfigProvider.paymentMethodDetails &&
      this.setupConfigProvider.paymentMethodDetails.neteller &&
      this.setupConfigProvider.paymentMethodDetails.neteller.consumerId;
    if (
      this.setupConfigProvider.payout &&
      (consumerId === null || consumerId === undefined)
    ) {
      Logger.log(
        LogMessage.createInvalidNetellerConfiguration(
          this.setupConfigProvider.paymentMethodDetails
        ),
        this.configService.constructLogDetails()
      );
      return false;
    }
    return true;
  }

  checkValidPaysafeCardConfiguration() {
    const consumerId =
      this.setupConfigProvider.paymentMethodDetails &&
      this.setupConfigProvider.paymentMethodDetails.paysafecard &&
      this.setupConfigProvider.paymentMethodDetails.paysafecard.consumerId;
    if (consumerId === null || consumerId === undefined) {
      Logger.log(
        LogMessage.createInvalidPaysafeCardConfiguration(
          this.setupConfigProvider.paymentMethodDetails
        ),
        this.configService.constructLogDetails()
      );
      return false;
    }
    return true;
  }

  checkValidPaysafeCashConfiguration() {
    const consumerId =
      this.setupConfigProvider.paymentMethodDetails &&
      this.setupConfigProvider.paymentMethodDetails.paysafecash &&
      this.setupConfigProvider.paymentMethodDetails.paysafecash.consumerId;
    if (consumerId === null || consumerId === undefined) {
      Logger.log(
        LogMessage.createInvalidPaysafeCashConfiguration(
          this.setupConfigProvider.paymentMethodDetails
        ),
        this.configService.constructLogDetails()
      );
      return false;
    }
    return true;
  }

  checkValidSightlineConfiguration() {
    const consumerId =
      this.setupConfigProvider.paymentMethodDetails &&
      this.setupConfigProvider.paymentMethodDetails.sightline &&
      this.setupConfigProvider.paymentMethodDetails.sightline.consumerId;
    if (consumerId === null || consumerId === undefined) {
      Logger.log(
        LogMessage.createInvalidSightlineConfiguration(
          this.setupConfigProvider.paymentMethodDetails
        ),
        this.configService.constructLogDetails()
      );
      return false;
    }
    return true;
  }

  isNullorUndefined(param: any) {
    return !(param && param !== undefined && param !== null);
  }

  checkValidInstantAchConfiguration() {
    const config =
      this.setupConfigProvider.paymentMethodDetails &&
      this.setupConfigProvider.paymentMethodDetails.instantach;
    if (
      this.setupConfigProvider.payout &&
      (config === null || config === undefined)
    ) {
      Logger.log(
        LogMessage.createInvalidInstantAchConfiguration(
          this.setupConfigProvider.paymentMethodDetails
        ),
        this.configService.constructLogDetails()
      );
      return false;
    }
    return true;
  }

  selectValidPayoutPaymentMethods(method: any) {
    if (this.setupConfigProvider.payout) {
      return (
        [
          'card',
          'vippreferred',
          'skrill',
          'sightline',
          'instantach',
          'neteller',
          'ach',
          'eft',
          'paypal'
        ].indexOf(method.paymentMethod.toString().toLowerCase()) > -1
      );
    } else {
      return true;
    }
  }

  isPayoutIntegrationTypeCheckout(method: any) {
    if (
      this.setupConfigProvider.payout &&
      method.accountConfiguration &&
      method.accountConfiguration.payoutIntegrationType &&
      method.accountConfiguration.payoutIntegrationType === 'API'
    ) {
      return false;
    } else {
      return true;
    }
  }

  protected selectPaymentMethod(event: any, payment: any): void {
    if (
      this.selectedPaymentMethod === payment &&
      this.paymentMethods.length > 1
    ) {
      this.selectedPaymentMethod = {};
      return;
    }
    this.paymentHandle = null;
    this.selectedPaymentMethod = payment;
    this.setupConfigProvider.selectedPaymentMethod = this.selectedPaymentMethod;
    Logger.log(
      new LogMessageEntity(LogType.CONVERSION, 'payment method clicked', {
        paymentMethod: payment
      }),
      this.configService.constructLogDetails()
    );
  }

  ngOnDestroy() {
    this.eventListener.unsubscribe();
    this.configSubscription.unsubscribe();
  }

  private arrangeHeading() {
    this.isPayOut = this.setupConfigProvider.payout;
    this.heading = this.isPayOut
      ? this.creditScenarioHeading
      : this.paymentScenarioHeading;
  }

  // select the only payment method in case only one is available
  protected selectDefaultPaymentMethod(): void {
    if (this.paymentMethods.length !== 1) {
      return;
    }
    // set isDirectRedirect if neteller is only payment method
    if (
      this.setupConfigProvider.merchantConfiguration &&
      this.setupConfigProvider.merchantConfiguration.isDirectRedirect &&
      [
        'neteller',
        'skrill',
        'paypal',
        'paysafecash',
        'paysafecard',
        'interac'
      ].indexOf(this.paymentMethods[0].id) !== -1
    ) {
      this.isDirectRedirect = true;
    }
    this.selectPaymentMethod(undefined, this.paymentMethods[0]);
  }
}

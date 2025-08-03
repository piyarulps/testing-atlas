import { OnDestroy, OnInit, Directive } from '@angular/core';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Logger } from '../../../../../../../utils';
import {
  processSavedCards,
  SUPPORTED_CARD_IMAGES
} from '../../../../utils/saved-cards.util';
import {
  LogMessageEntity,
  LogType
} from './../../../../../../../utils/component-lib/log-message';
import { GlobalStateService } from './../../../../../services/global-state.service';
import { ConfigService } from './../../../../services/config.service';
import { SavedPaymentHandle } from './../../../../services/customer-saved-details.service';
import { PaymentFailureService } from './../../../../services/payment-failure.service';
import { SetupConfigProvider } from './../../../../services/setup-config.provider';

@Directive()
export abstract class BaseCreditDebitCardsComponent
  implements OnInit, OnDestroy
{
  savedCards: SavedPaymentHandle[] = [];
  savedCardsCount = -1;
  views: { [key: string]: boolean } = {
    savedCards: false,
    newCard: false
  };
  savedDetailsSubscription: Subscription;
  loaderEnabled: boolean;
  savedCardsLoadingFailed: boolean;
  isPayOut: boolean;
  noSavedCardsAndAdd: boolean = false;
  showAddCards: boolean = false;
  isMobileLayout: boolean;
  isShowBinWarning = false;
  isshowAllowedCardsWarning = false;
  cardTypeWarning: string;
  noDebitCardForWithdrawal: boolean;
  supportedCards: any;
  cardsList: any = [];
  noAccountConfig = false;
  supportedCardsList = SUPPORTED_CARD_IMAGES;
  supportedConfig: any = [];

  constructor(
    protected globalStateService: GlobalStateService,
    public setupConfigProvider: SetupConfigProvider,
    protected configService: ConfigService,
    protected paymentFailureService: PaymentFailureService,
    protected router: Router
  ) {}

  ngOnInit() {
    this.cardsList = this.setupConfigProvider.cardsList;
    this.loaderEnabled = true;
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
    this.isPayOut = this.setupConfigProvider.payout;
    this.arrangeSavedCards();
    this.savedDetailsSubscription =
      this.setupConfigProvider.savedCustomerDetails$.subscribe(() => {
        this.arrangeSavedCards();
      });
  }

  arrangeSavedCards() {
    const deletedPaymentHandlesIds =
      this.globalStateService.getDeletedPaymentHandleIds();
    this.savedCardsLoadingFailed =
      this.setupConfigProvider.savedCardsLoadingFailed;
    this.savedCards = processSavedCards(
      this.setupConfigProvider.getSavedPaymentHandles()
    );
    this.savedCards = this.savedCards.filter(
      (v) => deletedPaymentHandlesIds.indexOf(v.id) === -1
    );
    this.setWithdrawalCards();
    this.savedCardsCount = this.savedCards.length;

    if (
      this.isPayOut &&
      this.setupConfigProvider.accountConfiguration &&
      this.setupConfigProvider.accountConfiguration
        .allowOnlySavedDebitCardForWithdrawl
    ) {
      this.savedCards = this.savedCards.filter(
        (savedPaymentHandle) =>
          savedPaymentHandle &&
          savedPaymentHandle.card &&
          savedPaymentHandle.card.cardCategory === 'DEBIT'
      );

      this.savedCardsCount = this.savedCards.length;
      this.noDebitCardForWithdrawal = this.savedCardsCount === 0;
    }
    this.toggleView(this.savedCards.length === 0 ? 'newCard' : 'savedCards');
    this.loaderEnabled = false;

    if (
      this.setupConfigProvider.merchantConfiguration &&
      this.setupConfigProvider.accountConfiguration
    ) {
      if (
        this.savedCardsCount === 0 &&
        this.isPayOut &&
        this.setupConfigProvider.accountConfiguration
          .allowOnlySavedCardsForWithdrawl
      ) {
        this.noSavedCardsAndAdd = true;
      }
      this.showAddCards = this.isPayOut
        ? this.setupConfigProvider.accountConfiguration
            .allowOnlySavedCardsForWithdrawl
          ? false
          : this.savedCardsCount <
            this.setupConfigProvider.merchantConfiguration.maxNoOfSavedCards
        : this.savedCardsCount <
          this.setupConfigProvider.merchantConfiguration.maxNoOfSavedCards;
    } else {
      this.showAddCards = false;
    }
  }

  toggleView(toggledView: string) {
    Object.keys(this.views).forEach((view) => {
      if (view === toggledView) {
        this.views[view] = !this.views[view];
      } else {
        this.views[view] = view === toggledView;
        if (toggledView === 'newCard') {
          setTimeout(() => {
            if (
              this.savedCardsCount > 0 &&
              document.getElementById('add-new-card')
            ) {
              document.getElementById('add-new-card').scrollIntoView();
            }
          }, 600);
        }
      }
    });
    this.isShowBinWarning = false;

    Logger.log(
      new LogMessageEntity(LogType.CONVERSION, 'card view toggled', {
        view: toggledView
      }),
      this.configService.constructLogDetails()
    );
  }

  showBinWarning(isShowBinWarning: boolean) {
    this.isShowBinWarning = isShowBinWarning;
  }

  showAllowedCardsWarning(isshowAllowedCardsWarning: boolean) {
    this.isshowAllowedCardsWarning = isshowAllowedCardsWarning;
  }

  showSupportedCards(supportedCards: any) {
    this.supportedCards = supportedCards;
  }

  showCardTypeWarning(cardTypeWarning: string) {
    this.cardTypeWarning = cardTypeWarning;
  }

  ngOnDestroy() {
    this.savedDetailsSubscription.unsubscribe();
  }

  private getSavedCardsFiltered(
    savedCardsFiltered: any,
    withdrawConfig: any,
    key: any
  ) {
    if (withdrawConfig[key] !== 'BOTH') {
      savedCardsFiltered = savedCardsFiltered.concat(
        this.savedCards.filter((v) => {
          let cardType = '';
          try {
            cardType = v.card.cardType.replace(/ /g, '').toLocaleLowerCase();
            return (
              cardType &&
              this.cardsList[cardType] &&
              this.cardsList[cardType].code === key.toString() &&
              v.card.cardCategory === withdrawConfig[key]
            );
          } catch (err) {
            return false;
          }
        })
      );
    } else {
      savedCardsFiltered = savedCardsFiltered.concat(
        this.savedCards.filter((v) => {
          let cardType = '';
          try {
            cardType = v.card.cardType.replace(/ /g, '').toLocaleLowerCase();
            return (
              cardType &&
              this.cardsList[cardType] &&
              this.cardsList[cardType].code === key.toString() &&
              (v.card.cardCategory === 'CREDIT' ||
                v.card.cardCategory === 'DEBIT')
            );
          } catch (err) {
            return false;
          }
        })
      );
    }
    return savedCardsFiltered;
  }

  private getSavedCardsFilteredPayments(
    savedCardsFiltered: any,
    threedsconfig: any,
    key: any
  ) {
    if (threedsconfig[key]) {
      savedCardsFiltered = savedCardsFiltered.concat(
        this.savedCards.filter((v) => {
          let cardType = '';
          try {
            cardType = v.card.cardType.replace(/ /g, '').toLocaleLowerCase();
            return (
              cardType &&
              this.cardsList[cardType] &&
              this.cardsList[cardType].code === key.toString()
            );
          } catch (err) {
            return false;
          }
        })
      );
    }
    return savedCardsFiltered;
  }

  private setWithdrawalCards() {
    this.supportedConfig = [];
    if (this.setupConfigProvider.payout) {
      let savedCardsFiltered: any = [];
      let withdrawConfig =
        this.setupConfigProvider.accountConfiguration.withdrawalConfig;
      if (withdrawConfig && Object.keys(withdrawConfig).length) {
        for (let key in withdrawConfig) {
          savedCardsFiltered = this.getSavedCardsFiltered(
            savedCardsFiltered,
            withdrawConfig,
            key
          );
          this.supportedConfig.push(this.supportedCardsList[key]);
        }
      } else {
        savedCardsFiltered = savedCardsFiltered.concat(
          this.savedCards.filter((v) => {
            let cardType = '';
            try {
              cardType = v.card.cardType.replace(/ /g, '').toLocaleLowerCase();
              return (
                cardType &&
                this.cardsList[cardType] &&
                this.cardsList[cardType].code === 'VI' &&
                v.card.cardCategory === 'DEBIT'
              );
            } catch (err) {
              return false;
            }
          })
        );
      }
      this.savedCards = savedCardsFiltered;
    } else {
      this.setDepositCards();
    }
  }

  private setDepositCards() {
    let savedCardsFiltered: any = [];
    if (!this.setupConfigProvider.accountConfiguration) {
      this.noAccountConfig = true;
    }
    let threedsconfig =
      this.setupConfigProvider.accountConfiguration &&
      this.setupConfigProvider.accountConfiguration.threeDsVersionConfig
        ? this.setupConfigProvider.accountConfiguration.threeDsVersionConfig
        : null;
    if (threedsconfig && Object.keys(threedsconfig).length) {
      for (let key in threedsconfig) {
        savedCardsFiltered = this.getSavedCardsFilteredPayments(
          savedCardsFiltered,
          threedsconfig,
          key
        );
        this.supportedConfig.push(this.supportedCardsList[key]);
      }
    }
    this.savedCards = savedCardsFiltered;
  }
}

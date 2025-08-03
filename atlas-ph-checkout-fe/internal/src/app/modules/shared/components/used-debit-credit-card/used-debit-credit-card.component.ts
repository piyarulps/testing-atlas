import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';

import { CommunicationProvider } from '../../../../services/communication.provider';
import {
  PAYMENT_HANDLE_ACTION_TYPES,
  PaymentHandleService
} from '../../../../services/payment-handle.service';
import { RedirectionHandlerService } from '../../../../services/redirection-handler.service';
import { UtilService } from '../../../../services/util.service';
import { AddressService } from './../../../../services/address.service';
import { ConfigService } from './../../../../services/config.service';
import {
  SavedAddress,
  SavedPaymentHandle
} from './../../../../services/customer-saved-details.service';
import {
  EVENT_TYPES,
  EventData,
  EventService
} from './../../../../services/event.service';
import { PaymentFailureService } from './../../../../services/payment-failure.service';
import { SetupConfigProvider } from './../../../../services/setup-config.provider';

@Component({
  selector: 'app-used-credit-debit-cards',
  templateUrl: './used-debit-credit-card.component.html',
  styleUrls: ['./used-debit-credit-card.component.scss']
})
export class UsedDebitCreditCardComponent implements OnInit {
  @Input() savedCards: SavedPaymentHandle[] = [];

  isMobileLayout: boolean;
  selectedCard: SavedPaymentHandle;
  cardToBeDeleted: SavedPaymentHandle;
  cardBeingEdited: SavedPaymentHandle;
  visibleCards: SavedPaymentHandle[] = [];
  selectedAddress: any;
  savedCardForm: FormGroup;
  showDeleteCardPopup: boolean;
  startIndexOfPage = 0;
  pageSize = 3;
  merchantConfig: any = {};
  accountConfig: any = {};
  isPayOut: boolean;
  cvvMask: Array<any> = this.prepareMask(4);
  cardsList: any ;
  paymentInProgress: boolean;

  constructor(
    private fb: FormBuilder,
    public paymentHandleService: PaymentHandleService,
    private utilService: UtilService,
    private communicationProvider: CommunicationProvider,
    private redirectionHandlerService: RedirectionHandlerService,
    public setupConfigProvider: SetupConfigProvider,
    private eventService: EventService,
    public addressService: AddressService,
    private router: Router,
    private configService: ConfigService,
    private paymentFailureService: PaymentFailureService
  ) {
    this.cardsList = this.utilService.cardsList;
  }

  ngOnInit() {
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
    this.buildCardsForm();
    this.showCards();
    this.isPayOut = this.setupConfigProvider.payout;
    this.merchantConfig = this.setupConfigProvider.merchantConfiguration;
    this.accountConfig = this.setupConfigProvider.accountConfiguration;
  }

  ngOnChanges(changes: SimpleChanges) {
    this.showCards();
    const selectedCard = this.visibleCards.find((v: any) => {
      return (
        v.paymentHandleTokenFrom ===
        (this.selectedCard && this.selectedCard.paymentHandleToken)
      );
    });
    if (this.selectedCard && selectedCard) {
      this.selectCard(selectedCard);
    }
  }

  private showCards() {
    this.populateVisibleCards();
    this.assignCardExpiryStatus();
  }

  private assignCardExpiryStatus() {
    this.visibleCards.forEach((card) => {
      const date = new Date();
      const month = date.getMonth() + 1;
      const year = date.getFullYear();
      const cardYear = parseInt(card.card.cardExpiry.year, 10);
      const cardMonth = parseInt(card.card.cardExpiry.month, 10);
      if (cardYear < year) {
        card.expired = true;
      } else if (cardYear === year && cardMonth < month) {
        card.expired = true;
      }
    });
  }

  nextPage() {
    if (this.startIndexOfPage + this.pageSize > this.savedCards.length) {
      return;
    }
    this.startIndexOfPage += this.pageSize;
    this.showCards();
  }

  prevPage() {
    if (this.startIndexOfPage < 0) {
      return;
    }
    this.startIndexOfPage -= this.pageSize;
    this.showCards();
  }

  canShowNextPageLink() {
    return this.startIndexOfPage + this.pageSize < this.savedCards.length;
  }

  canShowPrevPageLink() {
    return this.startIndexOfPage;
  }

  populateVisibleCards() {
    this.visibleCards = this.savedCards.slice(
      this.startIndexOfPage,
      this.pageSize + this.startIndexOfPage
    );
  }

  selectCard(savedCard: any) {
    this.selectedCard = savedCard;
    if (this.selectedCard.billingDetailsId) {
      this.selectedAddress = this.setupConfigProvider.savedAddresses.find(
        (address: SavedAddress) => {
          return this.selectedCard.billingDetailsId === address.id;
        }
      );
    } else {
      this.selectedAddress = this.selectedCard.billingDetails;
    }
    this.savedCardForm.reset();
    this.paymentHandleService.setSelectedCard(
      this.getSelectedCard(this.selectedCard.card.cardType)
    );
  }

  getSelectedCard(cardType: any) {
    let type = cardType.toLowerCase() || '';
    type = type ? type.replace(' ', '') : type;
    if (type !== '' && this.cardsList && this.cardsList[type]) {
      return this.cardsList[type];
    } else {
      return {};
    }
  }

  buildCardsForm() {
    this.savedCardForm = this.fb.group({
      cvv: [
        '',
        [
          Validators.required,
          Validators.pattern('[0-9]*'),
          this.minValueValidation(3),
          this.maxLengthValidation(4)
        ]
      ]
    });
  }

  private minValueValidation(length: number) {
    return function (control: FormControl) {
      let value = control.value || '';
      value = value.toString().trim();
      if (value.length < length) {
        return {
          minlength: {
            requiredLength: length
          }
        };
      }
    };
  }

  private maxLengthValidation(length: number) {
    return function (control: FormControl) {
      let value = control.value || '';
      value = value.toString().trim();
      if (value.length > length) {
        return {
          maxlength: {
            requiredLength: length
          }
        };
      }
    };
  }

  editCard(card: any) {
    this.cardBeingEdited = card;
  }

  showDeleteCardConfirmation(card: any) {
    this.utilService.wkFix(false);
    this.cardToBeDeleted = card;
  }

  deleteCard() {
    const paymentHandleToken = this.cardToBeDeleted.paymentHandleToken;
    this.eventService.emit({
      type: EVENT_TYPES.SHOW_LOADER,
      data: null
    });
    this.paymentHandleService
      .deleteSavedPaymentHandle(paymentHandleToken, 'CARD')
      .subscribe(
        (res) => {
          this.setupConfigProvider.deletePaymentHandle(this.cardToBeDeleted);
          this.utilService.wkFix(true);
          this.cardToBeDeleted = null;
          this.eventService.emit({
            type: EVENT_TYPES.HIDE_LOADER,
            data: null
          });
        },
        (err) => {
          this.eventService.emit({
            type: EVENT_TYPES.HIDE_LOADER,
            data: null
          });
          this.utilService.wkFix(true);
          this.cardToBeDeleted = null;
          if (err.status === 0) {
            return;
          }
          this.utilService.handleErrors(new Error('MESSAGES.API_ERROR'));
        }
      );
  }

  getcardsModel() {
    let cardsModel: any = { cvv: this.savedCardForm.value.cvv };
    const cardNameObj = this.getSelectedCard(this.selectedCard.card.cardType);
    if (
      this.selectedCard.card &&
      this.selectedCard.card.cardBin &&
      this.selectedCard.card.cardType
    ) {
      cardsModel['cardBin'] = this.selectedCard.card.cardBin;
      cardsModel['cardType'] =
        cardNameObj &&
        typeof cardNameObj === 'object' &&
        Object.keys(cardNameObj).indexOf('code') !== -1
          ? cardNameObj.code
          : '';
    }
    return cardsModel;
  }

  pay() {
    if (
      this.savedCardForm.invalid ||
      !this.paymentHandleService.isValidAmount
    ) {
      this.utilService.markControlsAsDirty(this.savedCardForm);
      return;
    }
    const payload = {
      paymentHandleTokenFrom: this.selectedCard.paymentHandleToken,
      paymentType: 'CARD',
      card: this.getcardsModel(),
      billingDetails: null as any
    };
    this.paymentInProgress = true;
    payload.billingDetails = this.selectedCard.billingDetailsId
      ? {
          id: this.selectedCard.billingDetailsId
        }
      : this.selectedCard.billingDetails;
    this.paymentHandleService
      .createPaymentHandleFromSavedPaymentHandle(payload)
      .subscribe(
        (res) => {
          this.handlePaymentHandleResponse(res);
        },
        (err) => {
          this.handlePaymentHandleFailure(err);
        }
      );
  }

  handlePaymentHandleResponse(resp: any) {
    const eventData: EventData = {
      paymentType: 'CARDS',
      details: '',
      heading: 'Waiting for Response...',
      message:
        'Do not press back / refresh button until you get confirmation from payment page.'
    };
    if (resp.action === PAYMENT_HANDLE_ACTION_TYPES.NONE) {
      this.communicationProvider.sendPaymentHandlePayable(null, resp);
    } else if (resp.action === PAYMENT_HANDLE_ACTION_TYPES.REDIRECT) {
      this.redirectionHandlerService.handleRedirectFlow(
        resp,
        () => {
          this.communicationProvider.sendPaymentHandlePayable(null, resp);
        },
        () => {
          this.onHandleFailure();
        },
        eventData,
        true,
        true
      );
    }
  }

  onHandleFailure() {
    this.paymentInProgress = false;
  }

  handlePaymentHandleFailure(error: any) {
    if (error.status === 0) {
      return;
    }
    this.paymentInProgress = false;
    this.paymentFailureService.heading = 'Payment Failed!';
    this.paymentFailureService.message =
      'We are facing technical difficulties at the moment. ' +
      'Please try again after some time.';
    const url = this.isMobileLayout ? `/mobile/failure` : `/desktop/failure`;
    this.router.navigate([url]);
    this.onHandleFailure();
  }

  closeEditCard() {
    this.cardBeingEdited = null;
  }

  getExpiryDate(savedCard: any) {
    let year = `${savedCard.card.cardExpiry.year % 2000}`;
    let month = `${savedCard.card.cardExpiry.month}`;
    month = month.length === 1 ? `0${month}` : month;
    return `${month}/${year}`;
  }

  private prepareMask(size: number): Array<any> {
    const mask = new Array<any>();
    for (let index = 0; index < size; ++index) {
      mask.push(/\d/);
    }
    return mask;
  }
}

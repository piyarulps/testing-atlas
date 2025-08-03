import { Component, EventEmitter, OnInit, Output } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Subject, of } from 'rxjs';
import { FormatterFactory } from '../../../../../../../utils';
import { ConfigService } from '../../../../services/config.service';
import { PaymentFailureService } from '../../../../services/payment-failure.service';
import {
  PAYMENT_HANDLE_ACTION_TYPES,
  PaymentHandleService
} from '../../../../services/payment-handle.service';
import { PaymentMethodsService } from '../../../../services/payment-methods.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { UtilService } from '../../../../services/util.service';
import { CardBrandUtil } from '../../../../utils/card-brand.util';
import { CardInputErrorUtil } from '../../../../utils/input-error.util';
import { CardValidator } from '../../../../validators/card-validator';
import { CommunicationProvider } from './../../../../services/communication.provider';
import {
  EVENT_TYPES,
  EventData,
  EventService
} from './../../../../services/event.service';
import { RedirectionHandlerService } from './../../../../services/redirection-handler.service';
import { catchError, debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-add-new-credit-debit-card',
  templateUrl: './add-new-credit-debit-card.component.html',
  styleUrls: ['./add-new-credit-debit-card.component.scss']
})
export class AddNewCreditDebitCardComponent implements OnInit {
  @Output()
  showBinWarning: EventEmitter<boolean> = new EventEmitter();

  @Output()
  showAllowedCardsWarning: EventEmitter<boolean> = new EventEmitter();

  @Output()
  showSupportedCards: EventEmitter<any> = new EventEmitter();

  @Output()
  showCardTypeWarning: EventEmitter<boolean> = new EventEmitter();

  cardsForm: FormGroup;
  defaultCard = {
    name: 'default',
    src: ''
  };
  selectedCard = this.defaultCard;
  cards: any ;
  address: any;
  cardPipe: Function;
  cardMask: Array<any>;
  isMobileLayout: boolean;
  paymentInProgress: boolean;
  payButtonClicked = false;
  showYearErrorMessage: boolean = false;
  errorMsg: string;
  salvageFlowEnabled = true;
  merchantConfig: any;
  accountConfig: any;
  previousBinValueUsed: string;
  mcc: string;
  isShowBinWarning = false;
  isshowAllowedCardsWarning = false;
  previousBinWarningStatus = false;
  binLookupRequest$ = new Subject();
  currentCardEntered$ = new Subject();
  cvvMask: Array<any> = this.prepareCvvMask(4);
  showOverlay = false;
  overlayContentUrl: any = '';
  supportedCards: any = [];

  constructor(
    private fb: FormBuilder,
    public paymentHandleService: PaymentHandleService,
    public setupConfigProvider: SetupConfigProvider,
    private utilService: UtilService,
    private router: Router,
    private configService: ConfigService,
    private paymentFailureService: PaymentFailureService,
    private eventService: EventService,
    private paymentMethodsService: PaymentMethodsService,
    public translate: TranslateService,
    private communicationProvider: CommunicationProvider,
    private redirectionHandlerService: RedirectionHandlerService
  ) {
    this.cards = this.utilService.cardsList;
    this.cardPipe = this.pipeCard();
    this.cardMask = this.prepareMask(20);
    this.translate.use(
      this.utilService.validateLanguage(this.setupConfigProvider.locale)
    );
  }

  ngOnInit() {
    this.merchantConfig = this.setupConfigProvider.merchantConfiguration;
    this.accountConfig = this.setupConfigProvider.accountConfiguration;
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
    this.buildCardsForm();
    this.setMccForCard();
    this.addBinLookupSubscription();
    this.allowValidCardsAsPerSchema();
  }

  setMccForCard() {
    this.mcc =
      this.setupConfigProvider.paymentMethodsConfig.paymentMethods.find(
        (el: any) => el.paymentMethod === 'CARD'
      ).mcc;
  }

  buildCardsForm() {
    this.cardsForm = this.fb.group({
      cardNumber: [
        '',
        [
          Validators.required,
          this.minValueValidation(12),
          this.maxLengthValidation(19),
          Validators.pattern('[0-9 ]*'),
          CardValidator.checkCardLuhnAlgorithm
        ]
      ],
      cardHolderName: [
        '',
        [
          Validators.required,
          Validators.maxLength(40),
          Validators.pattern('[a-zA-Z ]*')
        ]
      ],
      expiryDate: ['', [Validators.required, CardValidator.expiryDateValid]],
      cvv: [
        '',
        [
          Validators.required,
          this.minValueValidation(3),
          this.maxLengthValidation(4),
          Validators.pattern('[0-9]*')
        ]
      ],
      saveCardDetails:
        this.accountConfig &&
        this.accountConfig.autoSave &&
        !this.setupConfigProvider.payout
          ? [true, [Validators.requiredTrue]]
          : [false, []]
    });
    this.cardsForm.get('cardNumber').valueChanges.subscribe((data) => {
      this.showCardBrandImage(data);
      this.checkBinLookup(data);
      this.checkValidAllowedCard(this.selectedCard);
    });
    this.cardsForm.get('expiryDate').statusChanges.subscribe((data) => {
      setTimeout(() => {
        this.showYearErrorMessage = !!(
          this.cardsForm.get('expiryDate').errors || {}
        ).year;
      });
    });
  }

  addBinLookupSubscription() {
    let currentBin: string;

    this.binLookupRequest$
      .pipe(
        debounceTime(300), // ожидание 300 мс после каждого нажатия клавиши перед учетом термина
        distinctUntilChanged(), // игнорирование, если следующий поисковый термин такой же, как предыдущий
        switchMap((cardNum: string) => {
          if (cardNum.length < 6) {
            // Если длина введенного номера карты меньше 6, сбрасываем предупреждения и возвращаем ignoreCase
            this.showBinWarning.emit(false);
            this.showCardTypeWarning.emit(false);
            this.isShowBinWarning = false;
            this.previousBinValueUsed = undefined;
            return of({ ignoreCase: true });
          }

          if (this.getBinFromCardNum(cardNum) === this.previousBinValueUsed) {
            // Если текущий BIN равен предыдущему использованному, возвращаем ignoreCase
            this.showBinWarning.emit(this.previousBinWarningStatus);
            this.isShowBinWarning = this.previousBinWarningStatus;
            return of({ ignoreCase: true });
          }

          // Получаем текущий BIN из номера карты
          currentBin = this.getBinFromCardNum(cardNum);

          // Выполняем запрос к сервису для поиска информации о BIN
          return this.paymentMethodsService.getBinLookup(currentBin, this.mcc)
            .pipe(
              catchError(() => {
                // В случае ошибки возвращаем объект с параметром showWarning: false
                return of({ showWarning: false });
              })
            );
        })
      )
      .subscribe((resp: any) => {
        if (resp && resp.ignoreCase) {
          return; // Если ignoreCase true, прерываем обработку
        }

        let accountConfigCardType = undefined;

        if (resp && resp.cardType && resp.cardCategory) {
          // Если получена информация о типе карты и категории карты, проверяем конфигурацию аккаунта
          accountConfigCardType =
            this.setupConfigProvider.accountConfiguration &&
            this.setupConfigProvider.accountConfiguration.cardTypeConfig &&
            this.setupConfigProvider.accountConfiguration.cardTypeConfig[resp.cardType];
        }

        if (accountConfigCardType !== 'BOTH' && resp.cardCategory !== accountConfigCardType) {
          // Если тип карты из конфигурации не равен 'BOTH' и не совпадает с категорией карты из ответа, показываем предупреждение о типе карты
          this.showCardTypeWarning.emit(accountConfigCardType);
        } else if (resp && resp.showWarning) {
          // Если получен параметр showWarning true, показываем предупреждение о BIN
          this.showBinWarning.emit(true);
          this.isShowBinWarning = true;
        }

        // Обновляем предыдущий использованный BIN и статус предупреждения о BIN
        this.previousBinValueUsed = currentBin;
        this.previousBinWarningStatus = this.isShowBinWarning;
      });
  }

  allowValidCardsAsPerSchema() {
    this.currentCardEntered$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((cardScheme: any) => {
          // Вызов метода для установки поддерживаемых карт
          this.setSupportedCards();

          if (
            !this.setupConfigProvider.payout &&
            cardScheme &&
            cardScheme.name !== 'default' &&
            this.accountConfig &&
            this.accountConfig.threeDsVersionConfig &&
            this.accountConfig.threeDsVersionConfig[cardScheme.code]
          ) {
            return of({ isValid: true });
          } else if (
            cardScheme &&
            cardScheme.name !== 'default' &&
            this.accountConfig &&
            this.accountConfig.withdrawalConfig &&
            this.accountConfig.withdrawalConfig[cardScheme.code]
          ) {
            return of({ isValid: true });
          } else {
            return of({ isValid: false });
          }
        })
      )
      .subscribe((resp: any) => {
        if (resp && resp.isValid) {
          this.showAllowedCardsWarning.emit(false);
          this.isshowAllowedCardsWarning = false;
        } else {
          this.showAllowedCardsWarning.emit(true);
          this.showSupportedCards.emit(this.supportedCards); // Предположим, что supportedCards устанавливается в setSupportedCards()
          this.isshowAllowedCardsWarning = true;
        }
      });
  }

  setSupportedCards() {
    if (
      !this.setupConfigProvider.payout &&
      this.accountConfig &&
      this.accountConfig.threeDsVersionConfig
    ) {
      this.setConfigSpecificCards(this.accountConfig.threeDsVersionConfig);
    } else if (
      this.setupConfigProvider.payout &&
      this.accountConfig &&
      this.accountConfig.withdrawalConfig
    ) {
      this.setConfigSpecificCards(this.accountConfig.withdrawalConfig);
    }
  }

  setConfigSpecificCards(accountConfig: any) {
    this.supportedCards = [];
    let threedsconf = Object.keys(accountConfig);
    if (threedsconf.length) {
      threedsconf.forEach((card) => {
        for (let key in this.cards) {
          if (this.cards[key].code && this.cards[key].code === card) {
            this.supportedCards.push(this.cards[key].name);
          }
        }
      });
    } else {
      this.supportedCards = [];
    }
  }

  checkValidAllowedCard(selectedCard: any) {
    this.currentCardEntered$.next(selectedCard);
  }

  checkBinLookup(cardNum: string) {
    if (
      this.utilService.isNullOrEmpty(this.mcc) ||
      this.setupConfigProvider.payout ||
      this.isshowAllowedCardsWarning
    ) {
      return;
    }
    cardNum = cardNum.replace(/ /g, '');
    this.binLookupRequest$.next(cardNum);
  }

  getCardsErrorResp(controlName: string) {
    const control = this.cardsForm.controls[controlName];
    const errors = control.errors;
    if (typeof errors === 'undefined' || errors === null) {
      return '';
    }
    if (errors.customError) {
      return errors.customError as string;
    } else {
      return 'ERRORS.PLEASE_ENTER_A_VALID_CARD_NUMBER';
    }
  }

  getErrorResp(controlName: string) {
    const control = this.cardsForm.controls[controlName];
    const errors = control.errors;
    const field = CardInputErrorUtil.getControlName(control);
    const fieldName = CardInputErrorUtil.getFieldName(field);
    if (typeof errors === 'undefined' || errors === null) {
      return '';
    }
    if (errors.required) {
      return `${fieldName} is required.`;
    }
    if (errors.minlength) {
      return `${fieldName} min length is ${errors.minlength.requiredLength}`;
    }
    if (errors.maxlength) {
      return `${fieldName} max length is ${errors.maxlength.requiredLength}`;
    }
    if (errors.pattern) {
      return `Please enter a valid ${fieldName}`;
    }
    if (errors.month) {
      return errors.month as string;
    }
    if (errors.year) {
      return errors.year as string;
    }
    if (errors.customError) {
      return errors.customError as string;
    }
    return '';
  }

  getErrorMessage(controlName: string) {
    const control = this.cardsForm.controls[controlName];
    const errors = control.errors;
    const field = CardInputErrorUtil.getControlName(control);
    let fieldName = CardInputErrorUtil.getFieldName(field);
    if (errors.month || errors.year) {
      return 'Expiry date should be in future.';
    }
    if (typeof errors === 'undefined' || errors === null) {
      return '';
    }
    if (errors) {
      return `Please enter a valid ${fieldName.toLowerCase()}.`;
    }
    return '';
  }

  private prepareMask(size: number): Array<any> {
    const mask = new Array<any>();
    for (let index = 0; index < size; ++index) {
      mask.push(/\d/);
      if (index !== 0 && index % 4 === 0) {
        mask.push(' ');
      }
    }
    return mask;
  }

  private pipeCard(): Function {
    return (val: any) => {
      return FormatterFactory.newCardNumber(' ').format(
        val.replace(/\D+/g, ''),
        19
      );
    };
  }

  private minValueValidation(length: number) {
    return function (control: FormControl) {
      let value = control.value || '';
      value = value.toString().split(' ').join('').trim();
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
      value = value.toString().split(' ').join('').trim();
      if (value.length > length) {
        return {
          maxlength: {
            requiredLength: length
          }
        };
      }
    };
  }

  private trimCardHolderName() {
    let value = (this.cardsForm.get('cardHolderName').value || '').trim();
    this.cardsForm.get('cardHolderName').setValue(value);
    this.cardsForm.markAsDirty();
  }

  onNewAddressSelected(address: any) {
    this.address = address;
    this.paymentHandleService.setBillingAddress(address);
  }

  showCardBrandImage(cardNo: string) {
    cardNo = cardNo.replace(/ /g, '');
    if (cardNo !== '') {
      if (CardBrandUtil.isMasterCard(cardNo)) {
        this.selectedCard = this.cards.mastercard;
      } else if (CardBrandUtil.isVisa(cardNo)) {
        this.selectedCard = this.cards.visa;
      } else if (CardBrandUtil.isDinersClub(cardNo)) {
        this.selectedCard = this.cards.dinersclub;
      } else if (CardBrandUtil.isAmex(cardNo)) {
        this.selectedCard = this.cards.americanexpress;
      } else if (CardBrandUtil.isDiscover(cardNo)) {
        this.selectedCard = this.cards.discover;
      } else if (CardBrandUtil.isJcb(cardNo)) {
        this.selectedCard = this.cards.jcb;
      } else if (CardBrandUtil.isMaestro(cardNo)) {
        this.selectedCard = this.cards.maestro;
      } else {
        this.selectedCard = this.defaultCard;
      }
    } else {
      this.selectedCard = this.defaultCard;
    }
    this.paymentHandleService.setSelectedCard(this.selectedCard);
  }

  validateSalvageMethod(merchantConfig: any) {
    return (
      merchantConfig &&
      merchantConfig.salvagePaymentMethods &&
      merchantConfig.salvagePaymentMethods.length > 0 &&
      merchantConfig.salvagePaymentMethods[0].salvagePaymentMethod
    );
  }

  pay() {
    this.errorMsg = '';
    let salvageMethod = '';
    this.payButtonClicked = true;
    this.trimCardHolderName();
    if (!this.cardsForm.valid || !this.paymentHandleService.isValidAmount) {
      this.utilService.markControlsAsDirty(this.cardsForm);
      return;
    }
    this.paymentInProgress = true;
    if (this.validateSalvageMethod(this.merchantConfig)) {
      salvageMethod =
        this.merchantConfig.salvagePaymentMethods[0].salvagePaymentMethod.toLowerCase();
    }
    let salvageMethodConfig = undefined;
    const paymentDetails: any =
      this.setupConfigProvider.paymentMethodDetails || undefined;
    if (paymentDetails && paymentDetails[salvageMethod]) {
      salvageMethodConfig = paymentDetails[salvageMethod];
    }
    let salvage: any = {
      enable: this.salvageFlowEnabled
    };
    salvage[salvageMethod] = salvageMethodConfig;
    const payload = {
      card: {
        holderName: undefined as string,
        cardNum: undefined as string,
        cardExpiry: {
          month: undefined as string,
          year: undefined as string
        },
        cvv: undefined as string
      },
      paymentType: 'CARD',
      salvage
    };
    if (
      salvage === '' ||
      typeof salvageMethodConfig === 'undefined' ||
      !salvage.enable
    ) {
      delete payload.salvage;
    }
    const cardExpiry = this.cardsForm.get('expiryDate').value;
    payload.card.holderName = this.cardsForm.get('cardHolderName').value;
    payload.card.cardNum = this.cardsForm
      .get('cardNumber')
      .value.split(' ')
      .join('');
    payload.card.cardExpiry.month = cardExpiry.substring(0, 2);
    payload.card.cardExpiry.year = `20${cardExpiry.substring(5, 7)}`;
    payload.card.cvv = this.cardsForm.get('cvv').value;
    const saveCard = this.cardsForm.get('saveCardDetails').value;
    const observable = saveCard
      ? this.paymentHandleService.createSavedPaymentHandle(payload)
      : this.paymentHandleService.createPaymentHandle(payload);
    observable.subscribe(
      (resp: any) => {
        this.handlePaymentHandleResponse(resp);
      },
      (err: any) => {
        this.handlePaymentHandleCreationFailure(err);
      }
    );
  }

  handlePaymentHandleCreationFailure(err: any) {
    if (err.status === 0) {
      return;
    }
    if (err instanceof Error) {
      this.errorMsg = err.message;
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

  handlePaymentHandleResponse(resp: any) {
    if (resp.paymentType !== 'CARD') {
      this.handleCardsSalvageFlow(resp);
      return;
    }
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

  private handleCardsSalvageFlow(paymentHandle: any) {
    const data = {
      message: {
        salvageFlowType: paymentHandle.paymentType.toLowerCase()
      }
    };
    this.eventService.showSalvageAlert(data).then(
      (res: any) => {
        this.useSalvageFlow(paymentHandle);
      },
      (err: any) => {
        this.salvageFlowEnabled = false;
        this.pay();
      }
    );
  }

  private useSalvageFlow(paymentHandle: any) {
    let eventType;
    if (paymentHandle.paymentType === 'SIGHTLINE') {
      eventType = EVENT_TYPES.USE_SIGHTLINE_AS_SALVAGE_FLOW;
    } else if (paymentHandle.paymentType === 'VIPPREFERRED') {
      eventType = EVENT_TYPES.USE_VIPPREFERRED_AS_SALVAGE_FLOW;
    } else if (paymentHandle.paymentType === 'PAYSAFECASH') {
      eventType = EVENT_TYPES.USE_PAYSAFECASH_AS_SALVAGE_FLOW;
    } else if (paymentHandle.paymentType === 'PAYSAFECARD') {
      eventType = EVENT_TYPES.USE_PAYSAFECARD_AS_SALVAGE_FLOW;
    } else if (paymentHandle.paymentType === 'SKRILL') {
      eventType = EVENT_TYPES.USE_SKRILL_AS_SALVAGE_FLOW;
    } else if (paymentHandle.paymentType === 'INSTANTACH') {
      eventType = EVENT_TYPES.USE_INSTANTACH_AS_SALVAGE_FLOW;
    } else {
      this.handlePaymentHandleCreationFailure({});
      return;
    }
    this.eventService.emit({
      type: eventType,
      data: {
        message: paymentHandle
      }
    });
    return;
  }

  onHandleFailure() {
    this.paymentInProgress = false;
  }

  getBinFromCardNum(cardNum: string) {
    if (!cardNum) {
      return '';
    }
    return cardNum.substring(0, 6);
  }

  private prepareCvvMask(size: number): Array<any> {
    const mask = new Array<any>();
    for (let index = 0; index < size; ++index) {
      mask.push(/\d/);
    }
    return mask;
  }
}

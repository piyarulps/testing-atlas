import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { PaymentResultService } from 'internal/src/app/shared/services/payment-result.service';
import { Route } from 'internal/src/app/routing/routing';
import { SavedCardEditService } from 'internal/src/app/cards/saved-card-edit/saved-card-edit.service';
import { SavedCardsService } from 'internal/src/app/cards/saved-cards.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { Translation } from 'internal/src/app/shared/translations';
import {
  AbstractControl, FormControl, FormGroup, ValidatorFn,
} from '@angular/forms';
import { CardExpiry, SavedCard } from 'internal/src/app/shared/models/saved-card';
import { CheckoutFormState, ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { CommunicationError, ErrorType } from 'internal/src/app/shared/helpers/error-mapping.helper';
import { Component, OnInit } from '@angular/core';
import { FormatterFactory, LogMessage, PaymentInstrumentValidation } from 'hosted-utils';

@Component({
  selector: 'saved-card-edit',
  templateUrl: './saved-card-edit.component.html',
  styleUrls: ['../cards.component.scss'],
})
export class SavedCardEditComponent implements OnInit {
  card: SavedCard;

  translation: Translation;

  cardForm: FormGroup;

  dateMask: Array<any>;

  datePipe: Function;

  cardBrand = '';

  private COMPACT_LABEL_CLASS = 'cards-form-compact-label';

  constructor(
    private savedCardsService: SavedCardsService,
    private navigationService: NavigationService,
    private savedCardEditService: SavedCardEditService,
    private logger: InternalLoggerService,
    private paymentResultService: PaymentResultService,
    public setupConfigProvider: SetupConfigProvider,
    public modalStateService: ModalStateService,
  ) {}

  ngOnInit(): void {
    this.translation = this.setupConfigProvider.translation;
    this.createForm();
    this.retrieveEditingCard();
    this.applyFormMasks();
    this.subscribeForEvents();
  }

  processFocus = (event: FocusEvent): void => {
    const srcElement: HTMLInputElement = event.target as HTMLInputElement;
    srcElement.parentElement.classList.add(this.COMPACT_LABEL_CLASS);
  };

  processBlur = (event: FocusEvent): void => {
    const srcElement: HTMLInputElement = event.target as HTMLInputElement;
    if (srcElement.value.length === 0) {
      srcElement.parentElement.classList.remove(this.COMPACT_LABEL_CLASS);
    }
  };

  keyPress = (event: KeyboardEvent): void => {
    if (event.charCode === 0) {
      const srcElement: HTMLInputElement = event.target as HTMLInputElement;
      const currentElement: AbstractControl = this.cardForm.controls[srcElement.getAttribute('formcontrolname')];
      if (currentElement.value !== srcElement.value) {
        currentElement.setValue(srcElement.value);
      }
    }
  };

  cancelUpdate = (): void => {
    this.navigationService.navigateBack();
  };

  confirmUpdate = (): void => {
    if (this.cardForm.valid) {
      this.modalStateService.setModalState(ModalState.PENDING);
      this.savedCardEditService.sendUpdateCardRequest(
        this.prepareCardExpiry(),
        this.cardForm.value.defaultCard,
        (communicatonError: CommunicationError) => {
          this.logger.log(LogMessage.createFailedToUpdateSavedCardMessage());
          this.onUpdateCardError(communicatonError);
        },
        () => {
          this.logger.log(LogMessage.createSuccessfulUpdateSavedCardMessage());
          this.navigationService.navigateBack();
        },
      );
    } else {
      this.modalStateService.setModalState(ModalState.SHAKE);
      this.markInvalidFields();
    }
  };

  private createForm = (): void => {
    this.cardForm = new FormGroup({
      name: new FormControl({ value: '', disabled: true }),
      card: new FormControl({ value: '', disabled: true }),
      date: new FormControl('', this.getDateValidator()),
      defaultCard: new FormControl(false),
    });
  };

  private retrieveEditingCard = (): void => {
    this.savedCardsService.selectedCard.subscribe((card: SavedCard) =>
      this.processCardData(card));
  };

  private applyFormMasks = (): void => {
    this.dateMask = [/\d/, /\d/, ' ', '/', ' ', /\d/, /\d/];
    this.datePipe = this.pipeDate();
  };

  private subscribeForEvents = (): void => {
    this.navigationService.subscribeForCurrentRouteNavigation(() => {
      this.processCardData(this.card);
    });

    this.navigationService.subscribeForNavigationEnd((path: string) => {
      if (Route.SAVED_CARDS === path) {
        this.cardForm.markAsPristine();
      }
    });
  };

  private pipeDate = (): Function =>
    (conformedValue: any): any =>
      FormatterFactory.newExpiryDate().format(conformedValue, undefined);

  private processCardData = (card: SavedCard): void => {
    this.card = JSON.parse(JSON.stringify(card));
    this.cardForm.controls.card.setValue(`**** **** **** ${this.card.lastDigits}`);
    this.cardForm.controls.name.setValue(this.card.holderName);
    const defaultCard = !!this.card.defaultCardIndicator;
    this.cardForm.controls.defaultCard.setValue(defaultCard);

    const dateControl: AbstractControl = this.cardForm.controls.date;
    dateControl.setValue(`${this.card.cardExpiry.month} / ${this.card.cardExpiry.year.slice(2)}`);
    dateControl.markAsDirty();
    dateControl.updateValueAndValidity();

    this.updateLabelStyles();
  };

  private updateLabelStyles = (): void => {
    for (const name in this.cardForm.controls) {
      const element: HTMLInputElement = document.querySelector(`[formcontrolname=${name}]`);
      if (element && element.value) {
        element.parentElement.classList.add(this.COMPACT_LABEL_CLASS);
      }
    }
  };

  private getDateValidator = (): [ValidatorFn] =>
    this.wrapValidator((value: string) =>
      PaymentInstrumentValidation.validateExpiryDate(value));

  private markInvalidFields = (): void => {
    Object.keys(this.cardForm.controls).forEach((key: string) => {
      const control: AbstractControl = this.cardForm.get(key);
      if (!control.dirty) {
        control.markAsDirty();
        control.updateValueAndValidity();
      }
    });
  };

  private wrapValidator = (validator: (value: string) => boolean): [ValidatorFn] =>
    [
      (control: AbstractControl): any => {
        const isValid: boolean = validator(control.value);
        if (control.dirty) {
          this.paymentResultService.setFieldValidationClass('date', isValid);
        }
        return isValid ? null : { error: 'invalid' };
      },
    ];

  private onUpdateCardError = (communicationError: CommunicationError): void => {
    if (!this.paymentResultService.isSessionExpiredError(communicationError)) {
      this.saveFormState();
    }
    if (communicationError.type === ErrorType.Callback) {
      this.modalStateService.paymentNote = this.setupConfigProvider.translation.connectionError;
      this.modalStateService.setCheckoutFormState(CheckoutFormState.FAILURE_RESULT_SAVED_CARDS_TRY_AGAIN);
      this.navigationService.navigate(Route.PAYMENT_RESULT);
    } else {
      this.paymentResultService.handleError(
        communicationError,
        this.cardForm,
        CheckoutFormState.FAILURE_RESULT_SAVED_CARDS_TRY_AGAIN,
      );
    }
  };

  private saveFormState = (): void => {
    this.card.cardExpiry = this.prepareCardExpiry();
    this.card.defaultCardIndicator = this.cardForm.value.defaultCard;
  };

  private prepareCardExpiry = (): CardExpiry =>
    ({
      month: this.cardForm.value.date.substring(0, 2),
      year: `20${this.cardForm.value.date.substring(5)}`,
    });
}

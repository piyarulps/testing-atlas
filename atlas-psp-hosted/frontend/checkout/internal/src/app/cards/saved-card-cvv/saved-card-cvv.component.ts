import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { PaymentResultService } from 'internal/src/app/shared/services/payment-result.service';
import { PaymentTokenMetaInfo } from 'common/communication-contract';
import { Route } from 'internal/src/app/routing/routing';
import { SavedCard } from 'internal/src/app/shared/models/saved-card';
import { SavedCardsService } from 'internal/src/app/cards/saved-cards.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TokenizationService } from 'internal/src/app/cards/tokenization.service';
import { TOOLTIP_ANIMATION } from 'internal/src/app/animations/animations';
import { Translation } from 'internal/src/app/shared/translations';
import {
  AbstractControl, FormControl, FormGroup, ValidatorFn,
} from '@angular/forms';
import {
  BillingAddress,
  CommunicationProvider,
  ShippingAddress,
} from 'internal/src/app/shared/providers/communication.provider';
import {
  CardValidation, CardValidationPattern, LogMessage, PaymentInstrumentValidation,
} from 'hosted-utils';
import { CommunicationError, ErrorType } from 'internal/src/app/shared/helpers/error-mapping.helper';
import { Component, OnInit } from '@angular/core';
import { ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';

const CARDS_FORM_COMPACT_LABEL = 'cards-form-compact-label';

@Component({
  selector: 'saved-card-cvv',
  templateUrl: './saved-card-cvv.component.html',
  styleUrls: ['../cards.component.scss'],
  animations: [TOOLTIP_ANIMATION],
})
export class SavedCardCvvComponent implements OnInit {
  form: FormGroup;

  card: SavedCard;

  translation: Translation;

  cvvMask: Array<any>;

  cvvMaxLength = 4;

  showTooltip = false;

  disableTooltipAnimation = false;

  showCardHolder: boolean;

  billingAddress: BillingAddress;

  shippingAddress: ShippingAddress;

  constructor(
    private savedCardsService: SavedCardsService,
    private navigationService: NavigationService,
    private clickProcessing: ClickProcessingService,
    private communication: CommunicationProvider,
    private tokenizationService: TokenizationService,
    private logger: InternalLoggerService,
    private paymentResultService: PaymentResultService,
    public setupConfigProvider: SetupConfigProvider,
    public modalStateService: ModalStateService,
  ) {}

  ngOnInit(): void {
    this.translation = this.setupConfigProvider.translation;
    this.createFormControls();
    this.createSubscribers();
    this.createButtonContext();
    this.billingAddress = this.setupConfigProvider.getBillingAddress();
    this.shippingAddress = this.setupConfigProvider.getShippingAddress();
  }

  editCard = (): void => {
    if (document.activeElement instanceof HTMLButtonElement) {
      this.navigationService.navigate(Route.SAVED_CARD_CVV_EDIT);
    }
  };

  processFocus = (event: FocusEvent): void => {
    const srcElement: HTMLInputElement = event.target as HTMLInputElement;
    srcElement.parentElement.classList.add(CARDS_FORM_COMPACT_LABEL);
  };

  processBlur = (event: FocusEvent): void => {
    const srcElement: HTMLInputElement = event.target as HTMLInputElement;
    if (srcElement.value.length === 0) {
      srcElement.parentElement.classList.remove(CARDS_FORM_COMPACT_LABEL);
    }
  };

  showTheTooltip = (): void => {
    this.showTooltip = !this.showTooltip;
    this.disableTooltipAnimation = false;
  };

  private createFormControls = (): void => {
    this.form = new FormGroup({
      cvv: new FormControl(''),
    });
  };

  private createSubscribers = (): void => {
    this.savedCardsService.selectedCard.subscribe((card: SavedCard) => {
      this.card = card;
      const cardDetails: CardValidationPattern = this.resolveCardDetails();
      this.cvvMaxLength = cardDetails.codeLength;
      this.form.controls.cvv.setValidators(this.getCvvValidator(cardDetails));

      this.cvvMask = this.prepareMask(cardDetails.codeLength);

      this.showCardHolder = this.shouldCollectHolderName();
      if (this.showCardHolder) {
        this.form.addControl('name', new FormControl(''));
        this.form.controls.name.setValidators(this.getCardHolderNameValidator());
        this.form.controls.name.setValue(this.card.holderName);
      } else if (this.form.controls.name) {
        this.form.controls.name.clearValidators();
      }
    });
    this.navigationService.subscribeForCurrentRouteNavigation(() => {
      this.resetForm();
      this.resetTooltip();
    });
  };

  private prepareMask = (size: number): Array<any> => {
    const mask: Array<any> = new Array<any>();
    for (let index = 0; index < size; ++index) {
      mask.push(/\d/);
      if (index !== 0 && index % 4 === 0) {
        mask.push(' ');
      }
    }
    return mask;
  };

  private shouldCollectHolderName = (): boolean =>
    this.setupConfigProvider.threeDS
    && this.setupConfigProvider.threeDS.useThreeDSecureVersion2
    && CardValidation.isCardBrandSupportedByMerchant(
      this.card.cardBin,
      this.setupConfigProvider.threeDSecureV2Details.brandsToDeviceFingerprint,
    )
    && !PaymentInstrumentValidation.validateCardHolderName(this.card.holderName);

  private createButtonContext = (): void => {
    this.clickProcessing.onPayButtonClick(() => {
      if (this.form.valid) {
        this.modalStateService.setModalState(ModalState.PENDING);
        this.tokenizeForm();
      } else {
        this.modalStateService.setModalState(ModalState.SHAKE);
        this.markInvalidFields();
      }
    });
  };

  private markInvalidFields = (): void => {
    Object.keys(this.form.controls).forEach((key: string) => {
      const control: AbstractControl = this.form.get(key);
      if (!control.dirty) {
        control.markAsDirty();
        control.updateValueAndValidity();
      }
    });
  };

  private getCvvValidator = (validationPattern?: CardValidationPattern): [ValidatorFn] =>
    this.wrapValidator('cvv', (value: string) =>
      PaymentInstrumentValidation.validateCvv(value, validationPattern.name));

  private getCardHolderNameValidator = (): [ValidatorFn] =>
    this.wrapValidator('name', (value: string) =>
      PaymentInstrumentValidation.validateCardHolderName(value));

  private wrapValidator = (field: string, validator: (value: string) => boolean): [ValidatorFn] =>
    [
      (control: AbstractControl): any => {
        const isValid: boolean = validator(control.value);
        if (control.dirty) {
          this.paymentResultService.setFieldValidationClass(field, isValid);
        }
        return isValid ? null : { error: 'invalid' };
      },
    ];

  private tokenizeForm = (): void => {
    this.tokenizationService.tokenizeSavedCard(
      this.card.paymentToken,
      this.card.cardBin,
      this.form.controls.cvv.value,
      this.form.controls.name ? this.form.controls.name.value : undefined,
      this.billingAddress,
      this.shippingAddress,
      (communicationError: CommunicationError) => {
        this.logger.log(LogMessage.createFailedToReceiveTokenForSavedCardMessage());
        this.onTokenizationError(communicationError);
      },
      (token: string) => {
        this.logger.log(LogMessage.createSuccessfulReceivedTokenForSavedCardMessage());
        this.setSuccessDetailsMessage();
        this.communication.sendTokenizationResult(null, token, PaymentTokenMetaInfo.CARDS, null, null);
      },
    );
  };

  private setSuccessDetailsMessage = (): void => {
    const maskedCard = `**** **** **** ${this.card.lastDigits}`;
    this.modalStateService.paymentResultSuccessDetails = this.setupConfigProvider.translation.cardResultCharged(
      this.setupConfigProvider.displayCurrency,
      this.setupConfigProvider.displayAmount,
      maskedCard,
      this.card.cardBrand,
    );
  };

  private onTokenizationError = (communicationError: CommunicationError): void => {
    if (communicationError.type === ErrorType.Callback) {
      this.communication.sendTokenizationResult(communicationError.error, null, null, null, null);
    } else {
      this.paymentResultService.handleError(communicationError, this.form);
    }
  };

  private resolveCardDetails(): CardValidationPattern {
    return (
      CardValidation.getCardBrandValidationPatternByCardValue(this.card.cardBin) || {
        name: '',
        codeLength: 4,
        lengths: [20],
        pattern: '',
      }
    );
  }

  private resetForm = (): void => {
    Object.keys(this.form.controls).forEach((key: string) => {
      const cardContainer: HTMLElement = document.getElementById(`cards-form-${key}-container`);
      if (cardContainer && cardContainer.classList) {
        cardContainer.classList.remove(CARDS_FORM_COMPACT_LABEL);
      }
      const control: AbstractControl = this.form.get(key);
      control.reset('');
      control.updateValueAndValidity();
      this.paymentResultService.setFieldValidationClass(key, true);
    });
  };

  private resetTooltip = (): void => {
    this.showTooltip = false;
    this.disableTooltipAnimation = true;
  };
}

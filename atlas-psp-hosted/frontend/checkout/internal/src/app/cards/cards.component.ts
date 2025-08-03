import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { PaymentResultService } from 'internal/src/app/shared/services/payment-result.service';
import { PaymentTokenMetaInfo } from 'common/communication-contract';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TokenizationService } from 'internal/src/app/cards/tokenization.service';
import { TOOLTIP_ANIMATION } from 'internal/src/app/animations/animations';
import {
  AbstractControl, FormBuilder, FormControl, FormGroup, ValidatorFn,
} from '@angular/forms';
import {
  BillingAddress,
  CommunicationProvider,
  ShippingAddress,
} from 'internal/src/app/shared/providers/communication.provider';
import {
  CardValidation,
  CardValidationPattern,
  FormatterFactory,
  InputField,
  LogMessage,
  PaymentInstrumentValidation,
} from 'hosted-utils';
import { CommunicationError, ErrorType } from 'internal/src/app/shared/helpers/error-mapping.helper';
import { Component, OnInit } from '@angular/core';
import { ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';

const DATE_MASK: any[] = [/\d/, /\d/, ' ', '/', ' ', /\d/, /\d/];

const Field: { [key: string]: string } = {
  NAME: 'name',
  CARD: 'card',
  DATE: 'date',
  CVV: 'cvv',
  SAVE_CARD: 'saveCard',
  DEFAULT_CARD: 'defaultCard',
};

@Component({
  selector: 'cards',
  templateUrl: './cards.component.html',
  styleUrls: ['./cards.component.scss'],
  animations: [TOOLTIP_ANIMATION],
})
export class CardsComponent implements OnInit {
  cardForm: FormGroup;

  cardBrand = '';

  // NgClass requires string
  cardMask: Array<any>;

  dateMask: Array<any> = DATE_MASK;

  cvvMask: Array<any>;

  cardPipe: Function;

  cvvMaxLength = 4;

  showTooltip = false;

  disableTooltipAnimation = false;

  billingAddress: BillingAddress;

  shippingAddress: ShippingAddress;

  lastKnownCard: string;

  showCheckboxes = false;

  constructor(
    private clickProcessingService: ClickProcessingService,
    private formBuilder: FormBuilder,
    private tokenizationService: TokenizationService,
    private communication: CommunicationProvider,
    private logger: InternalLoggerService,
    private navigationService: NavigationService,
    private paymentResultService: PaymentResultService,
    public setupConfigProvider: SetupConfigProvider,
    public modalStateService: ModalStateService,
  ) {
    this.cardMask = this.prepareMask(20);
    this.cvvMask = this.prepareMask(4);
    // Pipes are used extend the mask functionality, not to be confused with ng pipes

    this.cardPipe = this.pipeCard();
    this.billingAddress = setupConfigProvider.getBillingAddress();
    this.shippingAddress = setupConfigProvider.getShippingAddress();
  }

  ngOnInit(): void {
    const controlsConfig: { [key: string]: any } = {};

    controlsConfig[Field.SAVE_CARD] = '';
    controlsConfig[Field.DEFAULT_CARD] = { value: '', disabled: true };
    controlsConfig[Field.CARD] = ['', this.getCardValidator()];
    controlsConfig[Field.DATE] = ['', this.getDateValidator()];
    controlsConfig[Field.CVV] = ['', this.getCvvValidator()];
    this.cardForm = this.formBuilder.group(controlsConfig);
    const holderNameValidator: ValidatorFn[] = this.setupConfigProvider.threeDS.useThreeDSecureVersion2
      ? this.getCardHolderNameValidator()
      : undefined;
    this.cardForm.addControl(Field.NAME, new FormControl('', holderNameValidator));
    this.cardForm.get(Field.NAME).setValue(this.setupConfigProvider.getHolderName());

    this.cardForm.valueChanges.subscribe((data: any) =>
      this.onValueChanged(data));
    this.cardForm.controls[Field.SAVE_CARD].valueChanges.subscribe((checked: any) =>
      this.handleSavedCardChange(checked));

    if (this.setupConfigProvider.showSaveCardCheckboxes) {
      this.showCheckboxes = true;
    }

    this.onValueChanged(); // (re)set validation messages now
    this.clickProcessingService.onPayButtonClick((): void => {
      if (!this.modalStateService.isFormValid) {
        this.modalStateService.setModalState(ModalState.SHAKE);
        this.markInvalidFields();
      } else {
        this.modalStateService.setModalState(ModalState.PENDING);
        this.setSuccessDetailsMessage();
        this.tokenizeForm();
      }
    });
    this.navigationService.subscribeForCurrentRouteNavigation(() => {
      this.resetTooltip();
    });
  }

  onValueChanged(data?: any): void {
    if (this.cardForm && data) {
      data.card = data.card.replace(/\D+/g, '');
      const cardDetails: CardValidationPattern = this.resolveCardDetails(data.card);
      this.cardBrand = this.resolveCardBrand(cardDetails.name);
      if (data.card) {
        this.cvvMaxLength = cardDetails.codeLength;
        this.cardForm.controls[Field.CVV].setValidators(this.getCvvValidator(cardDetails));
        this.cardMask = this.prepareMask(this.getMax(cardDetails));
      }
      if (this.setupConfigProvider.threeDS.useThreeDSecureVersion2) {
        this.cardForm.controls[Field.NAME].updateValueAndValidity({ onlySelf: true });
      }
      this.modalStateService.isFormValid = this.cardForm.valid;
    }
  }

  processFocus = (event: FocusEvent): void => {
    const srcElement: HTMLInputElement = event.target as HTMLInputElement;
    srcElement.parentElement.classList.add('cards-form-compact-label');
  };

  processBlur = (event: FocusEvent): void => {
    const srcElement: HTMLInputElement = event.target as HTMLInputElement;
    if (srcElement.value.length === 0) {
      srcElement.parentElement.classList.remove('cards-form-compact-label');
    }
  };

  showTheTooltip = (): void => {
    this.showTooltip = !this.showTooltip;
    this.disableTooltipAnimation = false;
  };

  conversionLogOnAutofill = (event: Event): void => {
    if (InputField.isAutofill(event)) {
      this.logger.log(LogMessage.createAutofillEvent());
    }
  };

  private setSuccessDetailsMessage = (): void => {
    const maskedCard: string = this.cardForm.value.card.replace(/.(?=.{4,}$)/g, '*').replace(/(.{4})/g, '$1 ');
    let cardBrand: string = this.resolveCardDetails(this.cardForm.value.card).name;
    cardBrand = cardBrand ? this.resolveCardBrand(cardBrand) : '';
    this.modalStateService.paymentResultSuccessDetails = this.setupConfigProvider.translation.cardResultCharged(
      this.setupConfigProvider.displayCurrency,
      this.setupConfigProvider.displayAmount,
      maskedCard,
      cardBrand,
    );
  };

  private resolveCardDetails = (card: string): CardValidationPattern =>
    CardValidation.getCardBrandValidationPatternByCardValue(card) || {
      name: '',
      codeLength: 4,
      lengths: [20],
      pattern: '',
    };

  private tokenizeForm = (): void => {
    this.tokenizationService.tokenize(
      this.cardForm.value.card,
      this.cardForm.value.date,
      this.cardForm.value.cvv,
      this.cardForm.value.name,
      this.billingAddress,
      this.shippingAddress,
      (communicationError: CommunicationError) => {
        this.onTokenizationError(communicationError);
      },
      (token: string) => {
        this.logger.log(LogMessage.createReceivedTokenMessage());
        this.communication.sendTokenizationResult(
          null,
          token,
          PaymentTokenMetaInfo.CARDS,
          this.checkboxShownAndIsChecked(this.cardForm.value.saveCard),
          this.checkboxShownAndIsChecked(this.cardForm.value.defaultCard),
        );
      },
    );
  };

  private checkboxShownAndIsChecked = (checkboxValue: boolean): any =>
    (this.setupConfigProvider.showSaveCardCheckboxes ? checkboxValue === true : null);

  private onTokenizationError = (communicationError: CommunicationError): void => {
    if (communicationError.type === ErrorType.Callback) {
      this.communication.sendTokenizationResult(communicationError.error, null, null, null, null);
    } else {
      this.paymentResultService.handleError(communicationError, this.cardForm);
    }
  };

  private getCvvValidator = (validationPattern?: CardValidationPattern): [ValidatorFn] =>
    this.wrapValidator(Field.CVV, (value: string) => {
      const brandName: string = validationPattern ? validationPattern.name : '';
      return PaymentInstrumentValidation.validateCvv(value, brandName);
    });

  private getDateValidator = (): [ValidatorFn] =>
    this.wrapValidator(Field.DATE, (value: string) =>
      PaymentInstrumentValidation.validateExpiryDate(value));

  private getCardHolderNameValidator = (): [ValidatorFn] =>
    this.wrapValidator(Field.NAME, (value: string) => {
      const isCardBrandSupportedByMerchant: boolean = CardValidation.isCardBrandSupportedByMerchant(
        this.cardForm.value.card,
        this.setupConfigProvider.threeDSecureV2Details.brandsToDeviceFingerprint,
      );
      return !isCardBrandSupportedByMerchant || PaymentInstrumentValidation.validateCardHolderName(value);
    });

  private getCardValidator = (): [ValidatorFn] =>
    this.wrapValidator(Field.CARD, (value: string) =>
      PaymentInstrumentValidation.validateCardNumber(value.replace(/\D+/g, '')));

  private wrapValidator(field: string, validator: (value: string) => boolean): [ValidatorFn] {
    return [
      (control: AbstractControl): any => {
        const isValid: boolean = validator(control.value);
        if (control.dirty) {
          this.paymentResultService.setFieldValidationClass(field, isValid);
        }
        return isValid ? null : { error: 'invalid' };
      },
    ];
  }

  private pipeCard = (): Function =>
    (val: any): any => {
      const validationPattern: CardValidationPattern = CardValidation.getCardBrandValidationPatternByCardValue(val);
      const maxLength: number = this.getMax(validationPattern);
      return FormatterFactory.newCardNumber(' ').format(val.replace(/\D+/g, ''), maxLength);
    };

  private getMax = (validationPattern: CardValidationPattern): number =>
    (validationPattern ? validationPattern.lengths.sort((a: number, b: number) =>
      b - a)[0] : 20);

  private prepareMask = (size: number): Array<any> => {
    const mask: any[] = [];
    for (let index = 0; index < size; ++index) {
      mask.push(/\d/);
      if (index !== 0 && index % 4 === 0) {
        mask.push(' ');
      }
    }
    return mask;
  };

  private markInvalidFields = (): void => {
    for (const fieldKey in Field) {
      const control: AbstractControl = this.cardForm.controls[Field[fieldKey]];
      if (!control.dirty) {
        control.markAsDirty();
        control.updateValueAndValidity();
      }
    }
  };

  private handleSavedCardChange = (checked: boolean): void => {
    if (checked) {
      this.cardForm.controls[Field.DEFAULT_CARD].enable();
    } else {
      this.cardForm.controls[Field.DEFAULT_CARD].disable();
    }
  };

  private resolveCardBrand = (cardName: string): string =>
    cardName.toLowerCase().replace(' ', '_');

  private resetTooltip = (): void => {
    this.showTooltip = false;
    this.disableTooltipAnimation = true;
  };
}

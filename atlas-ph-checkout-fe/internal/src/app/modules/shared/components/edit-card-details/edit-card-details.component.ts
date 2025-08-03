import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output
} from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators
} from '@angular/forms';

import { ConfigService } from '../../../../services/config.service';
import { PaymentHandleService } from '../../../../services/payment-handle.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { UtilService } from '../../../../services/util.service';
import { CardInputErrorUtil } from '../../../../utils/input-error.util';
import { CardValidator } from '../../../../validators/card-validator';

@Component({
  selector: 'app-edit-card-details',
  templateUrl: './edit-card-details.component.html',
  styleUrls: ['./edit-card-details.component.scss']
})
export class EditCardDetailsComponent implements OnChanges {
  isMobileLayout: boolean;

  @Input()
  card: any;

  @Output()
  ok = new EventEmitter();

  @Output()
  cancel = new EventEmitter();

  showYearErrorMessage: boolean;
  cardsForm: FormGroup;
  defaultCard = {
    name: 'default',
    src: ''
  };
  selectedCard = this.defaultCard;
  cards = [
    {
      name: 'mastercard',
      src: 'assets/images/card-types/master-card.svg'
    },
    {
      name: 'visa',
      src: 'assets/images/card-types/visa.svg'
    },
    {
      name: 'dinersclub',
      src: 'assets/images/card-types/dinners-club.svg'
    },
    {
      name: 'americanexpress',
      src: 'assets/images/card-types/american-express.svg'
    },
    {
      name: 'discover',
      src: 'assets/images/card-types/discover.svg'
    }
  ];
  address: any;
  paymentInProgress: boolean;
  loading: boolean = false;
  constructor(
    private fb: FormBuilder,
    private paymentHandleService: PaymentHandleService,
    private utilService: UtilService,
    private configService: ConfigService,
    public setupConfigProvider: SetupConfigProvider
  ) {}

  ngOnChanges() {
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
    this.address = null;
    if (this.card) {
      if (this.card.billingDetailsId) {
        this.address = this.setupConfigProvider.savedAddresses.find(
          (v: any) => v.id === this.card.billingDetailsId
        );
      } else {
        this.address = this.card.billingDetails;
      }
      this.setupConfigProvider.billingAddress = this.address;
      this.buildCardsForm();
    }
  }

  private buildCardsForm() {
    this.cardsForm = this.fb.group({
      cardHolderName: [
        '',
        [
          Validators.required,
          Validators.maxLength(40),
          Validators.pattern('[a-zA-Z ]*')
        ]
      ],
      expiryDate: ['', [Validators.required, CardValidator.expiryDateValid]]
    });
    let year = `${this.card.card.cardExpiry.year % 2000}`;
    let month = `${this.card.card.cardExpiry.month}`;
    month = month.length === 1 ? `0${month}` : month;
    this.cardsForm.setValue({
      cardHolderName: this.card.card.holderName,
      expiryDate: `${month} / ${year}`
    });
    setTimeout(() => {
      this.cardsForm.get('cardHolderName').markAsDirty();
      this.cardsForm.get('expiryDate').markAsDirty();
    });
    this.cardsForm.get('expiryDate').statusChanges.subscribe((data) => {
      setTimeout(() => {
        this.showYearErrorMessage = !!(
          this.cardsForm.get('expiryDate').errors || {}
        ).year;
      });
    });
  }

  getErrorResp(control: FormControl) {
    const errors = control.errors || {};
    const field = CardInputErrorUtil.getControlName(control);
    const fieldName = CardInputErrorUtil.getFieldName(field);
    if (errors.required) {
      return `${fieldName} is required.`;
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

  onNewAddressSelected(address: any) {
    this.address = address;
    this.paymentHandleService.setBillingAddress(address);
  }

  save() {
    if (this.cardsForm.invalid) {
      (this.cardsForm as any).submitted = true;
      this.utilService.markControlsAsDirty(this.cardsForm);
      return;
    }
    const cardExpiry = this.cardsForm.get('expiryDate').value;
    const payload = {
      paymentType: 'CARD',
      paymentHandleTokenFrom: this.card.paymentHandleToken,
      card: {
        cardExpiry: {
          month: cardExpiry.substring(0, 2),
          year: `20${cardExpiry.substring(5, 7)}`
        },
        holderName: this.cardsForm.get('cardHolderName').value
      }
    };
    this.loading = !this.isMobileLayout;
    this.paymentHandleService.editSavedPaymentHandle(payload).subscribe(
      (res) => {
        this.setupConfigProvider.replacePaymentHandle(this.card.id, res);
        this.loading = false;
        this.ok.emit();
      },
      (err) => {
        this.loading = false;
        if (err.status === 0) {
          return;
        }
        this.utilService.handleErrors(new Error('MESSAGES.API_ERROR'));
      }
    );
  }
}

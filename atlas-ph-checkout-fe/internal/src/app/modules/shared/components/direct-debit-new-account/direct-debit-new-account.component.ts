import { Component, Input, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  Validators
} from '@angular/forms';
import { Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { CommunicationProvider } from '../../../../services/communication.provider';
import { ConfigService } from '../../../../services/config.service';
import { EventData } from '../../../../services/event.service';
import { PaymentFailureService } from '../../../../services/payment-failure.service';
import {
  PAYMENT_HANDLE_ACTION_TYPES,
  PaymentHandleService
} from '../../../../services/payment-handle.service';
import { RedirectionHandlerService } from '../../../../services/redirection-handler.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { UtilService } from '../../../../services/util.service';
import {
  DIRECT_DEBIT_FIELDS,
  DIRECT_DEBIT_VALIDATORS,
  getPayloadData
} from '../../../../utils/direct-debit.utils';

@Component({
  selector: 'app-direct-debit-new-account',
  templateUrl: './direct-debit-new-account.component.html',
  styleUrls: ['./direct-debit-new-account.component.scss']
})
export class DirectDebitNewAccountComponent implements OnInit {
  @Input() account: any;

  address: any;
  paymentInProgress: boolean;
  payButtonClicked = false;
  isEditFlow = false;
  errorMsg: string;
  accountForm: FormGroup;
  isMobileLayout: boolean;
  paymentMethod :any;
  directDebitFields:any;
  fieldValidators:any;
  theme: string = '';

  constructor(
    private fb: FormBuilder,
    public paymentHandleService: PaymentHandleService,
    public setupConfigProvider: SetupConfigProvider,
    private utilService: UtilService,
    private redirectionHandlerService: RedirectionHandlerService,
    private communicationProvider: CommunicationProvider,
    private router: Router,
    private configService: ConfigService,
    private paymentFailureService: PaymentFailureService,
    public translate: TranslateService
  ) {
    this.paymentMethod = this.setupConfigProvider.directDebitType;
    this.directDebitFields = DIRECT_DEBIT_FIELDS[this.paymentMethod] || [];
    this.fieldValidators = DIRECT_DEBIT_VALIDATORS[this.paymentMethod] || {};
  }

  ngOnInit(): void {
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
    this.buildNewAccountForm();
    this.theme = this.setupConfigProvider.theme;
    if (this.account) {
      this.isEditFlow = true;
      this.addAdditionalFieldsToForm();
      this.populateValuesForEditFlow();
    } else {
      this.addAdditionalFieldsToForm();
    }
  }

  onNewAddressSelected(address: any) {
    this.address = address;
    this.paymentHandleService.setBillingAddress(address);
  }

  buildNewAccountForm() {
    this.accountForm = this.fb.group({
      accountHolderName: ['', this.fieldValidators.accountHolderName]
    });
  }

  addAdditionalFieldsToForm() {
    if (!this.isEditFlow) {
      this.accountForm.addControl(
        'accountNumber',
        new FormControl('', this.fieldValidators.accountNumber)
      );
      this.accountForm.addControl(
        'saveAccountDetails',
        new FormControl(false, Validators.required)
      );
    }
    if (this.directDebitFields.length > 0) {
      this.directDebitFields.forEach((field) => {
        this.accountForm.addControl(
          field,
          new FormControl('', this.fieldValidators[field])
        );
      });
    }
  }

  populateValuesForEditFlow() {
    const paymentMethodObj = this.account[this.paymentMethod.toLowerCase()];
    this.accountForm
      .get('accountHolderName')
      .setValue(paymentMethodObj.accountHolderName);
    if (this.directDebitFields.length > 0) {
      this.directDebitFields.forEach((field) => {
        this.accountForm.get(field).setValue(paymentMethodObj[field]);
      });
      this.accountForm.get('accountHolderName').markAsDirty();
      this.accountForm.get('accountHolderName').markAsTouched();
      this.directDebitFields.forEach((field) => {
        this.accountForm.get(field).markAsDirty();
        this.accountForm.get(field).markAsTouched();
      });
    }
  }

  isInputValid(): boolean {
    this.errorMsg = '';
    this.trimCardHolderName();
    if (!this.accountForm.valid || !this.paymentHandleService.isValidAmount) {
      this.utilService.markControlsAsDirty(this.accountForm);
      return false;
    }
    return true;
  }

  pay() {
    if (!this.isInputValid()) {
      return;
    }
    this.paymentInProgress = true;
    let payload = getPayloadData(
      this.paymentMethod,
      this.accountForm,
      this.directDebitFields,
      false
    );
    const saveAccount = this.accountForm.get('saveAccountDetails').value;

    const observable = saveAccount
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
        true
      );
    }
  }

  onHandleFailure() {
    this.paymentInProgress = false;
  }

  private trimCardHolderName() {
    let value = (this.accountForm.get('accountHolderName').value || '').trim();
    this.accountForm.get('accountHolderName').setValue(value);
    this.accountForm.markAsDirty();
  }
}

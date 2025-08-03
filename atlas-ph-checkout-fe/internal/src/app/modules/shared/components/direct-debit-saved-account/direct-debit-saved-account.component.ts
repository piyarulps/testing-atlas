import { Component, Input, OnInit, SimpleChanges } from '@angular/core';
import { Router } from '@angular/router';
import { AddressService } from '../../../../services/address.service';
import { CommunicationProvider } from '../../../../services/communication.provider';
import { ConfigService } from '../../../../services/config.service';
import {
  SavedAddress,
  SavedPaymentHandle
} from '../../../../services/customer-saved-details.service';
import {
  EVENT_TYPES,
  EventData,
  EventService
} from '../../../../services/event.service';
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
  updateAdditionalPayloadDetails
} from '../../../../utils/direct-debit.utils';

@Component({
  selector: 'app-direct-debit-saved-account',
  templateUrl: './direct-debit-saved-account.component.html',
  styleUrls: ['./direct-debit-saved-account.component.scss']
})
export class DirectDebitSavedAccountComponent implements OnInit {
  @Input() savedAccounts: SavedPaymentHandle[] = [];

  isMobileLayout: boolean;
  selectedAccount: SavedPaymentHandle;
  accountToBeDeleted: SavedPaymentHandle;
  accountBeingEdited: SavedPaymentHandle;
  visibleAccounts: SavedPaymentHandle[] = [];
  selectedAddress: any;
  showDeleteAccountPopup: boolean;
  startIndexOfPage = 0;
  pageSize = 3;
  merchantConfig: any = {};
  isPayOut: boolean;
  paymentMethod :any;
  paymentMethodLowerCase:any;
  directDebitFields:any;

  constructor(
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
    this.paymentMethod = this.setupConfigProvider.directDebitType;
    this.paymentMethodLowerCase =
    this.paymentMethod && this.paymentMethod.toLowerCase();
    this.directDebitFields  = DIRECT_DEBIT_FIELDS[this.paymentMethod] || [];
  }

  ngOnInit() {
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
    this.isPayOut = this.setupConfigProvider.payout;
    this.showAccounts();
  }

  ngOnChanges(changes: SimpleChanges) {
    this.showAccounts();
    const selectedAccount = this.visibleAccounts.find((v: any) => {
      return (
        v.paymentHandleTokenFrom ===
        (this.selectedAccount && this.selectedAccount.paymentHandleToken)
      );
    });
    if (this.selectedAccount && selectedAccount) {
      this.selectAccount(selectedAccount);
    }
  }

  private showAccounts() {
    this.visibleAccounts = this.savedAccounts.slice(
      this.startIndexOfPage,
      this.pageSize + this.startIndexOfPage
    );
  }

  nextPage() {
    if (this.startIndexOfPage + this.pageSize > this.savedAccounts.length) {
      return;
    }
    this.startIndexOfPage += this.pageSize;
    this.showAccounts();
  }

  prevPage() {
    if (this.startIndexOfPage < 0) {
      return;
    }
    this.startIndexOfPage -= this.pageSize;
    this.showAccounts();
  }

  canShowNextPageLink() {
    return this.startIndexOfPage + this.pageSize < this.savedAccounts.length;
  }

  canShowPrevPageLink() {
    return this.startIndexOfPage;
  }

  selectAccount(savedAccount: any) {
    this.selectedAccount = savedAccount;
    if (this.selectedAccount.billingDetailsId) {
      this.selectedAddress = this.setupConfigProvider.savedAddresses.find(
        (address: SavedAddress) => {
          return this.selectedAccount.billingDetailsId === address.id;
        }
      );
    } else {
      this.selectedAddress = this.selectedAccount.billingDetails;
    }
  }

  editAccount(account: any) {
    this.accountBeingEdited = account;
  }

  showDeleteAccountConfirmation(account: any) {
    this.utilService.wkFix(false);
    this.accountToBeDeleted = account;
  }

  deleteAccount() {
    const paymentHandleToken = this.accountToBeDeleted.paymentHandleToken;
    this.eventService.emit({
      type: EVENT_TYPES.SHOW_LOADER,
      data: null
    });
    this.paymentHandleService
      .deleteSavedPaymentHandle(paymentHandleToken, this.paymentMethod)
      .subscribe(
        (res) => {
          this.setupConfigProvider.deletePaymentHandle(this.accountToBeDeleted);
          this.utilService.wkFix(true);
          this.accountToBeDeleted = undefined;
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
          this.accountToBeDeleted = undefined;
          if (err.status === 0) {
            return;
          }
          this.utilService.handleErrors(new Error('MESSAGES.API_ERROR'));
        }
      );
  }

  pay() {
    if (!this.paymentHandleService.isValidAmount) {
      return;
    }
    let payload: any = {};
    payload.paymentHandleTokenFrom = this.selectedAccount.paymentHandleToken;
    payload.billingDetails = this.selectedAccount.billingDetailsId
      ? {
          id: this.selectedAccount.billingDetailsId
        }
      : this.selectedAccount.billingDetails;
    payload = updateAdditionalPayloadDetails(payload, this.paymentMethod);
    if (this.paymentMethod === 'ACH') {
      payload.ach.accountType = this.selectedAccount.ach.accountType;
    }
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
        () => {},
        eventData,
        true
      );
    }
  }

  handlePaymentHandleFailure(error: any) {
    if (error.status === 0) {
      return;
    }
    this.paymentFailureService.heading = 'Payment Failed!';
    this.paymentFailureService.message =
      'We are facing technical difficulties at the moment. ' +
      'Please try again after some time.';
    const url = this.isMobileLayout ? `/mobile/failure` : `/desktop/failure`;
    this.router.navigate([url]);
  }

  closeEditAccount() {
    this.accountBeingEdited = undefined;
  }
}

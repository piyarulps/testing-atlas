import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  ViewChild
} from '@angular/core';
import { ConfigService } from '../../../../services/config.service';
import { PaymentHandleService } from '../../../../services/payment-handle.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { UtilService } from '../../../../services/util.service';
import { getPayloadData } from '../../../../utils/direct-debit.utils';
import { DirectDebitNewAccountComponent } from '../direct-debit-new-account/direct-debit-new-account.component';

@Component({
  selector: 'app-direct-debit-edit-account',
  templateUrl: './direct-debit-edit-account.component.html',
  styleUrls: ['./direct-debit-edit-account.component.scss']
})
export class DirectDebitEditAccountComponent implements OnInit {
  @ViewChild(DirectDebitNewAccountComponent)
  newAccountComponent: DirectDebitNewAccountComponent;

  @Input()
  account: any;

  @Output()
  ok = new EventEmitter();

  @Output()
  cancel = new EventEmitter();

  isMobileLayout: boolean;
  address: any;
  loading = false;

  constructor(
    private paymentHandleService: PaymentHandleService,
    public setupConfigProvider: SetupConfigProvider,
    private utilService: UtilService,
    private configService: ConfigService
  ) {}

  ngOnInit() {
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
    this.address = null;
  }

  onNewAddressSelected(address: any) {
    this.address = address;
    this.paymentHandleService.setBillingAddress(address);
  }

  save() {
    if (!this.newAccountComponent.isInputValid()) {
      return;
    }
    let payload = getPayloadData(
      this.newAccountComponent.paymentMethod,
      this.newAccountComponent.accountForm,
      this.newAccountComponent.directDebitFields,
      true
    );
    payload.paymentHandleTokenFrom = this.account.paymentHandleToken;

    this.loading = !this.isMobileLayout;
    this.paymentHandleService.editSavedPaymentHandle(payload).subscribe(
      (res) => {
        this.setupConfigProvider.replacePaymentHandle(this.account.id, res);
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

import { Component, Input, OnChanges, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PaymentFailureService } from '../../../../services/payment-failure.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { CommunicationProvider } from './../../../../services/communication.provider';
import { ConfigService } from './../../../../services/config.service';
import {
  EVENT_TYPES,
  EventData,
  EventService
} from './../../../../services/event.service';
import {
  PAYMENT_HANDLE_ACTION_TYPES,
  PaymentHandleService
} from './../../../../services/payment-handle.service';
import { RedirectionHandlerService } from './../../../../services/redirection-handler.service';

@Component({
  selector: 'app-neteller',
  templateUrl: 'neteller.component.html',
  styleUrls: ['neteller.component.scss']
})
export class NetellerComponent implements OnInit, OnChanges {
  @Input()
  isDirectRedirect: boolean;

  loading: boolean = false;
  isMobileLayout: boolean = false;
  neteller: any;
  payout: boolean;

  constructor(
    private communication: CommunicationProvider,
    private paymentHandleService: PaymentHandleService,
    private redirectionHandleService: RedirectionHandlerService,
    private configService: ConfigService,
    private setupConfigProvider: SetupConfigProvider,
    private paymentFailureService: PaymentFailureService,
    private router: Router,
    private eventService: EventService
  ) {}

  ngOnInit(): void {
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
    this.neteller = this.setupConfigProvider.paymentMethodDetails.neteller;
    this.payout = this.setupConfigProvider.payout;
    this.autoClickPay();
    this.setupConfigProvider.configurationReceived$.subscribe((data) => {
      this.neteller = this.setupConfigProvider.paymentMethodDetails.neteller;
      this.payout = this.setupConfigProvider.payout;
      this.autoClickPay();
    });
  }

  ngOnChanges(): void {
    this.autoClickPay();
  }

  private autoClickPay() {
    if (this.isDirectRedirect && this.neteller) {
      this.pay();
    }
  }

  pay() {
    if (this.loading) {
      return;
    }
    this.loading = true;
    let paymentHandle = {
      paymentType: 'NETELLER',
      neteller: this.neteller
    };
    this.paymentHandleService.setBillingAddress(
      this.setupConfigProvider.billingAddress
    );
    this.paymentHandleService.createPaymentHandle(paymentHandle).subscribe(
      (response) => {
        this.onPaymentHandleResponse(response);
      },
      (error) => {
        this.handlePaymentHandleFailure(error);
      }
    );
    this.eventService.emit({
      type: EVENT_TYPES.AUTH_IN_PROGRESS,
      data: {
        paymentType: 'NETELLER',
        details: '',
        message: 'WARNINGS.REDIRECT_NETELLER'
      }
    });
  }

  private onPaymentHandleResponse(response: any) {
    const eventData: EventData = {
      paymentType: 'NETELLER',
      details: '',
      message: 'WARNINGS.PAYMENT_IN_PROCESS_AT_NETELLER_WEBSITE'
    };
    if (response.action === PAYMENT_HANDLE_ACTION_TYPES.NONE) {
      this.communication.sendPaymentHandlePayable(null, response);
    } else if (response.action === PAYMENT_HANDLE_ACTION_TYPES.REDIRECT) {
      this.redirectionHandleService.handleRedirectFlow(
        response,
        () => {
          this.communication.sendPaymentHandlePayable(null, response);
        },
        () => {
          this.onHandleFailure();
        },
        eventData,
        true
      );
    }
  }

  handlePaymentHandleFailure(err: any) {
    this.loading = false;
    if (err.status === 0) {
      return;
    }
    this.paymentFailureService.heading = this.payout
      ? 'Withdraw Failed!'
      : 'Payment Failed!';
    this.paymentFailureService.message =
      'We are facing technical difficulties at the moment. ' +
      'Please try again after some time.';
    const url = this.isMobileLayout ? `/mobile/failure` : `/desktop/failure`;
    this.router.navigate([url]);
  }

  private onHandleFailure() {
    this.loading = false;
  }
}

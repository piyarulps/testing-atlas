import { Component, Input, OnInit } from '@angular/core';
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
  selector: 'app-skrill',
  templateUrl: 'skrill.component.html',
  styleUrls: ['skrill.component.scss']
})
export class SkrillComponent implements OnInit {
  loading: boolean = false;
  isMobileLayout: boolean;
  payout: boolean;
  skrill: any;

  @Input()
  paymentHandle: any;

  @Input()
  isDirectRedirect: boolean;

  constructor(
    private communication: CommunicationProvider,
    private paymentHandleService: PaymentHandleService,
    private setupConfigProvider: SetupConfigProvider,
    private redirectionHandleService: RedirectionHandlerService,
    private configService: ConfigService,
    private paymentFailureService: PaymentFailureService,
    private router: Router,
    private eventService: EventService
  ) {}

  ngOnInit() {
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
    this.skrill = this.setupConfigProvider.paymentMethodDetails.skrill;
    if (this.paymentHandle) {
      this.loading = true;
      this.onPaymentHandleResponse(this.paymentHandle);
    }
    this.payout = this.setupConfigProvider.payout;
    this.autoClickPay();
  }

  pay() {
    if (this.loading) {
      return;
    }
    this.loading = true;
    let paymentHandle = {
      paymentType: 'SKRILL',
      skrill: this.skrill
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
        paymentType: 'SKRILL',
        details: '',
        message: 'WARNINGS.REDIRECT_SKRILL'
      }
    });
  }

  private autoClickPay() {
    if (this.isDirectRedirect && this.skrill) {
      this.pay();
    }
  }

  private onPaymentHandleResponse(response: any) {
    const eventData: EventData = {
      paymentType: 'SKRILL',
      details: '',
      message: 'WARNINGS.PAYMENT_IN_PROCESS_AT_SKRILL_WEBSITE'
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

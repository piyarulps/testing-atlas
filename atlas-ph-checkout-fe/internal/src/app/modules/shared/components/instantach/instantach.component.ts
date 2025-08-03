import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import {
  EVENT_TYPES,
  EventData,
  EventService
} from './../../../../services/event.service';

import { CommunicationProvider } from '../../../../services/communication.provider';
import { ConfigService } from '../../../../services/config.service';
import { PaymentFailureService } from '../../../../services/payment-failure.service';
import {
  PAYMENT_HANDLE_ACTION_TYPES,
  PaymentHandleService
} from '../../../../services/payment-handle.service';
import { RedirectionHandlerService } from '../../../../services/redirection-handler.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';

@Component({
  selector: 'app-instantach',
  templateUrl: 'instantach.component.html',
  styleUrls: ['instantach.component.scss']
})
export class InstantACHComponent implements OnInit {
  loading: boolean = false;
  isMobileLayout: boolean;
  payout: boolean;
  instantach: any;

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
    this.payout = this.setupConfigProvider.payout;
    this.instantach = this.setupConfigProvider.paymentMethodDetails.instantach;
    if (
      !this.payout &&
      this.instantach !== null &&
      this.instantach !== undefined
    ) {
      delete this.instantach['paymentId'];
    }
    if (this.paymentHandle) {
      this.loading = true;
      this.onPaymentHandleResponse(this.paymentHandle);
    }
    this.autoClickPay();
  }

  pay() {
    if (this.loading) {
      return;
    }
    this.loading = true;
    let paymentHandle = {
      paymentType: 'INSTANTACH',
      instantach: this.instantach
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
        paymentType: 'INSTANTACH',
        details: '',
        message: 'WARNINGS.REDIRECT_IACH'
      }
    });
  }

  private autoClickPay() {
    if (this.isDirectRedirect && this.instantach) {
      this.pay();
    }
  }

  private onPaymentHandleResponse(response: any) {
    const eventData: EventData = {
      paymentType: 'INSTANTACH',
      details: '',
      message: 'WARNINGS.PAYMENT_IN_PROCESS_AT_IACH_WEBSITE'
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
    const mode = this.payout ? 'Withdraw' : 'Payment';
    this.paymentFailureService.heading = `${mode} Failed!`;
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

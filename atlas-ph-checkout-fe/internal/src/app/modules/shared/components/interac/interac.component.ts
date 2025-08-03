import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { CommunicationProvider } from '../../../../services/communication.provider';
import { ConfigService } from '../../../../services/config.service';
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

@Component({
  selector: 'app-interac',
  templateUrl: 'interac.component.html',
  styleUrls: ['interac.component.scss']
})
export class InteracComponent implements OnInit {
  loading: boolean = false;
  isMobileLayout: boolean;
  payout: boolean;
  interac: any;

  @Input()
  paymentHandle: any;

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
    this.interac = this.setupConfigProvider.paymentMethodDetails.interac;
    if (this.paymentHandle) {
      this.loading = true;
      this.onPaymentHandleResponse(this.paymentHandle);
    }
    this.payout = this.setupConfigProvider.payout;
  }

  pay() {
    if (this.loading) {
      return;
    }
    this.loading = true;
    let paymentHandle = {
      paymentType: 'INTERAC',
      interac: this.interac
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
        paymentType: 'INTERAC',
        details: '',
        message: 'WARNINGS.REDIRECT_INTERAC'
      }
    });
  }

  private onPaymentHandleResponse(response: any) {
    const eventData: EventData = {
      paymentType: 'INTERAC',
      details: '',
      message: 'WARNINGS.PAYMENT_IN_PROCESS_AT_INTERAC_WEBSITE'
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

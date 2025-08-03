import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommunicationProvider } from './../../../../services/communication.provider';

import { ConfigService } from './../../../../services/config.service';
import {
  EVENT_TYPES,
  EventData,
  EventService
} from './../../../../services/event.service';
import { PaymentFailureService } from './../../../../services/payment-failure.service';
import { PaymentHandleService } from './../../../../services/payment-handle.service';
import { RedirectionHandlerService } from './../../../../services/redirection-handler.service';

import { SetupConfigProvider } from './../../../../services/setup-config.provider';

@Component({
  selector: 'app-paysafecash',
  templateUrl: 'paysafecash.component.html',
  styleUrls: ['paysafecash.component.scss']
})
export class PaysafeCashComponent implements OnInit {
  loading = false;
  isMobileLayout: boolean;
  eventData: EventData = {
    paymentType: 'PAYSAFECASH'
  };
  payout: boolean;

  @Input()
  paymentHandle: any;

  @Input()
  isDirectRedirect: boolean;

  constructor(
    public paymentHandleService: PaymentHandleService,
    private communication: CommunicationProvider,
    private redirectionHandlerService: RedirectionHandlerService,
    private setupConfigProvider: SetupConfigProvider,
    private router: Router,
    private paymentFailureService: PaymentFailureService,
    private configService: ConfigService,
    private eventService: EventService
  ) {}

  ngOnInit() {
    this.payout = this.setupConfigProvider.payout;
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
    if (this.paymentHandle) {
      this.loading = true;
      this.handlePaymentHandleResponse(this.paymentHandle);
    }
    this.autoClickPay();
  }

  pay() {
    if (this.loading || !this.paymentHandleService.isValidAmount) {
      return;
    }
    this.loading = true;
    this.eventData.heading = 'Waiting for Response...';
    this.paymentHandleService
      .createApmPaymentHandle(
        this.preparePaymentHandleRequest(),
        this.eventData
      )
      .subscribe(
        (resp: any) => {
          this.handlePaymentHandleResponse(resp);
        },
        (err: any) => {
          this.handlePaymentHandleFailure(err);
        }
      );
    this.eventService.emit({
      type: EVENT_TYPES.AUTH_IN_PROGRESS,
      data: {
        paymentType: 'PAYSAFECASH',
        details: '',
        message: 'WARNINGS.REDIRECT_PAYSAFECASH'
      }
    });
  }

  private autoClickPay() {
    if (this.isDirectRedirect) {
      this.pay();
    }
  }

  preparePaymentHandleRequest() {
    let paymentHandle = {} as any;
    paymentHandle.paymentType = 'PAYSAFECASH';
    paymentHandle.paysafecash = {
      consumerId:
        this.setupConfigProvider.paymentMethodDetails &&
        this.setupConfigProvider.paymentMethodDetails.paysafecash &&
        this.setupConfigProvider.paymentMethodDetails.paysafecash.consumerId
    };
    this.paymentHandleService.setBillingAddress(
      this.setupConfigProvider.billingAddress
    );
    return paymentHandle;
  }

  handlePaymentHandleResponse(resp: any) {
    this.eventData.message =
      'WARNINGS.PAYMENT_IN_PROCESS_AT_PAYSAFE_CASH_WEBSITE';
    this.redirectionHandlerService.handleRedirectFlow(
      resp,
      () => {
        this.communication.sendPaymentHandlePayable(null, resp);
      },
      (err: any) => {
        this.onHandleFailure();
      },
      this.eventData,
      true
    );
  }

  handlePaymentHandleFailure(err: any) {
    this.loading = false;
    if (err.status === 0) {
      return;
    }
    this.paymentFailureService.heading = 'Payment Failed!';
    this.paymentFailureService.message =
      'We are facing technical difficulties at the moment. ' +
      'Please try again after some time.';
    const url = this.isMobileLayout ? `/mobile/failure` : `/desktop/failure`;
    this.router.navigate([url]);
  }

  onHandleFailure() {
    this.loading = false;
  }
}

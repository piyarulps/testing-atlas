import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { ConfigService } from './../../../../services/config.service';
import {
  EVENT_TYPES,
  EventData,
  EventService
} from './../../../../services/event.service';
import { PaymentFailureService } from './../../../../services/payment-failure.service';
import {
  PAYMENT_HANDLE_ACTION_TYPES,
  PaymentHandleService
} from './../../../../services/payment-handle.service';
import { RedirectionHandlerService } from './../../../../services/redirection-handler.service';

import { CommunicationProvider } from './../../../../services/communication.provider';
import { SetupConfigProvider } from './../../../../services/setup-config.provider';

@Component({
  selector: 'app-paysafecard',
  templateUrl: 'paysafecard.component.html',
  styleUrls: ['./paysafecard.component.scss']
})
export class PaysafeCardComponent implements OnInit {
  loading: boolean = false;
  isMobileLayout: boolean;
  eventData: EventData = {
    paymentType: 'PAYSAFECARD'
  };
  payout: boolean;

  @Input()
  paymentHandle: any;

  @Input()
  isDirectRedirect: boolean;

  constructor(
    private communication: CommunicationProvider,
    public paymentHandleService: PaymentHandleService,
    private redirectionHandleService: RedirectionHandlerService,
    private setupConfigProvider: SetupConfigProvider,
    private router: Router,
    private paymentFailureService: PaymentFailureService,
    private configService: ConfigService,
    private eventService: EventService
  ) {}

  ngOnInit(): void {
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
        (response) => {
          this.handlePaymentHandleResponse(response);
        },
        (error) => {
          this.handlePaymentHandleFailure(error);
        }
      );
    this.eventService.emit({
      type: EVENT_TYPES.AUTH_IN_PROGRESS,
      data: {
        paymentType: 'PAYSAFECARD',
        details: '',
        message: 'WARNINGS.REDIRECT_PAYSAFECARD'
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
    paymentHandle.paymentType = 'PAYSAFECARD';
    paymentHandle.paysafecard = {
      consumerId:
        this.setupConfigProvider.paymentMethodDetails &&
        this.setupConfigProvider.paymentMethodDetails.paysafecard &&
        this.setupConfigProvider.paymentMethodDetails.paysafecard.consumerId
    };
    this.paymentHandleService.setBillingAddress(
      this.setupConfigProvider.billingAddress
    );
    return paymentHandle;
  }

  handlePaymentHandleResponse(resp: any) {
    this.eventData.message =
      'WARNINGS.PAYMENT_IN_PROCESS_AT_PAYSAFE_CARD_WEBSITE';
    if (resp.action === PAYMENT_HANDLE_ACTION_TYPES.NONE) {
      this.communication.sendPaymentHandlePayable(null, resp);
    } else if (resp.action === PAYMENT_HANDLE_ACTION_TYPES.REDIRECT) {
      this.redirectionHandleService.handleRedirectFlow(
        resp,
        () => {
          this.communication.sendPaymentHandlePayable(null, resp);
        },
        () => {
          this.onHandleFailure();
        },
        this.eventData,
        true
      );
    }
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

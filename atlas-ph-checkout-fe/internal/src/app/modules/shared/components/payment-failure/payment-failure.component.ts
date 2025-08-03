import { DOCUMENT } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CommunicationProvider } from './../../../../services/communication.provider';

import { CheckoutExpiryType } from '../../../../constants/checkout-expiry-type';

import { ConfigService } from '../../../../services/config.service';
import { PaymentFailureService } from '../../../../services/payment-failure.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { UtilService } from '../../../../services/util.service';

@Component({
  selector: 'app-payment-failure',
  templateUrl: './payment-failure.component.html',
  styleUrls: ['./payment-failure.component.scss']
})
export class PaymentFailureComponent implements OnInit {
  FAILURE_HEADING = 'MESSAGES.PAYMENT_DECLINED';
  FAILURE_MESSAGE = 'MESSAGES.PAYMENT_DECLINED_DESCRITION';

  EXPIRY_HEADING = 'Session Expired!';
  EXPIRY_MESSAGE = 'MESSAGES.TRANSACTION_TIMEDOUT_DESCRIPTION';
  PAYMENT_HANDLE_EXPIRY_MESSAGE =
    "Successful payment will reflect in your account balance within 15 min. If it doesn't, please retry your payment";

  failureHeading: string;
  failureMessage: string;

  showCopiedMessage = false;
  isMobileLayout: boolean;

  constructor(
    public activatedRoute: ActivatedRoute,
    public setupConfig: SetupConfigProvider,
    private paymentFailureService: PaymentFailureService,
    public utilService: UtilService,
    private configService: ConfigService,
    private communicationProvider: CommunicationProvider,
    @Inject(DOCUMENT) private document: Document
  ) {
    this.setHeadingAndMessage();
  }

  setHeadingAndMessage() {
    const isExpiry =
      (this.activatedRoute.snapshot.url &&
        this.activatedRoute.snapshot.url[0] &&
        this.activatedRoute.snapshot.url[0].path) === 'expired';
    const customMessage =
      this.activatedRoute.snapshot.queryParams.customMessage;

    if (isExpiry) {
      this.failureHeading = this.EXPIRY_HEADING;
      switch (Number(this.activatedRoute.snapshot.queryParams.expiryType)) {
        case CheckoutExpiryType.idle:
        case CheckoutExpiryType.savedInstrument:
          this.failureMessage = this.EXPIRY_MESSAGE;
          break;
        case CheckoutExpiryType.paymentHandle:
          this.failureMessage = this.PAYMENT_HANDLE_EXPIRY_MESSAGE;
          break;
      }
    } else if (
      !this.utilService.isNullOrEmpty(customMessage) &&
      customMessage !== 'undefined'
    ) {
      this.failureHeading =
        this.paymentFailureService.heading || this.FAILURE_HEADING;
      this.failureMessage = customMessage;
    } else {
      this.failureHeading =
        this.paymentFailureService.heading || this.FAILURE_HEADING;
      this.failureMessage =
        this.paymentFailureService.message || this.FAILURE_MESSAGE;
      this.resetPaymentFailureMessages();
    }
  }

  copyID(event: any) {
    event.preventDefault();
    const textBox = this.document.createElement('textarea');
    textBox.style.height = '0';
    textBox.value = this.setupConfig.instanceId;
    this.document.body.appendChild(textBox);
    textBox.focus();
    textBox.select();
    this.document.execCommand('copy');
    this.document.body.removeChild(textBox);
    this.showCopiedMessage = true;
    setTimeout(() => {
      this.showCopiedMessage = false;
    }, 3000);
  }

  resetPaymentFailureMessages() {
    this.paymentFailureService.heading = '';
    this.paymentFailureService.message = '';
  }

  ngOnInit() {
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
  }

  close() {
    this.communicationProvider.sendClose();
  }
}

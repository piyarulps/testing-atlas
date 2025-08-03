import { Component, ElementRef, Input, OnDestroy, OnInit } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { CommunicationProvider } from '../../../../services/communication.provider';
import { ConfigService } from '../../../../services/config.service';
import { EventData } from '../../../../services/event.service';
import { PaymentHandleService } from '../../../../services/payment-handle.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { PaymentFailureService } from './../../../../services/payment-failure.service';
import { UtilService } from './../../../../services/util.service';

@Component({
  selector: 'app-sightline',
  templateUrl: 'sightline.component.html',
  styleUrls: ['./sightline.component.scss']
})
export class SightlineComponent implements OnDestroy, OnInit {
  sightlinePageUrl: any;
  isSightlinePageLoadedSuccessfully = false;
  showSightlinePageLoadError = false;
  eventData: EventData = {
    paymentType: 'SIGHTLINE'
  };
  loading: boolean;
  sightline: any;
  loadIframeInFullScreen: boolean;
  isMobileLayout: boolean;
  amountUpdatedSubscription: Subscription;
  messageListener = this.onMessage.bind(this);
  dimensions = {
    bottom: 0,
    height: 300,
    left: 0,
    right: 0,
    top: 0,
    width: 0
  };

  @Input()
  paymentHandle: any;

  constructor(
    private setupConfigProvider: SetupConfigProvider,
    private paymentHandleService: PaymentHandleService,
    private router: Router,
    private domSanitizer: DomSanitizer,
    private paymentFailureService: PaymentFailureService,
    private communicationProvider: CommunicationProvider,
    private configService: ConfigService,
    private elementRef: ElementRef,
    private utilService: UtilService
  ) {}

  ngOnInit() {
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
    this.registerListeners();
    if (!this.paymentHandle) {
      this.renderSightlinePage();
    } else {
      this.onSightlinePaymentHandleCreate(this.paymentHandle);
    }
  }

  ngOnDestroy() {
    this.unRegisterListeners();
  }

  private registerListeners() {
    window.addEventListener('message', this.messageListener);
    this.amountUpdatedSubscription =
      this.setupConfigProvider.amountUpdated$.subscribe(() => {
        this.paymentHandle = undefined;
        this.sightlinePageUrl = undefined;
        this.ngOnInit();
      });
  }

  private unRegisterListeners() {
    window.removeEventListener('message', this.messageListener);
    if (this.amountUpdatedSubscription) {
      this.amountUpdatedSubscription.unsubscribe();
    }
  }

  private renderSightlinePage() {
    if (this.loading || !this.paymentHandleService.isValidAmount) {
      return;
    }
    this.loading = true;
    this.eventData.heading = 'Waiting for Response...';
    const sightline = this.setupConfigProvider.paymentMethodDetails.sightline;
    const payload = {
      paymentType: 'SIGHTLINE',
      singleUseCustomerToken: this.setupConfigProvider.customerId,
      profile: this.setupConfigProvider.customer,
      sightline: {
        consumerId: sightline && sightline.consumerId,
        ssn: sightline && sightline.ssn,
        last4ssn: sightline && sightline.last4ssn,
        transactionFee: sightline && sightline.transactionFee
      }
    };
    const billingAddress = this.setupConfigProvider.billingAddress as any;
    billingAddress.street1 = billingAddress.street;
    this.paymentHandleService.setBillingAddress(
      this.setupConfigProvider.billingAddress
    );
    this.paymentHandleService
      .createApmPaymentHandle(payload, {}, true)
      .subscribe(
        (res) => {
          this.onSightlinePaymentHandleCreate(res);
        },
        (err) => {
          this.handlePaymentHandleFailure(err);
        }
      );
  }

  private onSightlinePaymentHandleCreate(res: any) {
    this.paymentHandle = res;
    try {
      this.sightlinePageUrl = res.links.find(
        (v: any) => v.rel === 'redirect_payment'
      ).href;
      this.sightlinePageUrl = this.domSanitizer.bypassSecurityTrustResourceUrl(
        this.sightlinePageUrl
      );
    } catch (ex) {
      this.handlePaymentHandleFailure(ex);
    }
  }

  private handlePaymentHandleFailure(err: any) {
    this.loading = false;
    if (err.status === 0) {
      return;
    }
    this.paymentFailureService.heading = 'Payment Failed!';
    this.paymentFailureService.message =
      'We are facing technical difficulties at the moment. ' +
      'Please try again after some time.';
    this.navigate('/failure');
  }

  onSightlineIframeLoad() {
    setTimeout(() => {
      if (!this.isSightlinePageLoadedSuccessfully) {
        this.loading = false;
        this.showSightlinePageLoadError = true;
      }
    }, 30000);
  }

  private onMessage(event: MessageEvent) {
    const message = event.data;
    const nonFullScreenRoutes = [
      'payment',
      'session-expired',
      'standalonecredit'
    ];
    if (message.event === 'send_parent_context') {
      this.isSightlinePageLoadedSuccessfully = true;
      this.showSightlinePageLoadError = false;
      this.loading = false;
      this.sendParentContextToIframe();
    } else if (message.event === 'page_navigation') {
      if (
        !message.data.path ||
        nonFullScreenRoutes.indexOf(message.data.path) > -1
      ) {
        this.loadIframeInFullScreen = false;
      } else {
        this.loadIframeInFullScreen = true;
      }
      if (this.isMobileLayout) {
        this.loadIframeInFullScreen
          ? this.utilService.wkFix(false)
          : this.utilService.wkFix(true);
      }
    } else if (message.event === 'update_customerop_add') {
      this.paymentHandle.customerOperation = event.data.data;
    } else if (message.event === 'REDIRECT_SUCCESS') {
      console.log('REDIRECT_SUCCESS');
      this.communicationProvider.sendPaymentHandlePayable(
        null,
        this.paymentHandle
      );
    } else if (message.event === 'REDIRECT_FAILED') {
      this.paymentFailureService.heading = `Payment Failed!`;
      this.paymentFailureService.message =
        'We are facing technical difficulties at the moment. ' +
        'Please try again after some time.';
      this.navigate('/failure');
    } else if (message.event === 'page_resize') {
      this.changeDimensions(message);
    }
    this.checkExpiry(message);
  }

  checkExpiry(message: any) {
    if (message.event === 'SESSION_EXPIRED') {
      this.paymentFailureService.heading = `Session Expired!`;
      this.paymentFailureService.message = `
      Please relaunch the payment page again to continue with the payment.`;
      this.navigate('/failure');
    }
  }

  private changeDimensions(message: any) {
    if (!(!this.isMobileLayout && this.loadIframeInFullScreen)) {
      this.dimensions = message.data;
    }
  }

  private sendParentContextToIframe() {
    setTimeout(() => {
      const data: { [key: string]: string } = {};
      data.app = 'sightline';
      data.view = 'embedded';
      data.layout = this.configService.getLayout();
      const iframeElement = this.elementRef.nativeElement.querySelector(
        'iframe'
      ) as HTMLIFrameElement;
      if (iframeElement) {
        iframeElement.contentWindow.postMessage(
          {
            event: `parent_context`,
            payload: data
          },
          '*'
        );
      }
    });
  }

  private navigate(url: string) {
    if (this.isMobileLayout) {
      this.router.navigateByUrl(`/mobile${url}`);
    } else {
      this.router.navigateByUrl(`/desktop${url}`);
    }
  }
}

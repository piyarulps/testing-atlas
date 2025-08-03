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
  selector: 'app-vippreferred',
  templateUrl: 'vippreferred.component.html',
  styleUrls: ['./vippreferred.component.scss']
})
export class VipPreferredComponent implements OnDestroy, OnInit {
  vippreferredPageUrl: any;
  eventData: EventData = {
    paymentType: 'VIPPREFERRED'
  };
  isVippreferredPageLoadedSuccessfully = false;
  showVippreferredPageLoadError = false;
  loading: boolean;
  vippreferred: any;
  loadIframeInFullScreen: boolean;
  isMobileLayout: boolean;
  savedDetailsSubscription: Subscription;
  amountUpdatedSubscription: Subscription;
  messageListener = this.onMessage.bind(this);
  askSSN: boolean;
  invalidSSN: boolean;
  ssnValue: string;
  dimensions = {
    bottom: 0,
    height: 300,
    left: 0,
    right: 0,
    top: 0,
    width: 0
  };
  private paymentHandleTokenFrom: any;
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
    private utilService: UtilService,
    private elementRef: ElementRef
  ) {}

  ngOnInit() {
    this.setupVIPPref();
  }

  setupVIPPref() {
    this.registerListeners();
    this.isMobileLayout = this.configService.getLayout() === 'mobile';
    if (!this.paymentHandle) {
      this.renderVipPreferredPage();
      this.savedDetailsSubscription =
        this.setupConfigProvider.savedCustomerDetails$.subscribe(() => {
          this.renderVipPreferredPage();
        });
    } else {
      this.onVipPreferredPaymentHandleCreate(this.paymentHandle);
    }
  }

  setPaymentHandleTokenFrom() {
    this.setupConfigProvider
      .getSavedPaymentHandles()
      .forEach((paymentHandle: any) => {
        if (paymentHandle.paymentType === 'VIPPREFERRED') {
          this.paymentHandleTokenFrom = paymentHandle.paymentHandleToken;
        }
      });
  }

  ngOnDestroy() {
    this.unRegisterListeners();
  }

  private registerListeners() {
    window.addEventListener('message', this.messageListener);
    this.amountUpdatedSubscription =
      this.setupConfigProvider.amountUpdated$.subscribe(() => {
        this.paymentHandle = undefined;
        this.vippreferredPageUrl = undefined;
        this.ngOnInit();
      });
  }

  private unRegisterListeners() {
    window.removeEventListener('message', this.messageListener);
    if (this.savedDetailsSubscription) {
      this.savedDetailsSubscription.unsubscribe();
    }
    if (this.amountUpdatedSubscription) {
      this.amountUpdatedSubscription.unsubscribe();
    }
  }

  private renderVipPreferredPage() {
    if (this.loading || !this.paymentHandleService.isValidAmount) {
      return;
    }
    this.loading = true;

    this.setPaymentHandleTokenFrom();
    this.eventData.heading = 'Waiting for Response...';
    const vippreferred =
      this.setupConfigProvider.paymentMethodDetails.vippreferred;
    let payload = {
      paymentHandleTokenFrom: this.paymentHandleTokenFrom,
      singleUseCustomerToken: this.setupConfigProvider.customerId,
      paymentType: 'VIPPREFERRED',
      profile: this.setupConfigProvider.customer,
      vippreferred: {
        consumerId: vippreferred && vippreferred.consumerId,
        registrationId: vippreferred && vippreferred.registrationId
      }
    };
    if (vippreferred && vippreferred.consumerId) {
      delete payload.vippreferred.registrationId;
    }
    const billingAddress = this.setupConfigProvider.billingAddress as any;
    billingAddress.street1 = billingAddress.street;
    this.paymentHandleService.setBillingAddress(
      this.setupConfigProvider.billingAddress
    );
    this.paymentHandleService
      .createApmPaymentHandle(payload, {}, true)
      .subscribe(
        (res) => {
          this.onVipPreferredPaymentHandleCreate(res);
        },
        (err) => {
          this.handlePaymentHandleFailure(err);
        }
      );
  }

  private onVipPreferredPaymentHandleCreate(res: any) {
    this.paymentHandle = res;
    try {
      this.vippreferredPageUrl = res.links.find(
        (v: any) => v.rel === 'redirect_payment'
      ).href;
      this.vippreferredPageUrl =
        this.domSanitizer.bypassSecurityTrustResourceUrl(
          this.vippreferredPageUrl
        );
    } catch (ex) {
      this.handlePaymentHandleFailure(ex);
    }
  }

  numericKeyDown(event: KeyboardEvent) {
    this.utilService.filterOutNonNumbericKeys(event);
  }

  submitSSN(ssn: string) {
    this.askSSN = false;
    this.setupConfigProvider.paymentMethodDetails.vippreferred =
      this.setupConfigProvider.paymentMethodDetails.vippreferred || {};
    this.setupConfigProvider.paymentMethodDetails.vippreferred.consumerId = ssn;
    this.setupVIPPref();
  }

  private handlePaymentHandleFailure(err: any) {
    this.loading = false;
    if (
      err.error &&
      err.error &&
      err.error.error &&
      (err.error.error.code === 'VIPPREFERRED-1000' ||
        err.error.error.code === 'VIPPREFERRED-1001')
    ) {
      this.askSSN = true;
      return;
    }
    if (err.status === 0) {
      return;
    }
    this.paymentFailureService.heading = 'Payment Failed!';
    this.paymentFailureService.message =
      'We are facing technical difficulties at the moment. ' +
      'Please try again after some time.';
    this.navigate('/failure');
  }

  onVippreferredIframeLoad() {
    setTimeout(() => {
      if (!this.isVippreferredPageLoadedSuccessfully) {
        this.loading = false;
        this.showVippreferredPageLoadError = true;
      }
    }, 30000);
  }

  private onMessage(event: MessageEvent) {
    const message = event.data;
    const nonFullScreenRoutes = [
      'payment',
      'session-expired',
      'standalonecredit',
      'enroll-wrapper'
    ];
    if (message.event === 'send_parent_context') {
      this.isVippreferredPageLoadedSuccessfully = true;
      this.showVippreferredPageLoadError = false;
      this.sendParentContextToIframe();
    } else if (message.event === 'page_loading') {
      this.loading = false;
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
    } else if (message.event === 'REDIRECT_SUCCESS') {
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
      data.app = 'vip-preferred';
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

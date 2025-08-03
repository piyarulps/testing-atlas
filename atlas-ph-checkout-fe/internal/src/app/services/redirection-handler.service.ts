import { Injectable } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { CommunicationEvent } from '../../../../common/communication-contract';
import { Logger, LogMessageEntity, LogType } from '../../../../utils';
import { CheckoutFailureType } from '../constants/checkout-failure-type';
import { PaymentHandleExpiry } from '../constants/payment-handle-expiry';
import { PaymentHandleStatus } from '../constants/payment-handle-status';
import { CommunicationProvider } from './communication.provider';
import { ConfigService } from './config.service';
import {
  EVENT_TYPES,
  EventData,
  EventPayload,
  EventService,
  STAGES
} from './event.service';
import { PaymentHandleService } from './payment-handle.service';
import { PopUpHandlerService } from './popup-handler.service';
import { UtilService } from './util.service';

export const REDIRECTION_EVENTS = {
  REDIRECT_SUCCESS: 'REDIRECT_SUCCESS',
  REDIRECT_FAILED: 'REDIRECT_FAILED'
};

export const LINK_TYPES = {
  ON_COMPLETED: 'on_completed',
  ON_FAILED: 'on_failed',
  ON_CANCELLED: 'on_cancelled',
  PAYMENT_REDIRECT: 'redirect_payment'
};

@Injectable()
export class RedirectionHandlerService {
  private redirectionWindow: Window;
  private successCallback: Function;
  private failureCallback: Function;
  private messageCallback = this.messageListener.bind(this);
  private timer: any;
  private edgePollingTimer: any;
  private WINDOW_CLOSE_EVENT_POLLING_TIME_IN_MS = 1000;
  private EDGE_BROWSER_PAYMENT_HANDLE_STATUS_POLLING_TIME_IN_MS = 10000;
  private navigateOnFailure: boolean;
  private paymentType: any;
  private paymentHandle: any;
  private expiryTimerRef: any;
  private paymentHandleExpired: boolean;
  eventListener: Subscription;
  redirectionWindowClosed = false;
  isThreeDSSearch = false;
  normalSearch = false;

  constructor(
    private router: Router,
    private popUpHandlerService: PopUpHandlerService,
    private eventService: EventService,
    private configService: ConfigService,
    private paymentHandleService: PaymentHandleService,
    private communicationProvider: CommunicationProvider,
    private utilService: UtilService,
    private sanitizer: DomSanitizer
  ) {
    this.registerEventsListener();
  }

  ngOninit() {
    this.isThreeDSSearch = false;
    this.normalSearch = false;
  }

  registerEventsListener() {
    this.eventListener = this.eventService.listen((event: EventPayload) => {
      if (event.type === EVENT_TYPES.CHECKOUT_CLOSE) {
        this.handleDestroyOfListener();
      }
    });
  }

  private messageListener(message: MessageEvent) {
    this.isThreeDSSearch = false;
    if (message.source === this.redirectionWindow) {
      let data = message.data;
      if (REDIRECTION_EVENTS.REDIRECT_SUCCESS === data.event) {
        this.checkPaymentHandleStatus(
          CheckoutFailureType.REDIRECT_FAILED,
          false
        );
        this.normalSearch = true;
      } else if (REDIRECTION_EVENTS.REDIRECT_FAILED === data.event) {
        this.handleFailureEvent(CheckoutFailureType.REDIRECT_FAILED);
        this.handleDestroyOfListener();
      }
    }
  }

  public checkPaymentHandleStatusTHREEDS(failureType: CheckoutFailureType) {
    this.isThreeDSSearch = true;
    this.checkPaymentHandleStatus(failureType, false);
  }

  private checkPaymentHandleStatus(
    failureType: CheckoutFailureType,
    closeCheckout: boolean
  ) {
    if (this.isThreeDSSearch && this.normalSearch) {
      return;
    }
    this.paymentHandleService
      .getPaymentHandleStatus(this.paymentHandle.paymentHandleToken)
      .subscribe(
        (handle) => {
          if (
            handle.status === PaymentHandleStatus.PAYABLE &&
            typeof this.successCallback === 'function'
          ) {
            this.successCallback();
          } else if (
            handle.paymentType === 'PAYSAFECASH' &&
            handle.status === PaymentHandleStatus.COMPLETED
          ) {
            this.successCallback();
          } else {
            this.handleFailureEvent(failureType);
          }
          this.eventService.emit({
            type: EVENT_TYPES.REDIRECT_DONE,
            data: {
              details: handle.status,
              message: closeCheckout
            }
          });
        },
        (error) => {
          this.handleErrorForPaymentHandleSearch(error, failureType);
        }
      );
  }

  private checkPaymentHandleStatusForEdge(
    failureType: CheckoutFailureType,
    closeCheckout: boolean
  ) {
    this.paymentHandleService
      .getPaymentHandleStatus(this.paymentHandle.paymentHandleToken)
      .subscribe(
        (handle) => {
          if (handle.status === PaymentHandleStatus.PAYABLE) {
            this.successCallback();
          } else if (
            handle.status === PaymentHandleStatus.FAILED ||
            handle.status === PaymentHandleStatus.CANCELLED ||
            handle.status === PaymentHandleStatus.EXPIRED ||
            handle.status === PaymentHandleStatus.INACTIVE
          ) {
            this.handleFailureEvent(failureType);
            this.eventService.emit({
              type: EVENT_TYPES.REDIRECT_DONE,
              data: {
                details: handle.status,
                message: closeCheckout
              }
            });
          }
        },
        (error) => {
          this.handleErrorForPaymentHandleSearch(error, failureType);
        }
      );
  }

  private handleErrorForPaymentHandleSearch(
    error: any,
    failureType: CheckoutFailureType
  ) {
    this.handleFailureEvent(failureType);
    this.handleDestroyOfListener();
    Logger.log(
      new LogMessageEntity(LogType.ERROR, 'GetPaymentStatus failed', { error }),
      this.configService.constructLogDetails()
    );
  }

  private handleDestroyOfListener() {
    this.successCallback = null;
    this.failureCallback = null;
    clearInterval(this.timer);
    clearInterval(this.edgePollingTimer);
    if (this.redirectionWindow) {
      this.redirectionWindow.close();
      window.removeEventListener('message', this.messageCallback);
    }
  }

  // Gets called only if the paymenttype is paypal
  public focusPaypalWindow() {
    this.redirectionWindow.focus();
  }

  private handle(
    url: string,
    successCallback: Function,
    failureCallback: Function,
    data: EventData,
    navigateOnFailure?: boolean
  ) {
    const callbacks = this.wrapCallbacks(successCallback, failureCallback);
    this.successCallback = callbacks.success;
    this.failureCallback = callbacks.failure;
    return this.popUpHandlerService
      .openPopUp(url, data.paymentType)
      .then((redirectionWindow: Window) => {
        this.redirectionWindow = redirectionWindow;
        this.navigateOnFailure = navigateOnFailure;
        this.eventService.emit({
          type: EVENT_TYPES.AUTH_IN_PROGRESS,
          data
        });
        this.eventService.emit({
          type: EVENT_TYPES.REDIRECT_LOGIC_IN_PROGRESS,
          data: {
            paymentType: data.paymentType
          }
        });
        this.redirectionWindow.focus();
        // The redirected window where the authentication(i.e. the redirected tab) is
        // taking place, will not be on the same domain as the domain where the checkout is loaded.
        // For example, if merchantA.com is loading our checkout, then the authentication
        // would be happening on atlas.com or any other of our partner payment methods
        // websites. Since the URL of the authentication tab will not be the same as
        // merchantA.com, there might be some issues when checkout tries to query the state
        // of the authentication tab or issues might occur while the authentication tab
        // tries to communicate with checkout via PostMessage since the domain of the
        // authentication tab is not same as merchantA.com. This issue is prevelant in
        // Internet Explorer and Edge browsers. Chrome, Firefox and Safari work fine,
        // as we can see whether the authentication tab is closed or not from checkout.
        // Since this solution doesn't work for Edge, we are implementing a fix where we
        // keep polling for the payment handle status. If the payment handle status is PAYABLE
        // then authentication is succcessful, else if it's FAILED or EXPIRED, then the
        // authentication has failed. If it's INITIATED or PENDING, that implies that the
        // authentication is still going on.
        const isEdgeBrowser = this.utilService.isEdgeBrowser();
        if (isEdgeBrowser) {
          this.edgePollingTimer = setInterval(() => {
            this.checkPaymentHandleStatusForEdge(
              CheckoutFailureType.REDIRECT_FAILED,
              false
            );
          }, this.EDGE_BROWSER_PAYMENT_HANDLE_STATUS_POLLING_TIME_IN_MS);
        } else {
          this.timer = setInterval(() => {
            this.checkRedirectWindowCloseEvent();
          }, this.WINDOW_CLOSE_EVENT_POLLING_TIME_IN_MS);
          window.addEventListener('message', this.messageCallback);
        }
        return Promise.resolve();
      })
      .catch((err) => {
        this.failureCallback();
        return Promise.resolve();
      });
  }

  private wrapCallbacks(success: Function, failure: Function) {
    let successWrapper = () => {
      this.eventService.emit({
        type: EVENT_TYPES.AUTH_SUCCESS,
        data: {
          paymentType: this.paymentType,
          stage: STAGES.SUCCESS
        }
      });
      clearTimeout(this.expiryTimerRef);
      success();
      this.handleDestroyOfListener();
    };
    let failureWrapper = () => {
      this.eventService.emit({
        type: EVENT_TYPES.AUTH_FAILURE,
        data: {
          paymentType: this.paymentType,
          stage: STAGES.FAILURE
        }
      });
      clearTimeout(this.expiryTimerRef);
      failure();
      this.handleDestroyOfListener();
    };
    return {
      success: successWrapper,
      failure: failureWrapper
    };
  }

  private handleFailureEvent(failureType: CheckoutFailureType) {
    if (this.failureCallback) {
      this.failureCallback();
    }
    if (this.navigateOnFailure) {
      const url =
        this.configService.getLayout() === 'mobile'
          ? `/mobile/failure`
          : `/desktop/failure`;
      this.router.navigate([url]);
    }
    Logger.log(
      new LogMessageEntity(LogType.ERROR, 'Payment failed', {
        failureType: CheckoutFailureType[failureType]
      }),
      this.configService.constructLogDetails()
    );
  }

  private checkRedirectWindowCloseEvent() {
    if (this.paymentHandleExpired) {
      this.handleDestroyOfListener();
      return;
    }
    if (this.redirectionWindow.closed) {
      this.checkPaymentHandleStatus(
        CheckoutFailureType.REDIRECT_WINDOW_CLOSED,
        false
      );
    }
  }

  public checkStatus(type: CheckoutFailureType) {
    this.checkPaymentHandleStatus(type, true);
    this.resetSearchFlags();
  }

  private resetSearchFlags() {
    this.normalSearch = false;
    this.isThreeDSSearch = false;
  }

  handleRedirectFlow(
    paymentHandle: any,
    successCallback: Function = () => {},
    failureCallback: Function = () => {},
    data: EventData,
    navigateOnFailure?: boolean,
    showPopup?: boolean
  ) {
    let redirectUrl;
    let paymentLevelTimeout;
    this.paymentHandleExpired = false;
    try {
      this.resetSearchFlags();
      const links = (paymentHandle.links || []).filter(
        (v: any) => v.rel === LINK_TYPES.PAYMENT_REDIRECT
      );
      this.paymentHandle = paymentHandle;
      this.paymentType = paymentHandle.paymentType;
      paymentLevelTimeout =
        paymentHandle.timeToLiveSeconds ||
        PaymentHandleExpiry[this.paymentType] ||
        300;
      paymentLevelTimeout = paymentLevelTimeout
        ? paymentLevelTimeout - 10
        : paymentLevelTimeout;
      if (this.paymentType === 'CARD') {
        this.isThreeDSSearch = true;
      } else {
        this.normalSearch = true;
      }
      if (this.paymentType === 'PAYSAFECASH') {
        paymentLevelTimeout =
          paymentLevelTimeout > 120 ? paymentLevelTimeout - 120 : 300;
      }
      redirectUrl = (links && links.length > 0 && links[0].href) || undefined;
      if (redirectUrl.startsWith('http://')) {
        redirectUrl = redirectUrl.replace('http://', 'https://');
      }
    } catch (ex) {
      Logger.log(
        new LogMessageEntity(
          LogType.ERROR,
          'Exception occured while retrieving redirection url',
          ex
        ),
        this.configService.constructLogDetails()
      );
    }
    this.navigateOnFailure = navigateOnFailure;
    if (!redirectUrl) {
      const callbacks = this.wrapCallbacks(successCallback, failureCallback);
      this.failureCallback = callbacks.failure;
      this.successCallback = callbacks.success;
      this.handleFailureEvent(CheckoutFailureType.INVALID_REDIRECT_URL);
      return Promise.resolve();
    }
    this.communicationProvider.sendPaymentHandleStatus(
      CommunicationEvent.PAYMENT_HANDLE_REDIRECT
    );

    this.expiryTimerRef = setTimeout(() => {
      this.checkPaymentHandleStatus(
        CheckoutFailureType.REDIRECT_WINDOW_CLOSED,
        false
      );
      this.normalSearch = false;
      this.isThreeDSSearch = false;
    }, paymentLevelTimeout * 1000);
    if (showPopup === true) {
      const links = paymentHandle.links;
      let redirectUrlLink =
        (links && links.length > 0 && links[0].href) || undefined;
      if (redirectUrlLink.startsWith('http://')) {
        redirectUrlLink = redirectUrlLink.replace('http://', 'https://');
      }
      let overlayContentUrl = redirectUrlLink;
      overlayContentUrl =
        this.sanitizer.bypassSecurityTrustResourceUrl(overlayContentUrl);
      this.eventService.emit({
        type: EVENT_TYPES.DS,
        data: {
          message: overlayContentUrl
        }
      });
      const callbacks = this.wrapCallbacks(successCallback, failureCallback);
      this.successCallback = callbacks.success;
      this.failureCallback = callbacks.failure;
      return Promise.resolve();
    } else {
      return this.handle(
        redirectUrl,
        successCallback,
        failureCallback,
        data,
        navigateOnFailure
      );
    }
  }
}

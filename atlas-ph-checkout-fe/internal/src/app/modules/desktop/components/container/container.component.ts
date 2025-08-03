import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { Logger, LogMessageEntity, LogType } from '../../../../../../../utils';
import { CheckoutExpiryType } from '../../../../constants/checkout-expiry-type';
import { CheckoutFailureType } from '../../../../constants/checkout-failure-type';
import { CommunicationProvider } from '../../../../services/communication.provider';
import { ConfigService } from '../../../../services/config.service';
import {
  EVENT_TYPES,
  EventData,
  EventPayload,
  EventService
} from '../../../../services/event.service';
import { ThreatMatrixService } from '../../../../services/threat-matrix.service';
import { NetworkCheckerComponent } from '../../../shared/components/network-checker/network-checker.component';
import { RedirectionHandlerService } from './../../../../services/redirection-handler.service';
import { SetupConfigProvider } from './../../../../services/setup-config.provider';
import { UtilService } from './../../../../services/util.service';

@Component({
  selector: 'app-container',
  templateUrl: 'container.component.html',
  styleUrls: ['container.component.scss']
})
export class ContainerComponent implements OnInit, OnDestroy {
  alert = {
    type: '',
    text: ''
  };

  showAlert: boolean;

  SAVED_INSTRUMENT_EXPIRY_TIME = 900;

  SAVED_INSTRUMENT_EXPIRY_VISIBILITY_THRESHOLD = 300;

  timerVisibility = false;

  showAmount: boolean = true;

  routes = ['/success', '/failure', '/delete-card', '/expired'];

  eventListener: Subscription;

  setupConfigurationSubscription: Subscription;

  showProgressMessage: boolean;
  progressData: EventData = {
    paymentType: ''
  };

  addOverFlowClass: boolean;

  showLoader: boolean;

  showPopUpConfirmation: boolean;

  showNoNetworkPopup: boolean;

  enableIdleTimer = false;

  enableNetworkChecker = false;

  enableSavedInstrumentsTimer = false;

  paymentHandleExpirySub: Subscription;

  showSalvageAlert: boolean;

  salvageFlowType: string;

  isCheckoutClosed: boolean;

  showOverlay = false;

  overlayContentUrl: any;

  @ViewChild('networkchecker') networkChecker: NetworkCheckerComponent;

  redirectUrl: string;

  showBackdrop: boolean;

  messageListener = this.onMessage.bind(this);
  showClosePopup = false;

  enableCancelPopup = false;

  showTransactionMessagePopup = false;

  statusOfPH = '';

  disabeClosePopupButtons = false;

  cardsMessage: EventData = {
    paymentType: 'CARDS',
    details: '',
    heading: 'Waiting for Response...',
    message:
      'Do not press back / refresh button until you get confirmation from payment page.'
  };

  constructor(
    private communicationProvider: CommunicationProvider,
    private router: Router,
    private eventService: EventService,
    public setupConfig: SetupConfigProvider,
    private configService: ConfigService,
    private threatMatrixService: ThreatMatrixService,
    public translate: TranslateService,
    private utilService: UtilService,
    public redirectionHandlerService: RedirectionHandlerService,
    private sanitizer: DomSanitizer
  ) {
    this.translate.use(
      this.utilService.validateLanguage(this.setupConfig.locale)
    ); // To be moved to setupConfig
  }

  ngOnInit() {
    this.enableCancelPopup = false;
    this.isCheckoutClosed = false;
    this.router.events.subscribe((event: NavigationEnd) => {
      if (event instanceof NavigationEnd) {
        this.routerEventsListener(event);
      }
    });
    this.registerEventsListener();
    this.registerFlowControlCloseListener();
    this.registerSuccessFailureListener();
    this.fetchThreatMatrixOrgId();
    this.setupConfigurationSubscription =
      this.setupConfig.configurationReceived$.subscribe((data) => {
        if (this.setupConfig.customerId) {
          this.enableSavedInstrumentsTimer = true;
        } else {
          this.enableIdleTimer = true;
        }
        this.isCheckoutClosed = false;
        this.enableNetworkChecker = true;
        this.showPopUpConfirmation = false;
        this.showProgressMessage = false;
        this.showLoader = false;
        this.showBackdrop = false;
        this.showClosePopup = false;
        this.enableCancelPopup = false;
        this.fetchThreatMatrixOrgId();
      });
  }

  private fetchThreatMatrixOrgId() {
    this.threatMatrixService.getThreatMatrixOrgId().subscribe(
      (res) => {
        if (res.threatMetrixEnabled) {
          this.setupConfig.initializeThreatMatrix(res.threatMetrixOrgId);
        }
      },
      (err) => {}
    );
  }

  ngOnDestroy() {
    if (this.eventListener) {
      this.eventListener.unsubscribe();
    }
    if (this.setupConfigurationSubscription) {
      this.setupConfigurationSubscription.unsubscribe();
    }
  }

  registerEventsListener() {
    this.eventListener = this.eventService.listen((event: EventPayload) => {
      switch (event.type) {
        case EVENT_TYPES.DS:
          this.showProgressMessage = true;
          this.showPopUpConfirmation = false;
          this.enableSavedInstrumentsTimer = false;
          this.enableIdleTimer = false;
          this.showOverlay = true;
          this.overlayContentUrl =
            this.sanitizer.bypassSecurityTrustResourceUrl(
              event.data.message.changingThisBreaksApplicationSecurity
            );
          window.addEventListener('message', this.messageListener);
          break;
        case EVENT_TYPES.AUTH_IN_PROGRESS:
        case EVENT_TYPES.PAYMENT_HANDLE_CREATE_IN_PROGRESS:
        case EVENT_TYPES.PAYMENT_HANDLE_EDIT_IN_PROGRESS:
          this.progressData = event.data;
          if (this.progressData.paymentType === 'PAYPAL') {
            this.showBackdrop = true;
          }
          this.showProgressMessage = true;
          break;
        case EVENT_TYPES.REDIRECT_LOGIC_IN_PROGRESS:
          this.handleRedirectLogicInProgress(event);
          break;
        case EVENT_TYPES.REDIRECT_DONE:
          this.handleRedirectDone(event);
          break;
        case EVENT_TYPES.MANAGE_ADDRESS:
          this.addOverFlowClass = true;
          break;
        case EVENT_TYPES.CLOSE_ADDRESS_SECTION:
          setTimeout(() => {
            this.addOverFlowClass = false;
          }, 500);
          break;
        case EVENT_TYPES.SHOW_LOADER:
          this.showLoader = true;
          break;
        case EVENT_TYPES.HIDE_LOADER:
          this.showLoader = false;
          break;
        case EVENT_TYPES.AUTH_FAILURE:
        case EVENT_TYPES.PAYMENT_HANDLE_CREATE_FAILURE:
          this.showProgressMessage = false;
          this.showBackdrop = false;
          this.showPopUpConfirmation = false;
          this.enableSavedInstrumentsTimer = false;
          this.enableIdleTimer = false;
          break;
        case EVENT_TYPES.PAYMENT_HANDLE_EDIT_FAILURE:
        case EVENT_TYPES.PAYMENT_HANDLE_EDIT_SUCCESS:
          this.showProgressMessage = false;
          this.showPopUpConfirmation = false;
          break;
        case EVENT_TYPES.POPUP_CONFIRMATION_ACTION_CANCEL:
          this.showPopUpConfirmation = false;
          break;
        case EVENT_TYPES.SHOW_POPUP_DISPLAY_CONFIRMATION:
          this.showProgressMessage = false;
          this.showPopUpConfirmation = true;
          this.redirectUrl = event.data.details;
          break;
        case EVENT_TYPES.SHOW_ALERT:
        case EVENT_TYPES.HIDE_ALERT:
          this.showAlert = EVENT_TYPES.SHOW_ALERT === event.type;
          this.alert = event.data && event.data.message;
          break;
        case EVENT_TYPES.PAYMENT_HANDLE_CREATE_SUCCESS:
          this.enableSavedInstrumentsTimer = false;
          this.enableIdleTimer = false;
          break;
        case EVENT_TYPES.PAYMENT_HANDLE_EXPIRED:
          this.triggerCheckoutExpiry(CheckoutExpiryType.paymentHandle);
          break;
        case EVENT_TYPES.SHOW_SALVAGE_ALERT:
          this.showSalvageAlert = true;
          this.showProgressMessage = false;
          this.salvageFlowType = event.data.message.salvageFlowType;
          break;
        case EVENT_TYPES.PROCEED_WITH_SALVAGE_FLOW:
        case EVENT_TYPES.IGNORE_SALVAGE_FLOW:
          this.showSalvageAlert = false;
          break;
      }
    });
  }

  handleRedirectLogicInProgress(event: any) {
    if (
      event.data.paymentType === 'SKRILL' ||
      event.data.paymentType === 'NETELLER' ||
      event.data.paymentType === 'INSTANTACH' ||
      event.data.paymentType === 'PAYSAFECASH' ||
      event.data.paymentType === 'PAYSAFECARD' ||
      event.data.paymentType === 'INTERAC'
    ) {
      this.enableCancelPopup = true;
    }
  }

  handleRedirectDone = (event: any) => {
    this.showBackdrop = false;
    this.showOverlay = false;
    this.disabeClosePopupButtons = false;
    if (this.enableCancelPopup) {
      this.enableCancelPopup = false;
      this.showClosePopup = false;
      this.statusOfPH = 'Your transaction is ' + event.data.details;
      if (
        event.data.details === 'FAILED' ||
        event.data.details === 'CANCELLED' ||
        event.data.details === 'EXPIRED'
      ) {
        this.statusOfPH =
          this.statusOfPH +
          'You may try another transaction using different payment methods.';
      }
      if (event.data.message) {
        this.onCloseCheckoutClick();
      }
    }
  };

  private onMessage(event: any) {
    const message = event.data;
    if (
      message.event === 'REDIRECT_SUCCESS' ||
      message.event === 'REDIRECT_FAILURE' ||
      message.event === 'REDIRECT_FAILED'
    ) {
      if (message.event === 'REDIRECT_SUCCESS') {
        this.showOverlay = false;
      }
      this.redirectionHandlerService.checkPaymentHandleStatusTHREEDS(
        CheckoutFailureType.THREE_DS
      );
    }
  }

  handleCloseClick() {
    if (this.enableCancelPopup) {
      this.showClosePopup = true;
    } else {
      this.onCloseCheckoutClick();
    }
  }

  closeConfirm() {
    this.disabeClosePopupButtons = true;
    this.redirectionHandlerService.checkStatus(
      CheckoutFailureType.CHECKOUT_CLOSED
    );
  }

  routerEventsListener(event: NavigationEnd) {
    let url = event.urlAfterRedirects.split(';')[0];
    url = url.split('?')[0];
    url = url.replace('/desktop', '');
    this.showAmount = !(this.routes.indexOf(url) > -1);
  }

  registerFlowControlCloseListener() {
    this.communicationProvider.onFlowControlClose(() => {
      this.closeCheckoutForm();
    });
  }

  registerSuccessFailureListener() {
    this.communicationProvider.subscribeFlowControlFailure(() => {
      this.hideLoadersAndConfirmationDialogsOnUserInitiatedActions();
    });
    this.communicationProvider.subscribeFlowControlSuccess(() => {
      this.hideLoadersAndConfirmationDialogsOnUserInitiatedActions();
    });
  }

  private hideLoadersAndConfirmationDialogsOnUserInitiatedActions() {
    this.showLoader = false;
    this.showProgressMessage = false;
    this.showPopUpConfirmation = false;
    this.showBackdrop = false;
    this.enableCancelPopup = false;
    this.showClosePopup = false;
  }

  onCloseCheckoutClick() {
    this.closeCheckoutForm();
    Logger.log(
      new LogMessageEntity(LogType.CONVERSION, 'checkout close clicked', {}),
      this.configService.constructLogDetails()
    );
  }

  closeCheckoutForm() {
    if (this.networkChecker) {
      this.networkChecker.disableNetworkCheck();
    }
    this.eventService.emit({
      type: EVENT_TYPES.CHECKOUT_CLOSE,
      data: undefined
    });
    this.isCheckoutClosed = true;
    this.communicationProvider.sendClose();
  }

  showPopUp() {
    this.showProgressMessage = true;
    this.showPopUpConfirmation = false;
    let childWindow = window.open(this.redirectUrl, '_blank');
    this.eventService.emit({
      type: EVENT_TYPES.POPUP_CONFIRMATION_ACTION_OK,
      data: {
        message: childWindow
      }
    });
  }

  handleWindowIdleExpiry(expired: boolean) {
    if (expired) {
      this.triggerCheckoutExpiry(CheckoutExpiryType.idle);
    }
  }

  handleSavedInstrumentExpiry(expired: boolean) {
    if (expired) {
      this.enableSavedInstrumentsTimer = false;
      this.triggerCheckoutExpiry(CheckoutExpiryType.savedInstrument);
    }
  }

  handleNetworkFailure(isOffline: boolean) {
    if (isOffline) {
      this.showNoNetworkPopup = true;
    } else {
      this.showNoNetworkPopup = false;
    }
  }

  focusPaypalWindow() {
    this.redirectionHandlerService.focusPaypalWindow();
  }

  triggerCheckoutExpiry(expiryType: CheckoutExpiryType) {
    this.showNoNetworkPopup = false;
    this.showProgressMessage = false;
    this.showBackdrop = false;
    this.showAmount = false;
    this.communicationProvider.sendCheckoutExpired();
    this.router.navigate(['/desktop/expired'], { queryParams: { expiryType } });
    this.eventService.emit({
      type: EVENT_TYPES.HIDE_LOADER,
      data: null
    });
    Logger.log(
      new LogMessageEntity(LogType.CONVERSION, 'Checkout expired', {
        expiryType: CheckoutExpiryType[expiryType]
      }),
      this.configService.constructLogDetails()
    );
  }

  cancelPopUp() {
    this.eventService.emit({
      type: EVENT_TYPES.POPUP_CONFIRMATION_ACTION_CANCEL,
      data: null
    });
  }

  ignoreSalvageFlow() {
    this.eventService.emit({
      type: EVENT_TYPES.IGNORE_SALVAGE_FLOW,
      data: null
    });
  }

  proceedWithSalvageFlow() {
    this.eventService.emit({
      type: EVENT_TYPES.PROCEED_WITH_SALVAGE_FLOW,
      data: null
    });
  }
}

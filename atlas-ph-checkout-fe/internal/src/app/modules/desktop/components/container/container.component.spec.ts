import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  NO_ERRORS_SCHEMA,
  Output
} from '@angular/core';
import {
  async,
  ComponentFixture,
  fakeAsync,
  TestBed,
  tick
} from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { Subject, of } from 'rxjs';
import { RedirectionHandlerService } from './../../../../services/redirection-handler.service';

import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { Logger } from '../../../../../../../utils';
import { CommunicationProvider } from '../../../../services/communication.provider';
import { ConfigService } from '../../../../services/config.service';
import {
  EVENT_TYPES,
  EventPayload,
  EventService
} from '../../../../services/event.service';
import { SetupConfigProvider } from '../../../../services/setup-config.provider';
import { ThreatMatrixService } from '../../../../services/threat-matrix.service';
import { UtilService } from './../../../../services/util.service';
import { ContainerComponent } from './container.component';

import { CheckoutExpiryType } from '../../../../constants/checkout-expiry-type';

@Component({
  selector: 'app-alert',
  template: `<h1 class="app-alert"></h1>`
})
export class AlertComponentStub {
  @Input()
  type: string;

  @Input()
  message: string;

  @Output()
  close: EventEmitter<any> = new EventEmitter();
}

@Component({
  selector: 'app-salvage-alert',
  template: `<h1 class="app-salvage-alert"></h1>`
})
export class SalvageAlertStub {
  @Output()
  cancel: EventEmitter<any> = new EventEmitter();

  @Output()
  ok: EventEmitter<any> = new EventEmitter();

  @Input()
  salvageFlowType: string;
}

@Component({
  selector: 'app-amount',
  template: `<h1 class="app-amount"></h1>`
})
export class AmountComponentStub {}

@Component({
  selector: 'app-loader',
  template: ''
})
export class LoaderComponentStub {}

@Component({
  selector: 'app-payment-progress',
  template: ''
})
export class PaymentProgressComponentStub {
  @Input() data: any;
}

@Component({
  selector: 'app-window-idle-checker',
  template: ''
})
export class WindowIdleCheckerComponentStub {
  @Output() windowIdleTimeExpired = new EventEmitter<boolean>();
}

@Component({
  selector: 'app-network-checker',
  template: ''
})
export class NetworkCheckerComponentStub {
  @Output() isOffline = new EventEmitter<boolean>();
  disableNetworkCheck() {}
}

@Component({
  selector: 'app-timer-component',
  template: ''
})
export class TimerComponentStub {
  @Input() count: number;
  @Input() visibilityThreshold: number;
  @Output() countdownExpired = new EventEmitter<boolean>();
}

@Component({
  selector: 'app-footer',
  template: ''
})
export class FooterComponentStub {}

class MockSetupConfigProvider {
  imageBank = { brandLogo: '' };
  customerId = '';
  payout = false;
  locale: 'en_US';
  payoutHeading = 'Secure Withdrawal';
  paymentHeading = 'Secure Payment';

  configurationReceivedSubject = new Subject<void>();
  configurationReceived$ = this.configurationReceivedSubject.asObservable();

  simulateConfigurationReceived() {
    this.configurationReceivedSubject.next();
  }

  setCustomerId(value: string) {
    this.customerId = value;
  }

  initializeThreatMatrix(orgId: string) {}
}

describe('ContainerComponent', () => {
  let comp: ContainerComponent;
  let fixture: ComponentFixture<ContainerComponent>;
  let routerStub = {
    events: {
      filter: () => {
        return routerStub.events;
      },
      subscribe: (callback: Function) => {}
    },
    navigate: () => {}
  };
  let communicationProviderStub = {
    onFlowControlClose: (callback: Function) => {},
    sendClose: () => {},
    sendCheckoutExpired: () => {},
    subscribeFlowControlFailure: (callback: Function) => {},
    subscribeFlowControlSuccess: (callback: Function) => {}
  };
  let threatMatrixServiceStub = {
    getThreatMatrixOrgId: () => {
      return of({});
    }
  } as any;
  let redirectionHandlerServiceStub = {
    focusPaypalWindow: () => {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [
        ContainerComponent,
        AmountComponentStub,
        LoaderComponentStub,
        PaymentProgressComponentStub,
        WindowIdleCheckerComponentStub,
        AlertComponentStub,
        TimerComponentStub,
        SalvageAlertStub,
        NetworkCheckerComponentStub,
        FooterComponentStub
      ],
      imports: [CommonModule, RouterTestingModule, TranslateModule.forRoot({})],
      providers: [
        { provide: Router, useValue: routerStub },
        { provide: CommunicationProvider, useValue: communicationProviderStub },
        EventService,
        { provide: SetupConfigProvider, useClass: MockSetupConfigProvider },
        ConfigService,
        { provide: ThreatMatrixService, useValue: threatMatrixServiceStub },
        TranslateService,
        UtilService,
        {
          provide: RedirectionHandlerService,
          useValue: redirectionHandlerServiceStub
        }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(ContainerComponent);
        comp = fixture.componentInstance;
        spyOn(Logger, 'log');
        fixture.detectChanges();
      })
      .catch((error) => {
        console.log(
          'Error while initializing Test Bed for Container Component'
        );
        console.log(error);
      });
  }));

  it('Should be defined', () => {
    expect(comp).toBeDefined();
  });

  for (let val of [
    { payout: true, heading: 'Secure Withdrawal' },
    { payout: false, heading: 'Secure Payment' }
  ]) {
    it('should show correct heading based on payout parameter', () => {
      let setupConfigInjectedService = TestBed.get(SetupConfigProvider);
      setupConfigInjectedService.payout = val.payout;
      fixture.detectChanges();
      expect(
        fixture.debugElement.query(By.css('h1')).nativeElement.innerText.trim()
      ).toEqual(val.heading);
    });
  }

  it('Amount Component should be shown on container load', () => {
    let el: HTMLElement = fixture.debugElement.nativeElement;
    fixture.detectChanges();
    expect(el.querySelector('.app-amount')).not.toBeNull();
  });

  it('ngOnInit method should register listeners', () => {
    const router = TestBed.get(Router);
    const routerSpy = spyOn(router.events, 'subscribe');
    const event = new NavigationEnd(123, '/tester', '/tester');
    spyOn(comp, 'registerFlowControlCloseListener');
    const routerEventsListenerSpy = spyOn(comp, 'routerEventsListener');
    comp.ngOnInit();
    expect(comp.registerFlowControlCloseListener).toHaveBeenCalled();
    expect(typeof routerSpy.calls.mostRecent().args[0]).toEqual('function');
    routerSpy.calls.mostRecent().args[0](event);
    expect(comp.routerEventsListener).toHaveBeenCalled();
    expect(routerEventsListenerSpy.calls.mostRecent().args[0]).toBe(event);
  });

  it('registerFlowControlCloseListener method should register a callback for control close event', () => {
    const communicationProvider = TestBed.get(CommunicationProvider);
    const methodSpy = spyOn(communicationProvider, 'onFlowControlClose');
    comp.registerFlowControlCloseListener();
    expect(typeof methodSpy.calls.mostRecent().args[0]).toEqual('function');
  });

  it('closeCheckoutForm method call should emit close event', () => {
    const communicationProvider = TestBed.get(CommunicationProvider);
    const setupConfigService: MockSetupConfigProvider =
      TestBed.get(SetupConfigProvider);
    spyOn(communicationProvider, 'sendClose');
    fixture.detectChanges();
    setupConfigService.simulateConfigurationReceived();
    fixture.detectChanges();
    const disableNetworkCheckSpy = spyOn(
      comp.networkChecker,
      'disableNetworkCheck'
    ).and.stub();
    fixture.debugElement.nativeElement.querySelector('.close-button').click();
    expect(communicationProvider.sendClose).toHaveBeenCalled();
    expect(disableNetworkCheckSpy).toHaveBeenCalled();
  });

  it('should enable network check only when configuration is received', () => {
    const setupConfigService: MockSetupConfigProvider =
      TestBed.get(SetupConfigProvider);
    fixture.detectChanges();
    expect(comp.enableNetworkChecker).toEqual(false);
    expect(
      fixture.debugElement.query(By.css('app-network-checker'))
    ).toBeNull();
    setupConfigService.simulateConfigurationReceived();
    fixture.detectChanges();
    expect(comp.enableNetworkChecker).toEqual(true);
    expect(
      fixture.debugElement.query(By.css('app-network-checker'))
    ).not.toBeNull();
  });

  it('routerEventsListener method should hide the Amount component on success and failure router paths', () => {
    comp.routerEventsListener(<any>{ urlAfterRedirects: '/success' });
    fixture.detectChanges();
    expect(comp.showAmount).toEqual(false);
    expect(
      fixture.debugElement.nativeElement.querySelector('.app-amount')
    ).toBeNull();
    comp.routerEventsListener(<any>{ urlAfterRedirects: '/success' });
    fixture.detectChanges();
    expect(comp.showAmount).toEqual(false);
    expect(
      fixture.debugElement.nativeElement.querySelector('.app-amount')
    ).toBeNull();
  });

  it('routerEventsListener method should show the Amount component on route paths other than success and failure', () => {
    comp.routerEventsListener(<any>{ urlAfterRedirects: '/tester' });
    fixture.detectChanges();
    expect(comp.showAmount).toEqual(true);
    expect(
      fixture.debugElement.nativeElement.querySelector('.app-amount')
    ).not.toBeNull();
  });

  it('should initialize threatmatrix on configuration message', fakeAsync(() => {
    fixture.detectChanges();
    const threatMatrixService: ThreatMatrixService =
      TestBed.get(ThreatMatrixService);
    const setupConfigService: MockSetupConfigProvider =
      TestBed.get(SetupConfigProvider);
    spyOn(threatMatrixService, 'getThreatMatrixOrgId').and.returnValue(
      of({
        threatMetrixEnabled: true,
        threatMetrixOrgId: 'test'
      })
    );
    spyOn(setupConfigService, 'initializeThreatMatrix');
    setupConfigService.simulateConfigurationReceived();
    tick();
    expect(setupConfigService.initializeThreatMatrix).toHaveBeenCalledWith(
      'test'
    );
  }));

  it('should enable idle timer if no customer id is provided', fakeAsync(() => {
    fixture.detectChanges();
    const setupConfigService: MockSetupConfigProvider =
      TestBed.get(SetupConfigProvider);
    setupConfigService.simulateConfigurationReceived();
    tick();
    expect(comp.enableSavedInstrumentsTimer).toEqual(
      false,
      'Saved instruments timer should not have been enabled'
    );
    expect(comp.enableIdleTimer).toEqual(
      true,
      'Idle timer should have been enabled'
    );
  }));

  it('should enable saved instrument timer if customer id is provided', fakeAsync(() => {
    fixture.detectChanges();
    comp['setupConfig'].customerId = 'testCustomerId';
    const setupConfigService: MockSetupConfigProvider =
      TestBed.get(SetupConfigProvider);
    setupConfigService.simulateConfigurationReceived();
    tick();
    expect(comp.enableIdleTimer).toEqual(
      false,
      'Idle timer should not have been enabled'
    );
    expect(comp.enableSavedInstrumentsTimer).toEqual(
      true,
      'Saved instruments timer should have been enabled'
    );
  }));

  it('should handle checkout expiry on output event of window idle checker', fakeAsync(() => {
    fixture.detectChanges();
    const setupConfigService: MockSetupConfigProvider =
      TestBed.get(SetupConfigProvider);
    setupConfigService.simulateConfigurationReceived();
    tick();
    const communicationProviderService = TestBed.get(CommunicationProvider);
    const sendCheckoutExpiredSpy = spyOn(
      communicationProviderService,
      'sendCheckoutExpired'
    );
    const routerService = TestBed.get(Router);
    const navigateSpy = spyOn(routerService, 'navigate');
    fixture.detectChanges();
    expect(sendCheckoutExpiredSpy.calls.count()).toEqual(
      0,
      "It shouldn't have sent an event for expiry to the SDK"
    );
    expect(navigateSpy.calls.count()).toEqual(
      0,
      "Router navigate method shouldn't have been called"
    );
    const windowIdleCheckerDebugElement = fixture.debugElement.query(
      By.css('app-window-idle-checker')
    );
    windowIdleCheckerDebugElement.triggerEventHandler(
      'windowIdleTimeExpired',
      true
    );
    fixture.detectChanges();
    expect(sendCheckoutExpiredSpy.calls.count()).toEqual(
      1,
      'It should have sent an event for expiry to the SDK'
    );
    expect(sendCheckoutExpiredSpy.calls.argsFor(0)).toEqual([]);
    expect(navigateSpy.calls.count()).toEqual(
      1,
      'Router navigate method should have been called'
    );
    expect(navigateSpy.calls.argsFor(0)).toEqual(
      [
        ['/desktop/expired'],
        { queryParams: { expiryType: CheckoutExpiryType.idle } }
      ],
      'Router navigate method should call the expired route'
    );
  }));

  it('should handle checkout expiry on output event of Timer Component', fakeAsync(() => {
    fixture.detectChanges();
    comp['setupConfig'].customerId = 'testCustomerId';
    const setupConfigService: MockSetupConfigProvider =
      TestBed.get(SetupConfigProvider);
    setupConfigService.simulateConfigurationReceived();
    tick();
    const communicationProviderService = TestBed.get(CommunicationProvider);
    const sendCheckoutExpiredSpy = spyOn(
      communicationProviderService,
      'sendCheckoutExpired'
    );
    const routerService = TestBed.get(Router);
    const navigateSpy = spyOn(routerService, 'navigate');
    fixture.detectChanges();
    expect(sendCheckoutExpiredSpy.calls.count()).toEqual(
      0,
      "It shouldn't have sent an event for expiry to the SDK"
    );
    expect(navigateSpy.calls.count()).toEqual(
      0,
      "Router navigate method shouldn't have been called"
    );
    const timerDebugElement = fixture.debugElement.query(
      By.css('app-timer-component')
    );
    timerDebugElement.triggerEventHandler('countdownExpired', true);
    fixture.detectChanges();
    expect(sendCheckoutExpiredSpy.calls.count()).toEqual(
      1,
      'It should have sent an event for expiry to the SDK'
    );
    expect(sendCheckoutExpiredSpy.calls.argsFor(0)).toEqual([]);
    expect(navigateSpy.calls.count()).toEqual(
      1,
      'Router navigate method should have been called'
    );
    expect(navigateSpy.calls.argsFor(0)).toEqual(
      [
        ['/desktop/expired'],
        { queryParams: { expiryType: CheckoutExpiryType.savedInstrument } }
      ],
      'Router navigate method should call the expired route'
    );
  }));

  it('should expire checkout on payment handle expiry', fakeAsync(() => {
    fixture.detectChanges();
    const communicationProviderService = TestBed.get(CommunicationProvider);
    const sendCheckoutExpiredSpy = spyOn(
      communicationProviderService,
      'sendCheckoutExpired'
    );
    const routerService = TestBed.get(Router);
    const navigateSpy = spyOn(routerService, 'navigate');
    const eventService = TestBed.get(EventService);
    eventService.emit({
      type: EVENT_TYPES.PAYMENT_HANDLE_EXPIRED,
      data: null
    });
    tick();

    fixture.detectChanges();
    expect(sendCheckoutExpiredSpy.calls.count()).toEqual(
      1,
      'It should have sent an event for expiry to the SDK'
    );
    expect(sendCheckoutExpiredSpy.calls.argsFor(0)).toEqual([]);
    expect(navigateSpy.calls.count()).toEqual(
      1,
      'Router navigate method should have been called'
    );
    expect(navigateSpy.calls.argsFor(0)).toEqual(
      [
        ['/desktop/expired'],
        { queryParams: { expiryType: CheckoutExpiryType.paymentHandle } }
      ],
      'Router navigate method should call the expired route'
    );
  }));

  it('progress related events should show progress message', () => {
    fixture.detectChanges();
    let eventService: EventService = TestBed.get(EventService);
    [
      EVENT_TYPES.AUTH_IN_PROGRESS,
      EVENT_TYPES.PAYMENT_HANDLE_CREATE_IN_PROGRESS,
      EVENT_TYPES.PAYMENT_HANDLE_EDIT_IN_PROGRESS
    ].forEach((event) => {
      let data = {};
      eventService.emit({
        type: event,
        data
      });
      fixture.detectChanges();
      expect(comp.showProgressMessage).toEqual(true);
      expect(comp.progressData).toEqual({});
    });
  });

  it('progress related events should show progress message', () => {
    fixture.detectChanges();
    let eventService: EventService = TestBed.get(EventService);
    [
      EVENT_TYPES.AUTH_FAILURE,
      EVENT_TYPES.PAYMENT_HANDLE_CREATE_FAILURE,
      EVENT_TYPES.PAYMENT_HANDLE_EDIT_FAILURE,
      EVENT_TYPES.PAYMENT_HANDLE_EDIT_SUCCESS
    ].forEach((event) => {
      let data = {};
      eventService.emit({
        type: event,
        data
      });
      fixture.detectChanges();
      expect(comp.showProgressMessage).toEqual(false);
      expect(comp.showPopUpConfirmation).toEqual(false);
    });
  });

  it('Cover all events in listener', () => {
    fixture.detectChanges();
    let eventService: EventService = TestBed.get(EventService);
    [
      EVENT_TYPES.HIDE_ALERT,
      EVENT_TYPES.PAYMENT_HANDLE_CREATE_SUCCESS,
      EVENT_TYPES.SHOW_SALVAGE_ALERT,
      EVENT_TYPES.REDIRECT_DONE
    ].forEach((event) => {
      let data = {
        message: {
          salvageFlowType: ''
        }
      };
      eventService.emit({
        type: event,
        data: data
      });
    });
  });

  it('loader events should control loader visibility', () => {
    fixture.detectChanges();
    let eventService: EventService = TestBed.get(EventService);
    eventService.emit({
      type: EVENT_TYPES.SHOW_LOADER,
      data: null
    });
    fixture.detectChanges();
    expect(comp.showLoader).toEqual(true);
    eventService.emit({
      type: EVENT_TYPES.HIDE_LOADER,
      data: null
    });
    fixture.detectChanges();
    expect(comp.showLoader).toEqual(false);
  });

  it("popup confirmation dialog events should control it's visibility", () => {
    fixture.detectChanges();
    let eventService: EventService = TestBed.get(EventService);
    eventService.emit({
      type: EVENT_TYPES.SHOW_POPUP_DISPLAY_CONFIRMATION,
      data: {
        details: 'https://www.google.com'
      }
    });
    fixture.detectChanges();
    expect(comp.showPopUpConfirmation).toEqual(true);
    eventService.emit({
      type: EVENT_TYPES.POPUP_CONFIRMATION_ACTION_CANCEL,
      data: null
    });
    fixture.detectChanges();
    expect(comp.showPopUpConfirmation).toEqual(false);
  });

  it('address events should control the overflow class availability of the container', fakeAsync(() => {
    let eventService: EventService = TestBed.get(EventService);
    fixture.detectChanges();
    eventService.emit({
      type: EVENT_TYPES.MANAGE_ADDRESS,
      data: null
    });
    fixture.detectChanges();
    expect(comp.addOverFlowClass).toEqual(true);
    eventService.emit({
      type: EVENT_TYPES.CLOSE_ADDRESS_SECTION,
      data: null
    });
    fixture.detectChanges();
    tick(1000);
    expect(comp.addOverFlowClass).toEqual(false);
  }));

  it('showPopUp method should create send an event which contains the newly created child window', (done) => {
    let eventService: EventService = TestBed.get(EventService);
    eventService.listen((event: EventPayload) => {
      if (event.type === EVENT_TYPES.POPUP_CONFIRMATION_ACTION_OK) {
        expect(comp.showPopUpConfirmation).toEqual(false);
        expect(comp.showProgressMessage).toEqual(true);
        expect(typeof event.data.message.close === 'function').toEqual(true);
        done();
      }
    });
    comp.showPopUpConfirmation = true;
    fixture.detectChanges();
    fixture.debugElement.nativeElement.querySelector('button').click();
  });

  it('should show/hide popup for no network on receiving an event for network connection', () => {
    const setupConfigService: MockSetupConfigProvider =
      TestBed.get(SetupConfigProvider);
    fixture.detectChanges();
    setupConfigService.simulateConfigurationReceived();
    fixture.detectChanges();
    const networkChecker = fixture.debugElement.query(
      By.css('app-network-checker')
    );
    networkChecker.triggerEventHandler('isOffline', true);
    expect(comp.showNoNetworkPopup).toEqual(true);
    networkChecker.triggerEventHandler('isOffline', false);
    expect(comp.showNoNetworkPopup).toEqual(false);
  });
});

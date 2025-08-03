import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { ModalComponent } from 'internal/src/app/modal/modal.component';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { PaymentMethodNavigationService } from 'internal/src/app/routing/services/payment-method-navigation.service';
import { Route } from 'internal/src/app/routing/routing';
import { RouterTestingModule } from '@angular/router/testing';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TRANSLATIONS } from 'internal/src/app/shared/translations';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { CheckoutFormState, ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';

describe('[UNIT TEST] ModalComponent.', () => {
  let component: ModalComponent;
  let fixture: ComponentFixture<ModalComponent>;

  let onFlowControlClose: jasmine.Spy;
  let onFlowControlSuccess: jasmine.Spy;
  let onFlowControlFailure: jasmine.Spy;
  let modalStateServiceCloseModalSpy: jasmine.Spy;
  let modalStateServiceSetModalStateSpy: jasmine.Spy;
  let subscribeForFormStateChange: jasmine.Spy;
  let modalStateServiceSetCheckoutFormStateSpy: jasmine.Spy;
  let paymentMethodNavigationServiceSpy: jasmine.Spy;
  let navigationService: jasmine.SpyObj<NavigationService>;
  let setupConfigProvider: jasmine.SpyObj<SetupConfigProvider>;

  beforeEach(async(() => {
    const communicationProvider: jasmine.SpyObj<CommunicationProvider> = jasmine.createSpyObj('CommunicationProvider', [
      'onFlowControlClose',
      'subscribeFlowControlFailure',
      'subscribeFlowControlSuccess',
    ]);
    onFlowControlClose = communicationProvider.onFlowControlClose;
    onFlowControlSuccess = communicationProvider.subscribeFlowControlSuccess;
    onFlowControlFailure = communicationProvider.subscribeFlowControlFailure;
    const clickProcessingService: jasmine.SpyObj<ClickProcessingService> = jasmine.createSpyObj(
      'ClickProcessingService',
      ['onPayButtonClick', 'processClick'],
    );
    setupConfigProvider = jasmine.createSpyObj('SetupConfigProvider', ['dummy']);
    setupConfigProvider.translation = TRANSLATIONS.en_US;
    setupConfigProvider.displayCurrency = 'HUF';
    setupConfigProvider.displayAmount = '43.21';
    setupConfigProvider.singleUseProfileToken = '12345';

    const modalStateService: jasmine.SpyObj<ModalStateService> = jasmine.createSpyObj('ModalStateService', [
      'subscribeForCheckoutFormStateChanges',
      'subscribeForModalStateContextChanges',
      'isPending',
      'isActiveState',
      'setModalState',
      'closeModal',
      'setCheckoutFormState',
      'setRouterAnimationEnded',
      'isDisabled',
      'setRouterAnimationStarted',
    ]);
    modalStateServiceSetModalStateSpy = modalStateService.setModalState;
    modalStateServiceCloseModalSpy = modalStateService.closeModal;
    subscribeForFormStateChange = modalStateService.subscribeForCheckoutFormStateChanges;
    modalStateServiceSetCheckoutFormStateSpy = modalStateService.setCheckoutFormState;
    navigationService = jasmine.createSpyObj('NavigationService', [
      'subscribeForNavigationEnd',
      'navigate',
      'canNavigateBack',
    ]);
    navigationService.currentPaymentMethodComponent = 'cards';
    const paymentMethodNavigationService: jasmine.SpyObj<PaymentMethodNavigationService> = jasmine.createSpyObj(
      'PaymentMethodNavigationService',
      ['getRoutingOrder', 'slideBack'],
    );
    paymentMethodNavigationServiceSpy = paymentMethodNavigationService.slideBack;

    const logger: jasmine.SpyObj<InternalLoggerService> = jasmine.createSpyObj('InternalLoggerService', ['log']);

    TestBed.configureTestingModule({
      declarations: [ModalComponent],
      providers: [
        { provide: PaymentMethodNavigationService, useValue: paymentMethodNavigationService },
        { provide: ModalStateService, useValue: modalStateService },
        { provide: CommunicationProvider, useValue: communicationProvider },
        { provide: SetupConfigProvider, useValue: setupConfigProvider },
        { provide: NavigationService, useValue: navigationService },
        { provide: ClickProcessingService, useValue: clickProcessingService },
        { provide: InternalLoggerService, useValue: logger },
      ],
      imports: [RouterTestingModule, BrowserAnimationsModule],
      schemas: [NO_ERRORS_SCHEMA],
    })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(ModalComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
      });

    setupConfigProvider = TestBed.get(SetupConfigProvider);
  }));

  it('should call close modal from shared service on FlowControlClose message', () => {
    expect(onFlowControlClose).toHaveBeenCalledWith(jasmine.any(Function));
    expect(modalStateServiceSetModalStateSpy).not.toHaveBeenCalled();

    const flowControlCloseCallback: Function = onFlowControlClose.calls.argsFor(0)[0];
    flowControlCloseCallback();

    expect(modalStateServiceCloseModalSpy).toHaveBeenCalledTimes(1);
  });

  it('should set correct modal state on form state change', () => {
    expect(subscribeForFormStateChange).toHaveBeenCalledWith(jasmine.any(Function));

    const formStateChangeCallback: Function = subscribeForFormStateChange.calls.argsFor(0)[0];
    formStateChangeCallback.call(component);

    expect(modalStateServiceSetModalStateSpy).toHaveBeenCalledWith(ModalState.DEFAULT);
  });

  it('triggerHandler() should set modal state default if event toState is shake', () => {
    const event: any = { toState: ModalState.SHAKE };
    component.triggerHandler(event);

    expect(modalStateServiceSetModalStateSpy).toHaveBeenCalledWith(ModalState.DEFAULT);
  });

  [ModalState.DEFAULT, ModalState.HIDDEN, ModalState.PENDING].forEach((toState) => {
    it(`triggerHandler() should not set modal state if event.toState is '${toState}'`, () => {
      const event: any = { toState };
      component.triggerHandler(event);

      expect(modalStateServiceSetModalStateSpy).not.toHaveBeenCalled();
    });
  });

  ['input', 'button'].forEach((element) => {
    it(`onKeydownHandler should blur '${element}' element`, () => {
      const event: any = { target: document.createElement(element) } as any;
      const eventTargetBlurSpy: jasmine.Spy<InferableFunction> = spyOn(event.target, 'blur');

      component.onKeydownHandler(event);

      expect(eventTargetBlurSpy).toHaveBeenCalledTimes(1);
      expect(modalStateServiceCloseModalSpy).not.toHaveBeenCalled();
    });
  });

  ['p', 'div', 'form', 'img'].forEach((element) => {
    it(`onKeydownHandler should NOT blur '${element}' element`, () => {
      const event: any = { target: document.createElement(element) } as any;
      const eventTargetBlurSpy: jasmine.Spy<InferableFunction> = spyOn(event.target, 'blur');

      component.onKeydownHandler(event);

      expect(eventTargetBlurSpy).not.toHaveBeenCalled();
      expect(modalStateServiceCloseModalSpy).toHaveBeenCalledTimes(1);
    });
  });

  it('should subscribe for navigation end', () => {
    expect(navigationService.subscribeForNavigationEnd).toHaveBeenCalled();
  });

  [Route.CARDS, Route.DIRECT_DEBIT_BILLING_ADDRESS].forEach((routePath) => {
    it(`should hide back button on navigation end if path is "${routePath}"`, () => {
      invokeNavigationEndCallback(routePath);

      expect(component.isSlideBackActive).toBeFalsy();
    });
  });

  it('should show back button on navigation end if path is "directdebit-eft"', () => {
    navigationService.canNavigateBack.and.returnValue(true);
    invokeNavigationEndCallback(Route.DIRECT_DEBIT_EFT);
    expect(component.isSlideBackActive).toBeTruthy();
  });

  it('should show back button on navigation end if path is "cards" and we have saved cards', () => {
    setupConfigProvider.savedCards = [''] as any;
    invokeNavigationEndCallback(Route.SAVED_CARD_NEW_CARD);
    expect(component.isSlideBackActive).toBeTruthy();
  });

  it('should hide back button on navigation end if path is "cards" and we don\'t have saved cards', () => {
    setupConfigProvider.savedCards = [];
    invokeNavigationEndCallback(Route.CARDS);
    expect(component.isSlideBackActive).toBeFalsy();
  });

  it('should subscribe for communication flow control success and failure', () => {
    expect(onFlowControlSuccess).toHaveBeenCalled();
    expect(onFlowControlFailure).toHaveBeenCalled();
  });

  it('should set failure payment note with title and checkout state on flow control failure', () => {
    const flowControlFailureCallback: Function = onFlowControlFailure.calls.argsFor(0)[0];
    flowControlFailureCallback({ additionalDetails: 'failure', title: 'failureTitle' });
    expect(component.modalStateService.paymentNote).toEqual('failure');
    expect(component.modalStateService.paymentNoteTitle).toEqual('failureTitle');
    expect(modalStateServiceSetCheckoutFormStateSpy).toHaveBeenCalledWith(CheckoutFormState.FAILURE_RESULT);
    expect(navigationService.navigate).toHaveBeenCalledWith(Route.PAYMENT_RESULT);
  });

  it('should set failure payment note without title', () => {
    const flowControlFailureCallback: Function = onFlowControlFailure.calls.argsFor(0)[0];
    flowControlFailureCallback({ additionalDetails: 'failure' });
    expect(component.modalStateService.paymentNote).toEqual('failure');
    expect(component.modalStateService.paymentNoteTitle).toBeUndefined();
  });

  it('should set failure payment note title without payment note', () => {
    const flowControlFailureCallback: Function = onFlowControlFailure.calls.argsFor(0)[0];
    flowControlFailureCallback({ title: 'failureTitle' });
    expect(component.modalStateService.paymentNote).toBeUndefined();
    expect(component.modalStateService.paymentNoteTitle).toEqual('failureTitle');
  });

  it('should set neither failure payment note nor failure payment note title', () => {
    const flowControlFailureCallback: Function = onFlowControlFailure.calls.argsFor(0)[0];
    flowControlFailureCallback();
    expect(component.modalStateService.paymentNote).toBeUndefined();
    expect(component.modalStateService.paymentNoteTitle).toBeUndefined();
    expect(component.modalStateService.hasCustomDetails).toBeFalsy();
  });

  it('should set success payment note with title and checkout state on flow control success', () => {
    const flowControlSuccessCallback: Function = onFlowControlSuccess.calls.argsFor(0)[0];
    flowControlSuccessCallback({ additionalDetails: 'success', title: 'successTitle' });
    expect(component.modalStateService.paymentNote).toEqual('success');
    expect(component.modalStateService.paymentNoteTitle).toEqual('successTitle');
    expect(component.modalStateService.paymentResultSuccessDetails).toBeUndefined();
    expect(component.modalStateService.hasCustomDetails).toBeFalsy();
    expect(modalStateServiceSetCheckoutFormStateSpy).toHaveBeenCalledWith(CheckoutFormState.SUCCESS_RESULT);
    expect(navigationService.navigate).toHaveBeenCalledWith(Route.PAYMENT_RESULT);
  });

  it('should set success payment note with title, paymentDetails and checkout state on flow control success', () => {
    const flowControlSuccessCallback: Function = onFlowControlSuccess.calls.argsFor(0)[0];
    flowControlSuccessCallback({ additionalDetails: 'success', title: 'successTitle', paymentDetails: 'details' });
    expect(component.modalStateService.paymentNote).toEqual('success');
    expect(component.modalStateService.paymentNoteTitle).toEqual('successTitle');
    expect(component.modalStateService.paymentResultSuccessDetails).toEqual('details');
    expect(component.modalStateService.hasCustomDetails).toBe(true);
    expect(modalStateServiceSetCheckoutFormStateSpy).toHaveBeenCalledWith(CheckoutFormState.SUCCESS_RESULT);
    expect(navigationService.navigate).toHaveBeenCalledWith(Route.PAYMENT_RESULT);
  });

  it('should set success payment note without title', () => {
    const flowControlSuccessCallback: Function = onFlowControlSuccess.calls.argsFor(0)[0];
    flowControlSuccessCallback({ additionalDetails: 'success' });
    expect(component.modalStateService.paymentNote).toEqual('success');
    expect(component.modalStateService.paymentNoteTitle).toBeUndefined();
    expect(component.modalStateService.hasCustomDetails).toBeFalsy();
  });

  it('should set success payment note title without payment note', () => {
    const flowControlSuccessCallback: Function = onFlowControlSuccess.calls.argsFor(0)[0];
    flowControlSuccessCallback({ title: 'successTitle' });
    expect(component.modalStateService.paymentNote).toBeUndefined();
    expect(component.modalStateService.paymentNoteTitle).toEqual('successTitle');
    expect(component.modalStateService.hasCustomDetails).toBeFalsy();
  });

  it('should set neither success payment note nor success payment note title', () => {
    const flowControlSuccessCallback: Function = onFlowControlSuccess.calls.argsFor(0)[0];
    flowControlSuccessCallback();
    expect(component.modalStateService.paymentNote).toBeUndefined();
    expect(component.modalStateService.paymentNoteTitle).toBeUndefined();
    expect(component.modalStateService.hasCustomDetails).toBeFalsy();
  });

  it('should make payment method selection when sliding back', () => {
    component.slideBack();
    expect(paymentMethodNavigationServiceSpy).toHaveBeenCalled();
  });

  function invokeNavigationEndCallback(path: string): void {
    const navigationEndCallback: Function = navigationService.subscribeForNavigationEnd.calls.argsFor(0)[0];
    navigationEndCallback(path);
  }
});

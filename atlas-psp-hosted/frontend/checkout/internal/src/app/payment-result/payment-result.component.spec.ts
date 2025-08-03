import { CheckoutDetailsService } from 'internal/src/app/shared/services/checkout-details.service';
import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { PaymentResultComponent } from 'internal/src/app/payment-result/payment-result.component';
import { Route } from 'internal/src/app/routing/routing';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { CheckoutFormState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { ComponentFixture, TestBed } from '@angular/core/testing';

describe('[UNIT TEST] PaymentResultComponent.', () => {
  const CURRENT_PAYMENT_METHOD = 'cards';
  const PAID_RESULT_DETAILS = 'You paid 3 €.';
  const PREVIOUS_COMPONENT = 'saved-card-edit';

  let component: PaymentResultComponent;
  let fixture: ComponentFixture<PaymentResultComponent>;
  let paymentTabElement: HTMLElement;

  let clickProcessingServiceOnPayButtonClickSpy: jasmine.Spy;
  let navigationSubscribeForCurrentRouteNavigationSpy: jasmine.Spy;
  let navigationSubscribeForNavigationEndSpy: jasmine.Spy;
  let navigationNavigateSpy: jasmine.Spy;
  let modalStateServiceCloseModalSpy: jasmine.Spy;
  let modalStateServiceSetCheckoutFormStateSpy: jasmine.Spy;

  beforeAll(() => {
    paymentTabElement = document.createElement('div');
    paymentTabElement.className = `payment-tab ${CURRENT_PAYMENT_METHOD}`;
    document.body.appendChild(paymentTabElement);
  });

  beforeEach(() => {
    const modalStateService: jasmine.SpyObj<any> = jasmine.createSpyObj('ModalStateService', [
      'closeModal',
      'setCheckoutFormState',
    ]);
    const clickProcessingService: jasmine.SpyObj<any> = jasmine.createSpyObj('ClickProcessingService', [
      'onPayButtonClick',
    ]);
    const navigationService: jasmine.SpyObj<any> = jasmine.createSpyObj('NavigationService', [
      'subscribeForCurrentRouteNavigation',
      'subscribeForNavigationEnd',
      'navigate',
    ]);

    clickProcessingServiceOnPayButtonClickSpy = clickProcessingService.onPayButtonClick;
    navigationSubscribeForCurrentRouteNavigationSpy = navigationService.subscribeForCurrentRouteNavigation;
    navigationSubscribeForNavigationEndSpy = navigationService.subscribeForNavigationEnd;
    navigationNavigateSpy = navigationService.navigate;
    navigationService.currentPaymentMethodComponent = CURRENT_PAYMENT_METHOD;
    navigationService.paymentMethodComponentStates = new Map<string, string>();
    modalStateServiceCloseModalSpy = modalStateService.closeModal;
    modalStateServiceSetCheckoutFormStateSpy = modalStateService.setCheckoutFormState;

    TestBed.configureTestingModule({
      declarations: [PaymentResultComponent],
      providers: [
        CommunicationProvider,
        SetupConfigProvider,
        CheckoutDetailsService,
        { provide: ModalStateService, useValue: modalStateService },
        { provide: ClickProcessingService, useValue: clickProcessingService },
        { provide: NavigationService, useValue: navigationService },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    });

    fixture = TestBed.createComponent(PaymentResultComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should subscribe for pay button click', () => {
    expect(clickProcessingServiceOnPayButtonClickSpy).toHaveBeenCalledWith(jasmine.any(Function));
  });

  it('should subscribe for current route navigation', () => {
    expect(navigationSubscribeForCurrentRouteNavigationSpy).toHaveBeenCalledWith(jasmine.any(Function));
  });

  it('should subscribe for navigation end', () => {
    expect(navigationSubscribeForNavigationEndSpy).toHaveBeenCalledWith(jasmine.any(Function));
  });

  [CheckoutFormState.SUCCESS_RESULT, CheckoutFormState.FAILURE_RESULT_SESSION_EXPIRED_CLOSE].forEach(
    (checkoutFormState) => {
      it(`should close modal on pay button click and ${checkoutFormState}`, () => {
        component.modalStateService.checkoutFormState = checkoutFormState;

        const onPayButtonClickCallback: Function = clickProcessingServiceOnPayButtonClickSpy.calls.argsFor(0)[0];
        onPayButtonClickCallback();

        expect(modalStateServiceCloseModalSpy).toHaveBeenCalled();
      });
    },
  );

  it(
    'should set checkout state to ACTIVE and navigate to current payment method on '
      + 'pay button click and FAILURE state',
    () => {
      component.modalStateService.checkoutFormState = CheckoutFormState.FAILURE_RESULT;

      const onPayButtonClickCallback: Function = clickProcessingServiceOnPayButtonClickSpy.calls.argsFor(0)[0];
      onPayButtonClickCallback();

      expect(modalStateServiceSetCheckoutFormStateSpy).toHaveBeenCalledWith(CheckoutFormState.ACTIVE);
      expect(navigationNavigateSpy).toHaveBeenCalledWith(CURRENT_PAYMENT_METHOD);
    },
  );

  [CheckoutFormState.FAILURE_RESULT, CheckoutFormState.FAILURE_RESULT_SAVED_CARDS_TRY_AGAIN].forEach((state) => {
    it(`should set checkout state to ACTIVE and navigate to previous component on " +
      "pay button click and ${state} state`, () => {
      component.navigationService.paymentMethodComponentStates.set(CURRENT_PAYMENT_METHOD, PREVIOUS_COMPONENT);
      component.modalStateService.checkoutFormState = state;

      const onPayButtonClickCallback: Function = clickProcessingServiceOnPayButtonClickSpy.calls.argsFor(0)[0];
      onPayButtonClickCallback();

      expect(modalStateServiceSetCheckoutFormStateSpy).toHaveBeenCalledWith(CheckoutFormState.ACTIVE);
      expect(navigationNavigateSpy).toHaveBeenCalledWith(PREVIOUS_COMPONENT);
    });
  });

  it('should setup correct SUCCESS result on current route navigation', () => {
    component.modalStateService.checkoutFormState = CheckoutFormState.SUCCESS_RESULT;

    const currentNavigationCallback: Function = navigationSubscribeForCurrentRouteNavigationSpy.calls.argsFor(0)[0];
    currentNavigationCallback();

    expect(component.paymentButtonLabel).toBe(component.setupConfigProvider.translation.buttonClose);
    expect(component.paymentTitle).toEqual(component.setupConfigProvider.translation.successTitle);
    expect(component.paymentStatusClass).toEqual('payment-result-success');
  });

  [
    {
      formState: CheckoutFormState.FAILURE_RESULT,
      buttonLabel: 'TRY AGAIN',
    },
    {
      formState: CheckoutFormState.FAILURE_RESULT_SAVED_CARDS_TRY_AGAIN,
      buttonLabel: 'TRY AGAIN',
    },
    {
      formState: CheckoutFormState.FAILURE_RESULT_SESSION_EXPIRED_CLOSE,
      buttonLabel: 'CLOSE',
    },
  ].forEach((checkout) => {
    it('should setup correct FAILURE result on current route navigation', () => {
      component.modalStateService.checkoutFormState = checkout.formState;

      const currentNavigationCallback: Function = navigationSubscribeForCurrentRouteNavigationSpy.calls.argsFor(0)[0];
      currentNavigationCallback();

      expect(component.paymentButtonLabel).toBe(checkout.buttonLabel);
      expect(component.paymentTitle).toEqual(component.setupConfigProvider.translation.failureTitle);
      expect(component.paymentStatusClass).toEqual('payment-result-failure');
    });
  });

  it('should show payment result details', () => {
    component.modalStateService.checkoutFormState = CheckoutFormState.SUCCESS_RESULT;
    component.modalStateService.paymentResultSuccessDetails = PAID_RESULT_DETAILS;

    fixture.detectChanges();

    const element: HTMLElement = fixture.debugElement.nativeElement.getElementsByClassName('payment-result-details')[0];
    expect(element.innerText).toBe(PAID_RESULT_DETAILS);
    const paymentSpaces: HTMLElement[] = fixture.debugElement.nativeElement.getElementsByClassName(
      'payment-result-space',
    );
    expect(paymentSpaces.length).toBe(0);
  });

  it('should hide payment result details and space', () => {
    component.modalStateService.checkoutFormState = CheckoutFormState.FAILURE_RESULT;

    fixture.detectChanges();

    const paymentSpaces: HTMLElement[] = fixture.debugElement.nativeElement.getElementsByClassName(
      'payment-result-space',
    );
    expect(paymentSpaces.length).toBe(0);
    const paymentDetails: HTMLElement[] = fixture.debugElement.nativeElement.getElementsByClassName(
      'payment-result-details',
    );
    expect(paymentDetails.length).toBe(0);
  });

  it('should show custom payment note and payment note title', () => {
    const paymentTitleText = 'payment title';
    const paymentNoteText = 'payment note';
    component.modalStateService.paymentNoteTitle = paymentTitleText;
    component.modalStateService.paymentNote = paymentNoteText;

    fixture.detectChanges();

    const { nativeElement } = fixture.debugElement;
    const paymentTitle: HTMLElement = nativeElement.querySelector('#payment-result-title');
    const paymentNote: HTMLElement = nativeElement.querySelector('.payment-result-note');

    expect(paymentTitle.textContent).toContain(paymentTitleText);
    expect(paymentNote.textContent).toContain(paymentNoteText);
  });

  it('should not show custom payment note and payment note title', () => {
    const componentPaymentTitle = 'the payment title';
    component.paymentTitle = componentPaymentTitle;
    component.modalStateService.paymentNoteTitle = undefined;
    component.modalStateService.paymentNote = undefined;

    fixture.detectChanges();

    const { nativeElement } = fixture.debugElement;
    const paymentTitle: HTMLElement = nativeElement.querySelector('#payment-result-title');
    const paymentNote: HTMLElement = nativeElement.querySelector('.payment-result-note');

    expect(paymentTitle.textContent).toContain(componentPaymentTitle);
    expect(paymentNote).toBeNull();
  });

  it('should reset payment note title', () => {
    component.modalStateService.paymentNoteTitle = 'defined title';

    const navigationEnd: Function = navigationSubscribeForNavigationEndSpy.calls.argsFor(0)[0];
    navigationEnd(Route.CARDS);

    expect(component.modalStateService.paymentNoteTitle).toBeUndefined();
  });

  it('should skip resetting payment note title on result page', () => {
    const paymentNoteTitle = 'defined title';
    component.modalStateService.paymentNoteTitle = paymentNoteTitle;

    const navigationEnd: Function = navigationSubscribeForNavigationEndSpy.calls.argsFor(0)[0];
    navigationEnd(Route.PAYMENT_RESULT);

    expect(component.modalStateService.paymentNoteTitle).toBe(paymentNoteTitle);
  });

  it('should remove disabled attribute on pay button click', () => {
    paymentTabElement.setAttribute('disabled', 'true');

    const onPayButtonClickCallback: Function = clickProcessingServiceOnPayButtonClickSpy.calls.argsFor(0)[0];
    onPayButtonClickCallback();

    expect(paymentTabElement.getAttribute('disabled')).toBeNull();
  });

  it('should add disabled attribute on current route navigation', () => {
    paymentTabElement.removeAttribute('disabled');

    const currentNavigationCallback: Function = navigationSubscribeForCurrentRouteNavigationSpy.calls.argsFor(0)[0];
    currentNavigationCallback();

    expect(paymentTabElement.getAttribute('disabled')).toBe('true');
  });

  it('should focus payment-result-container on current route navigation', () => {
    const currentNavigationCallback: Function = navigationSubscribeForCurrentRouteNavigationSpy.calls.argsFor(0)[0];
    currentNavigationCallback();

    expect(fixture.debugElement.nativeElement.ownerDocument.activeElement.className).toBe('payment-result-container');
  });

  it('should set aria label on current route navigation', () => {
    component.modalStateService.checkoutFormState = CheckoutFormState.SUCCESS_RESULT;
    component.modalStateService.paymentResultSuccessDetails = PAID_RESULT_DETAILS;

    const currentNavigationCallback: Function = navigationSubscribeForCurrentRouteNavigationSpy.calls.argsFor(0)[0];
    currentNavigationCallback();

    expect(component.ariaLabel).toBe(`Payment Successful ${PAID_RESULT_DETAILS}`);
  });
});

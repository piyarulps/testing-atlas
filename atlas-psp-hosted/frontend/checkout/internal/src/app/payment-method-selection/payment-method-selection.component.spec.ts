import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { By } from '@angular/platform-browser';
import { ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { PaymentMethod } from 'internal/src/app/shared/models/payment-method';
import { PaymentMethodNavigationService } from 'internal/src/app/routing/services/payment-method-navigation.service';
import { PaymentMethodSelectionComponent } from 'internal/src/app/payment-method-selection/payment-method-selection.component';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Style, StyleHelper } from 'hosted-utils';

const DEFAULT_BUTTON_COLOR_HEX = '#7887E6';
const DEFAULT_BUTTON_COLOR_RGB = 'rgb(120, 135, 230)';

const EXPECTED_STYLES: Style = {
  '.cards': {
    width: '25%',
    padding: 0,
    border: 'none',
    background: 'none',
  },
  '.directdebit': {
    width: '25%',
    padding: 0,
    border: 'none',
    background: 'none',
  },
  '.interac': {
    width: '25%',
    padding: 0,
    border: 'none',
    background: 'none',
  },
  '.paysafecard': {
    width: '25%',
    padding: 0,
    border: 'none',
    background: 'none',
  },
  '#ink-bar': {
    width: '25%',
    left: '0%',
  },
};

const PAYMENT_METHODS: PaymentMethod[] = [
  {
    paymentMethod: 'cards',
    currency: 'USD',
    accountId: '12345',
  },
  {
    paymentMethod: 'directdebit',
    currency: 'USD',
    accountId: '12347',
  },
  {
    paymentMethod: 'interac',
    currency: 'CAD',
    accountId: '12349',
  },
  {
    paymentMethod: 'paysafecard',
    currency: 'EUR',
    accountId: '12341',
  },
];

describe('[UNIT TEST] PaymentMethodSelectionComponent.', () => {
  let component: PaymentMethodSelectionComponent;
  let fixture: ComponentFixture<PaymentMethodSelectionComponent>;

  let modalStateServiceComponentInstance: jasmine.SpyObj<ModalStateService>;
  let setupConfigProviderInstance: jasmine.SpyObj<SetupConfigProvider>;

  let subscribeForConfigurationReceived: jasmine.Spy;
  let styleHelperApplyStyleSpy: jasmine.Spy;
  let paymentMethodSelectionRedirectToPaymentMethod: jasmine.Spy;
  let modalStateServiceIsPendingSpy: jasmine.Spy;
  let paymentMethodNavigationServiceSpy: jasmine.Spy;
  let fakeInkBar: HTMLElement;

  beforeEach(() => {
    styleHelperApplyStyleSpy = spyOn(StyleHelper, 'applyStyle').and.stub();
    const navigationService: jasmine.SpyObj<NavigationService> = jasmine.createSpyObj(
      'NavigationService',
      ['navigate'],
    );
    const paymentMethodNavigationService: jasmine.SpyObj<PaymentMethodNavigationService> = jasmine.createSpyObj(
      'PaymentMethodNavigationService',
      ['navigatePaymentMethod'],
    );
    paymentMethodNavigationServiceSpy
      = paymentMethodNavigationService.navigatePaymentMethod;
    const modalStateService: jasmine.SpyObj<ModalStateService> = jasmine.createSpyObj(
      'ModalStateService',
      ['checkoutFormState', 'isPending', 'isDisabled'],
    );
    modalStateServiceIsPendingSpy = modalStateService.isPending;
    const setupConfigProvider: jasmine.SpyObj<SetupConfigProvider> = jasmine.createSpyObj(
      'SetupConfigProvider',
      ['subscribeForConfigurationReceived'],
    );
    setupConfigProvider.buttonColor = DEFAULT_BUTTON_COLOR_HEX;
    setupConfigProvider.paymentMethodsConfig = [
      {
        paymentMethod: 'cards',
        currency: 'USD',
        accountId: '12345',
      },
      {
        paymentMethod: 'directdebit',
        currency: 'USD',
        accountId: '12347',
      },
      {
        paymentMethod: 'interac',
        currency: 'CAD',
        accountId: '12349',
      },
      {
        paymentMethod: 'paysafecard',
        currency: 'EUR',
        accountId: '12341',
      },
    ];
    subscribeForConfigurationReceived
      = setupConfigProvider.subscribeForConfigurationReceived;
    paymentMethodSelectionRedirectToPaymentMethod = spyOn(
      PaymentMethodSelectionComponent.prototype,
      'redirectToPaymentMethod',
    ).and.stub();

    TestBed.configureTestingModule({
      declarations: [PaymentMethodSelectionComponent],
      providers: [
        { provide: SetupConfigProvider, useValue: setupConfigProvider },
        { provide: NavigationService, useValue: navigationService },
        { provide: ModalStateService, useValue: modalStateService },
        { provide: PaymentMethodNavigationService, useValue: paymentMethodNavigationService },
      ],
      imports: [BrowserAnimationsModule],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(PaymentMethodSelectionComponent);
    modalStateServiceComponentInstance = TestBed.get(ModalStateService);
    setupConfigProviderInstance = TestBed.get(SetupConfigProvider);
    component = fixture.componentInstance;
    fakeInkBar = fixture.debugElement.query(By.css('#ink-bar')).nativeElement;
    fakeInkBar.style.left = '0%';
    fixture.detectChanges();
  });

  it('should invoke redirectToPaymentMethod with index of preferredPaymentMethod from the payment methods config',
    () => {
      const preferredPaymentMethod = 'directdebit';
      setupConfigProviderInstance.preferredPaymentMethod = preferredPaymentMethod;

      invokeSubscribeForConfigurationReceivedCallback();

      expect(paymentMethodSelectionRedirectToPaymentMethod).toHaveBeenCalledWith(1);
    });

  it('should invoke redirectToPaymentMethod with index of first payment method from payment'
      + ' methods config when preferredPaymentMethod is not present',
  () => {
    invokeSubscribeForConfigurationReceivedCallback();

    expect(
      paymentMethodSelectionRedirectToPaymentMethod,
    ).toHaveBeenCalledWith(0);
  });

  it('should use the payment button color for the ink-bar', () => {
    invokeSubscribeForConfigurationReceivedCallback();
    expect(fixture.debugElement.query(By.css('#ink-bar')).nativeElement.style.backgroundColor)
      .toEqual(DEFAULT_BUTTON_COLOR_RGB);
  });

  it('should apply correct styles to payment method navigation', () => {
    invokeSubscribeForConfigurationReceivedCallback();

    expect(styleHelperApplyStyleSpy).toHaveBeenCalledWith(EXPECTED_STYLES);
  });

  it(
    'should not display payment method selection bar when only one payment method is '
      + 'present in paymentMethodsConfig',
    () => {
      setupConfigProviderInstance.paymentMethodsConfig = [{ paymentMethod: 'cards' }];

      invokeSubscribeForConfigurationReceivedCallback();

      expect(styleHelperApplyStyleSpy).not.toHaveBeenCalled();
      expect(paymentMethodSelectionRedirectToPaymentMethod).not.toHaveBeenCalled();
      expect(component.paymentMethods).toEqual([]);
      expect(paymentMethodNavigationServiceSpy).toHaveBeenCalledWith(
        setupConfigProviderInstance.paymentMethodsConfig[0].paymentMethod,
      );
    },
  );

  it('should navigate to payment method', () => {
    paymentMethodSelectionRedirectToPaymentMethod.and.callThrough();
    component.paymentMethods = PAYMENT_METHODS;
    const paymentMethodIndex = 0;

    component.redirectToPaymentMethod(paymentMethodIndex);

    expect(fakeInkBar.style.left).toEqual('0%');
    expect(paymentMethodNavigationServiceSpy).toHaveBeenCalledWith(
      PAYMENT_METHODS[paymentMethodIndex].paymentMethod,
    );
  });

  [
    { isPending: true, isAnimationActive: true },
    { isPending: false, isAnimationActive: true },
    { isPending: true, isAnimationActive: false },
  ].forEach((pendingConfiguration) => {
    it(`should disable pointer cursor for '${JSON.stringify(pendingConfiguration)}'`, () => {
      invokeSubscribeForConfigurationReceivedCallback();

      modalStateServiceIsPendingSpy.and.returnValue(pendingConfiguration.isPending);
      modalStateServiceComponentInstance.isRouterAnimationActive = pendingConfiguration.isAnimationActive;

      fixture.detectChanges();
      const paymentTabElements: HTMLElement[] = fixture.debugElement.nativeElement
        .getElementsByClassName('payment-tab');

      for (const paymentTabElement of paymentTabElements) {
        expect(paymentTabElement.style.cursor).toEqual('auto');
      }
    });
  });

  it('should enable pointer cursor for not pending and not active animations', () => {
    invokeSubscribeForConfigurationReceivedCallback();

    modalStateServiceIsPendingSpy.and.returnValue(false);
    modalStateServiceComponentInstance.isRouterAnimationActive = false;

    fixture.detectChanges();
    const paymentTabElements: HTMLElement[] = fixture.debugElement.nativeElement.getElementsByClassName('payment-tab');

    for (const paymentTabElement of paymentTabElements) {
      expect(paymentTabElement.style.cursor).toEqual('pointer');
    }
  });

  it('should focus correct payment tab on arrow right', () => {
    invokeSubscribeForConfigurationReceivedCallback();
    fixture.detectChanges();
    const cards: HTMLElement = fixture.debugElement.nativeElement.querySelector('.payment-tab.cards');
    cards.focus();

    component.onArrowRight();

    const directdebit: HTMLElement = fixture.debugElement.nativeElement.querySelector('.payment-tab.directdebit');
    expect(cards.getAttribute('tabindex')).toBe('-1');
    expect(cards.getAttribute('aria-pressed')).toBe('false');
    expect(directdebit.getAttribute('tabindex')).toBe('3');
    expect(directdebit.getAttribute('aria-pressed')).toBe('false');
    expect(fixture.debugElement.nativeElement.ownerDocument.activeElement).toEqual(directdebit);
  });

  it('should focus correct payment tab on arrow left', () => {
    invokeSubscribeForConfigurationReceivedCallback();
    fixture.detectChanges();
    const cards: HTMLElement = fixture.debugElement.nativeElement.querySelector('.payment-tab.cards');
    cards.focus();

    component.onArrowLeft();

    const paysafecard: HTMLElement = fixture.debugElement.nativeElement.querySelector('.payment-tab.paysafecard');
    expect(cards.getAttribute('tabindex')).toBe('-1');
    expect(cards.getAttribute('aria-pressed')).toBe('false');
    expect(paysafecard.getAttribute('tabindex')).toBe('3');
    expect(paysafecard.getAttribute('aria-pressed')).toBe('false');
    expect(fixture.debugElement.nativeElement.ownerDocument.activeElement).toEqual(paysafecard);
  });

  it('should set aria-pressed on redirectToPaymentMethod invocation', () => {
    paymentMethodSelectionRedirectToPaymentMethod.and.callThrough();
    invokeSubscribeForConfigurationReceivedCallback();
    fixture.detectChanges();

    component.redirectToPaymentMethod(1);

    const cards: HTMLElement = fixture.debugElement.nativeElement.querySelector('.payment-tab.cards');
    expect(cards.getAttribute('tabindex')).toBe('-1');
    expect(cards.getAttribute('aria-pressed')).toBe('false');
    const directdebit: HTMLElement = fixture.debugElement.nativeElement.querySelector('.payment-tab.directdebit');
    expect(directdebit.getAttribute('tabindex')).toBe('3');
    expect(directdebit.getAttribute('aria-pressed')).toBe('true');
  });

  function invokeSubscribeForConfigurationReceivedCallback(): void {
    const configurationReceivedCallback: Function = subscribeForConfigurationReceived.calls.argsFor(0)[0];
    configurationReceivedCallback.call(component);
  }
});

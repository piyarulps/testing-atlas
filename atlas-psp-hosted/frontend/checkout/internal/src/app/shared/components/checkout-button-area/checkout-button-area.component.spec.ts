import { CheckoutButtonAreaComponent } from 'internal/src/app/shared/components/checkout-button-area/checkout-button-area.component';
import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { CommonModule } from '@angular/common';
import { ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TRANSLATIONS } from 'internal/src/app/shared/translations';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, ViewChild } from '@angular/core';

@Component({
  selector: 'host-component',
  template: '<checkout-button-area>TEST</checkout-button-area>',
})
class TestHostComponent {
  @ViewChild(CheckoutButtonAreaComponent, { static: true })
  public buttonComponent: CheckoutButtonAreaComponent;
}

describe('[UNIT TEST] CheckoutButtonAreaComponent.', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let component: TestHostComponent;
  let clickProcessingSpy: jasmine.Spy;
  let modalStateServiceSetCheckoutFormStateSpy: jasmine.Spy;
  let setupConfigProvider: jasmine.SpyObj<SetupConfigProvider>;
  const buttonId = 'button-id';

  beforeEach(async(() => {
    const clickProcessingService: jasmine.SpyObj<ClickProcessingService> = jasmine.createSpyObj(
      'ClickProcessingService',
      ['processClick'],
    );
    clickProcessingSpy = clickProcessingService.processClick;

    const modalStateService: jasmine.SpyObj<ModalStateService> = jasmine.createSpyObj('ModalStateService', [
      'isPending',
      'isDisabled',
      'setModalState',
      'subscribeForCheckoutFormStateChanges',
      'subscribeForModalStateContextChanges',
    ]);
    modalStateServiceSetCheckoutFormStateSpy = modalStateService.subscribeForCheckoutFormStateChanges;

    setupConfigProvider = jasmine.createSpyObj('SetupConfigProvider', ['dummy']);
    setupConfigProvider.translation = TRANSLATIONS.en_US;
    setupConfigProvider.displayCurrency = 'HUF';
    setupConfigProvider.displayAmount = '43.21';

    TestBed.configureTestingModule({
      declarations: [CheckoutButtonAreaComponent, TestHostComponent],
      imports: [CommonModule],
      providers: [
        { provide: ClickProcessingService, useValue: clickProcessingService },
        { provide: SetupConfigProvider, useValue: setupConfigProvider },
        { provide: ModalStateService, useValue: modalStateService },
      ],
    })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(TestHostComponent);
        component = fixture.componentInstance;
        component.buttonComponent.buttonId = buttonId;
        component.buttonComponent.paymentButtonLabel = 'TEST';
        fixture.detectChanges();
      });
  }));

  function getButton(newButtonId?: string): HTMLElement {
    if (newButtonId) {
      return fixture.nativeElement.querySelector(`#${newButtonId}`);
    }
    return fixture.nativeElement.querySelector(`#${buttonId}`);
  }

  it('should create', () => {
    expect(component).toBeTruthy();
    const buttonComponent: HTMLElement = getButton();
    expect(buttonComponent.innerText).toBe('TEST');

    const orderTotal: string = fixture.nativeElement.querySelector('checkout-button-area').innerText;
    const currency: string = setupConfigProvider.displayCurrency;
    const amount: string = setupConfigProvider.displayAmount;
    expect(orderTotal).toContain(`${setupConfigProvider.translation.orderTotal}: ${currency} ${amount}`);
  });

  it('Button id properly set on component initialization', () => {
    const newButtonId = 'new-id';
    component.buttonComponent.buttonId = newButtonId;
    fixture.detectChanges();
    expect(getButton(newButtonId)).toBeDefined();
  });

  it('When customButton is set, no predefined button exists', () => {
    component.buttonComponent.customButton = true;
    fixture.detectChanges();
    expect(getButton()).toBeFalsy();

    const orderTotal: string = fixture.nativeElement.querySelector('checkout-button-area').innerText;
    expect(orderTotal).toContain('TEST');

    const currency: string = setupConfigProvider.displayCurrency;
    const amount: string = setupConfigProvider.displayAmount;
    expect(orderTotal).toContain(`${setupConfigProvider.translation.orderTotal}: ${currency} ${amount}`);
  });

  it('When isAmountVisible is set to false, no order total exists', () => {
    component.buttonComponent.isAmountVisible = false;
    fixture.detectChanges();
    expect(component).toBeTruthy();
    const buttonComponent: HTMLElement = getButton();
    expect(buttonComponent.innerText).toBe('TEST');

    const orderTotal: string = fixture.nativeElement.querySelector('checkout-button-area .order-total').innerText;
    expect(orderTotal).toBeFalsy();
  });

  it('Remove focus on subscribeForCheckoutFormStateChanges', () => {
    const event: any = { target: getButton() };
    const eventTargetBlurSpy: any = spyOn(event.target, 'blur');

    const onCheckoutFormStateChange: Function = modalStateServiceSetCheckoutFormStateSpy.calls.argsFor(0)[0];
    onCheckoutFormStateChange();

    expect(eventTargetBlurSpy).toHaveBeenCalledTimes(1);
  });

  it('Process click with no predefined event', () => {
    const button: HTMLElement = getButton();
    button.click();

    expect(clickProcessingSpy).toHaveBeenCalledTimes(1);
  });

  it('Process click with predefined event', () => {
    component.buttonComponent.clicked.subscribe(() => { /** Empty function */ });

    const button: HTMLElement = getButton();
    button.click();

    expect(clickProcessingSpy).toHaveBeenCalledTimes(0);
  });

  it('should process click on enter on input element', () => {
    const event: any = { target: document.createElement('input') } as any;
    component.buttonComponent.onEnter(event);

    expect(clickProcessingSpy).toHaveBeenCalledTimes(1);
  });

  it('should not process click on enter on div element', () => {
    const event: any = { target: document.createElement('div') } as any;
    component.buttonComponent.onEnter(event);

    expect(clickProcessingSpy).toHaveBeenCalledTimes(0);
  });
});

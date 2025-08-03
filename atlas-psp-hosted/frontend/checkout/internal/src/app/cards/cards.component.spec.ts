import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { CardsComponent } from 'internal/src/app/cards/cards.component';
import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { CommonComponentsModule } from 'internal/src/app/shared/components/common.components.module';
import { CommonDirectivesModule } from 'internal/src/app/shared/directives/common.directives.module';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { PaymentResultService } from 'internal/src/app/shared/services/payment-result.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TextMaskModule } from 'angular2-text-mask';
import { TokenizationService } from 'internal/src/app/cards/tokenization.service';
import { TRANSLATIONS } from 'internal/src/app/shared/translations';
import {
  AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule,
} from '@angular/forms';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import {
  BillingAddress,
  CommunicationProvider,
  ShippingAddress,
} from 'internal/src/app/shared/providers/communication.provider';
import { CardValidation, HostedError, HostedErrorEntity } from 'hosted-utils';
import { CommunicationError, ErrorType } from 'internal/src/app/shared/helpers/error-mapping.helper';
import { ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';

const COMMUNICATION_ERROR: HostedErrorEntity = HostedError.createInvalidThreeDSAccountIdError();

const BILLING_ADDRESS: BillingAddress = {
  country: 'CA',
  zip: 'M2H Z3P',
  state: 'ON',
  city: 'Toronto',
  street: '100 Queen Street',
  street2: '201',
};

const SHIPPING_ADDRESS: ShippingAddress = {
  recipientName: 'Brian Robinson',
  street: '4th Floor',
  street2: 'Unit #34',
  city: 'San Jose',
  country: 'US',
  zip: '95131',
  state: 'CA',
};

describe('[UNIT TEST] CardsComponent.', () => {
  let fixture: ComponentFixture<CardsComponent>;
  let component: CardsComponent;
  let paymentResultService: PaymentResultService;

  let modalStateServiceSetModalStateSpy: jasmine.Spy;
  let tokenizationServiceTokenizeSpy: jasmine.Spy;
  let communicationProviderSendTokenizationResultSpy: jasmine.Spy;
  let clickProcessingServiceOnPayButtonClick: jasmine.Spy;
  let subscribeForCurrentRouteNavigation: jasmine.Spy;

  beforeEach(async(() => {
    const modalStateService: jasmine.SpyObj<ModalStateService> = jasmine.createSpyObj('ModalStateService', [
      'setModalState',
      'subscribeForCheckoutFormStateChanges',
      'subscribeForModalStateContextChanges',
      'isDisabled',
      'isPending',
    ]);
    paymentResultService = jasmine.createSpyObj('PaymentResultService', ['handleError', 'setFieldValidationClass']);
    const tokenizationService: jasmine.SpyObj<TokenizationService> = jasmine.createSpyObj('TokenizationService', [
      'tokenize',
    ]);
    const clickProcessingService: jasmine.SpyObj<ClickProcessingService> = jasmine.createSpyObj(
      'ClickProcessingService',
      ['onPayButtonClick', 'processClick'],
    );
    const communicationProvider: jasmine.SpyObj<CommunicationProvider> = jasmine.createSpyObj('CommunicationProvider', [
      'sendTokenizationResult',
    ]);
    const logger: jasmine.SpyObj<InternalLoggerService> = jasmine.createSpyObj('InternalLoggerService', ['log']);
    const navigationService: jasmine.SpyObj<NavigationService> = jasmine.createSpyObj('NavigationService', [
      'subscribeForCurrentRouteNavigation',
    ]);
    subscribeForCurrentRouteNavigation = navigationService.subscribeForCurrentRouteNavigation;
    modalStateServiceSetModalStateSpy = modalStateService.setModalState;
    tokenizationServiceTokenizeSpy = tokenizationService.tokenize;
    clickProcessingServiceOnPayButtonClick = clickProcessingService.onPayButtonClick;
    communicationProviderSendTokenizationResultSpy = communicationProvider.sendTokenizationResult;
    const setupConfigProvider: jasmine.SpyObj<SetupConfigProvider> = jasmine.createSpyObj('SetupConfigProvider', [
      'getBillingAddress',
      'getShippingAddress',
      'getHolderName',
    ]);
    setupConfigProvider.translation = TRANSLATIONS.en_US;
    setupConfigProvider.displayCurrency = 'HUF';
    setupConfigProvider.displayAmount = '43.21';
    setupConfigProvider.singleUseProfileToken = 'validToken';
    setupConfigProvider.showSaveCardCheckboxes = true;
    setupConfigProvider.threeDS = { useThreeDSecureVersion2: false };
    setupConfigProvider.threeDSecureV2Details = {
      brandsToDeviceFingerprint: ['MASTERCARD', 'MAESTRO'],
      merchantEnabled: true,
    };
    setupConfigProvider.getBillingAddress.and.returnValue(BILLING_ADDRESS);
    setupConfigProvider.getShippingAddress.and.returnValue(SHIPPING_ADDRESS);
    setupConfigProvider.getHolderName.and.returnValue('Joe Black');

    TestBed.configureTestingModule({
      declarations: [CardsComponent],
      imports: [
        ReactiveFormsModule,
        TextMaskModule,
        BrowserAnimationsModule,
        CommonComponentsModule,
        CommonDirectivesModule,
      ],
      providers: [
        FormBuilder,
        { provide: ClickProcessingService, useValue: clickProcessingService },
        { provide: ModalStateService, useValue: modalStateService },
        { provide: TokenizationService, useValue: tokenizationService },
        { provide: CommunicationProvider, useValue: communicationProvider },
        { provide: InternalLoggerService, useValue: logger },
        { provide: PaymentResultService, useValue: paymentResultService },
        { provide: SetupConfigProvider, useValue: setupConfigProvider },
        { provide: NavigationService, useValue: navigationService },
      ],
    })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(CardsComponent);
        component = fixture.componentInstance;
        component.ngOnInit();
      });
  }));

  it('should invoke tokenization on payment button click', () => {
    invokeOnPayButtonClickCallback();
    expect(tokenizationServiceTokenizeSpy).toHaveBeenCalled();
  });

  it('should change payment note on communication error display', () => {
    expect(component.modalStateService.paymentNote).toBe(undefined);
    invokeOnPayButtonClickCallback();
    invokeTokenizeErrorCallback(ErrorType.Display);

    expect(paymentResultService.handleError).toHaveBeenCalledWith(
      {
        type: ErrorType.Display,
        message: 'Communication Error',
        error: COMMUNICATION_ERROR,
      },
      jasmine.any(FormGroup),
    );
  });

  it('should invoke communication provider on communication error callback', () => {
    invokeOnPayButtonClickCallback();
    expect(communicationProviderSendTokenizationResultSpy).not.toHaveBeenCalled();

    invokeTokenizeErrorCallback(ErrorType.Callback);

    expect(communicationProviderSendTokenizationResultSpy).toHaveBeenCalledWith(
      COMMUNICATION_ERROR,
      null,
      null,
      null,
      null,
    );
  });

  it('should call modalStateService.handleError with proper field error after field backend error', () => {
    setControlValue('cvv', '311');
    fixture.detectChanges();
    expect(paymentResultService.setFieldValidationClass).toHaveBeenCalledWith('cvv', true);
    invokeOnPayButtonClickCallback();
    expect(modalStateServiceSetModalStateSpy).toHaveBeenCalledWith(ModalState.PENDING);

    invokeTokenizeErrorCallback(ErrorType.Fields);

    expect(paymentResultService.handleError).toHaveBeenCalledWith(
      {
        type: ErrorType.Fields,
        message: 'Communication Error',
        error: COMMUNICATION_ERROR,
        invalidFields: ['cvv'],
      },
      jasmine.any(FormGroup),
    );
  });

  it('should not call backend once luhn check failed', () => {
    setControlValue('cvv', '311');
    setControlValue('card', '411111111111111');
    setControlValue('date', '12 / 22');
    invokeOnPayButtonClickCallback();
    invokeTokenizeErrorCallback(ErrorType.Fields, ['card']);
    expect(paymentResultService.setFieldValidationClass).toHaveBeenCalledWith('card', false);
    expect(component.cardForm.valid).toBeFalsy();
    setControlValue('cvv', '312');
    expect(component.cardForm.valid).toBeFalsy();
  });

  ['', 'A'].forEach((invalidHolderName) => {
    it('should mark holder name as invalid when merchant is 3DS enabled and card brand is supported', () => {
      spyOn(CardValidation, 'isCardBrandSupportedByMerchant').and.returnValue(true);
      const config: SetupConfigProvider = TestBed.get(SetupConfigProvider);
      config.threeDS = { useThreeDSecureVersion2: true };
      fixture.detectChanges();

      setControlValue('name', invalidHolderName);
      invokeOnPayButtonClickCallback();
      expect(component.cardForm.controls.name.valid).toBeFalsy();
    });

    it('should mark holder name as valid when merchant is 3DS enabled and card brand is not supported', () => {
      spyOn(CardValidation, 'isCardBrandSupportedByMerchant').and.returnValue(false);
      const config: SetupConfigProvider = TestBed.get(SetupConfigProvider);
      config.threeDS = { useThreeDSecureVersion2: true };
      fixture.detectChanges();

      setControlValue('name', invalidHolderName);
      invokeOnPayButtonClickCallback();
      expect(component.cardForm.controls.name.valid).toBeTruthy();
    });
  });

  it('should mark holder name as valid when merchant is 3DS enabled and card brand is supported', () => {
    spyOn(CardValidation, 'isCardBrandSupportedByMerchant').and.returnValue(true);
    const config: SetupConfigProvider = TestBed.get(SetupConfigProvider);
    config.threeDS = { useThreeDSecureVersion2: true };
    fixture.detectChanges();

    setControlValue('name', 'John Doe');
    invokeOnPayButtonClickCallback();
    expect(component.cardForm.controls.name.valid).toBeTruthy();
  });

  it('should make card holder name optional when merchant is 3DS enabled and card brand is not supported', () => {
    spyOn(CardValidation, 'isCardBrandSupportedByMerchant').and.returnValue(false);
    const config: SetupConfigProvider = TestBed.get(SetupConfigProvider);
    config.threeDS = { useThreeDSecureVersion2: true };
    fixture.detectChanges();

    setControlValue('name', '');
    invokeOnPayButtonClickCallback();
    expect(component.cardForm.controls.name.valid).toBeTruthy();

    setControlValue('name', 'A');
    invokeOnPayButtonClickCallback();
    expect(component.cardForm.controls.name.valid).toBeTruthy();

    setControlValue('name', 'John Doe');
    invokeOnPayButtonClickCallback();
    expect(component.cardForm.controls.name.valid).toBeTruthy();
  });

  it('should validate card holder name on card number change', () => {
    const isCardBrandSupportedByMerchantSpy: jasmine.Spy = spyOn(
      CardValidation,
      'isCardBrandSupportedByMerchant',
    ).and.returnValue(false);
    const config: SetupConfigProvider = TestBed.get(SetupConfigProvider);
    config.threeDS = { useThreeDSecureVersion2: true };
    fixture.detectChanges();

    setControlValue('name', '');
    expect(component.cardForm.controls.name.valid).toBeTruthy();

    isCardBrandSupportedByMerchantSpy.and.returnValue(true);
    setControlValue('card', '4111111111111111');
    expect(component.cardForm.controls.name.valid).toBeFalsy();
  });

  it('should initialize payment button', () => {
    fixture.detectChanges();
    const paymentButtonSelector = 'checkout-button-area #payment-button-label';
    const paymentButtonLabel: string = fixture.nativeElement.querySelector(paymentButtonSelector).innerHTML;
    expect(paymentButtonLabel).toBe(component.setupConfigProvider.translation.paymentButtonLabel);
  });

  it('should initialize order total', () => {
    fixture.detectChanges();
    const orderTotal: string = fixture.nativeElement.querySelector('checkout-button-area .order-total').innerText;
    const currency: string = component.setupConfigProvider.displayCurrency;
    const amount: string = component.setupConfigProvider.displayAmount;
    expect(orderTotal).toBe(`${component.setupConfigProvider.translation.orderTotal}: ${currency} ${amount}`);
  });

  it('should initialize button area with custom button label', () => {
    const newButtonLabel = 'Some new label';
    component.setupConfigProvider.buttonLabel = newButtonLabel;
    fixture.detectChanges();
    const paymentButtonSelector = 'checkout-button-area #payment-button-label';
    const paymentButtonLabel: string = fixture.nativeElement.querySelector(paymentButtonSelector).innerHTML;
    expect(paymentButtonLabel).toBe(newButtonLabel);

    const orderTotal: string = fixture.nativeElement.querySelector('checkout-button-area .order-total').innerText;
    const currency: string = component.setupConfigProvider.displayCurrency;
    const amount: string = component.setupConfigProvider.displayAmount;
    expect(orderTotal).toBe(`${component.setupConfigProvider.translation.orderTotal}: ${currency} ${amount}`);
  });

  it('should show success details if fields are valid and pay button click', () => {
    spyOn(CardValidation, 'getCardBrandValidationPatternByCardValue').and.callFake(() =>
      ({
        name: 'visA',
        codeLength: 3,
        lengths: [20],
        pattern: '',
      }));

    setControlValue('cvv', '311');
    setControlValue('card', '4111111111111111');
    setControlValue('date', '12 / 22');
    invokeOnPayButtonClickCallback();
    expect(component.modalStateService.paymentResultSuccessDetails).toContain(`
        <span class="detail-info">HUF 43.21</span> was charged to
        <div class="result-card-icon-container">
            <div class="instrument result-card-icon-item">**** **** **** 1111 </div>
            <div class="cards-brand-logo result-card-icon-item visa"></div>
        </div>
    `); // Keep white space to match the text
  });

  it('should resolve card brand style', () => {
    spyOn(CardValidation, 'getCardBrandValidationPatternByCardValue').and.callFake(() =>
      ({
        name: 'american express',
        codeLength: 3,
        lengths: [20],
        pattern: '',
      }));

    setControlValue('card', '341090619874000');
    fixture.detectChanges();

    const cardLogo: HTMLElement = fixture.nativeElement.querySelector('#cards-form-brand-logo');
    expect(cardLogo.classList.contains('american_express')).toBeTruthy();
  });

  it('should handle saved card change when saveCard is checked', () => {
    fixture.detectChanges();
    const hostElement: HTMLElement = fixture.nativeElement;
    const saveCardCheckbox: HTMLElement = hostElement.querySelector('#cards-form-remember-me');
    saveCardCheckbox.click();

    const setAsDefultCheckbox: HTMLInputElement = hostElement.querySelector('#cards-form-default-card');

    expect(setAsDefultCheckbox.disabled).toBeFalsy();
  });

  it('should display save card checkboxes', () => {
    fixture.detectChanges();
    const checkboxesDiv: HTMLElement = fixture.nativeElement.querySelector('#cards-form-checkbox-container');
    expect(checkboxesDiv).toBeDefined();
  });

  it('should return checkboxes values', () => {
    fixture.detectChanges();
    const hostElement: HTMLElement = fixture.nativeElement;
    const saveCardCheckbox: HTMLElement = hostElement.querySelector('#cards-form-remember-me');
    saveCardCheckbox.click();
    const setAsDefultCheckbox: HTMLInputElement = hostElement.querySelector('#cards-form-default-card');
    setAsDefultCheckbox.click();

    expect(component.cardForm.value.saveCard).toBeTruthy();
    expect(component.cardForm.value.defaultCard).toBeTruthy();
  });

  it('should enable tooltip animation when icon is clicked', () => {
    fixture.detectChanges();
    expect(component.showTooltip).toBeFalsy();
    expect(component.disableTooltipAnimation).toBeFalsy();

    component.showTheTooltip();

    expect(component.showTooltip).toBeTruthy();
    expect(component.disableTooltipAnimation).toBeFalsy();
  });

  it('should reset the tooltip when navigation occurs', () => {
    fixture.detectChanges();
    expect(component.showTooltip).toBeFalsy();
    expect(component.disableTooltipAnimation).toBeFalsy();

    subscribeForCurrentRouteNavigation.calls.argsFor(0)[0]();

    expect(component.showTooltip).toBeFalsy();
    expect(component.disableTooltipAnimation).toBeTruthy();
  });

  function invokeOnPayButtonClickCallback(): void {
    component.modalStateService.isFormValid = true;
    const onPayButtonClickCallback: Function = clickProcessingServiceOnPayButtonClick.calls.argsFor(0)[0];
    onPayButtonClickCallback();
  }

  function invokeTokenizeErrorCallback(type: ErrorType, invalidFields: string[] = ['cvv']): void {
    const errorCallback: (
      communicationError: CommunicationError
    ) => void = tokenizationServiceTokenizeSpy.calls.argsFor(0)[6];
    const error: CommunicationError = {
      type,
      message: 'Communication Error',
      error: COMMUNICATION_ERROR,
      ...(type === ErrorType.Fields && { invalidFields }),
    };
    errorCallback(error);
  }

  function setControlValue(control: string, value: string): void {
    const cardFormControl: AbstractControl = component.cardForm.controls[control];
    cardFormControl.setValue(value);
    cardFormControl.markAsDirty();
    cardFormControl.updateValueAndValidity();
  }
});

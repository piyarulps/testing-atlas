import { BillingAddress } from 'internal/src/app/shared/providers/communication.provider';
import { BillingAddressComponent } from 'internal/src/app/direct-debit/billing-address/billing-address.component';
import { BillingAddressProvider } from 'internal/src/app/direct-debit/billing-address.provider';
import { By } from '@angular/platform-browser';
import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { CommonComponentsModule } from 'internal/src/app/shared/components/common.components.module';
import { CommonDirectivesModule } from 'internal/src/app/shared/directives/common.directives.module';
import { CommonModule } from '@angular/common';
import { DirectivesModule } from 'internal/src/app/directives/directives.module';
import { FormsModule } from '@angular/forms';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { Route } from 'internal/src/app/routing/routing';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TRANSLATIONS } from 'internal/src/app/shared/translations';
import { ValidationService } from 'internal/src/app/direct-debit/validation.service';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';

describe('[UNIT TEST] BillingAddressComponent - Direct debit.', () => {
  const BILLING_ADDRESS: BillingAddress = {
    city: 'Pernik',
    country: 'CA',
    zip: '2300',
    street: 'Ivan Rilski',
    state: 'ON',
    street2: 'Ivan Rilski 2',
  };

  const EMPTY_BILLING_ADDRESS: BillingAddress = {
    city: '',
    country: '',
    zip: '',
    street: '',
    state: undefined,
    street2: undefined,
  };

  let fixture: ComponentFixture<BillingAddressComponent>;
  let component: BillingAddressComponent;
  let validationService: jasmine.SpyObj<ValidationService>;
  let modalStateServiceInstance: jasmine.SpyObj<ModalStateService>;

  let clickProcessingServiceOnPayButtonClickSpy: jasmine.Spy;
  let navigationServiceNavigateSpy: jasmine.Spy;
  let modalStateServiceSetModalState: jasmine.Spy;
  let billingAddressProviderGetBillingAddressSpy: jasmine.Spy;
  let setupConfigProviderGetBillingAddressSpy: jasmine.Spy;

  beforeEach(async(() => {
    const clickProcessingService: jasmine.SpyObj<ClickProcessingService> = jasmine.createSpyObj(
      'ClickProcessingService',
      ['onPayButtonClick', 'processClick'],
    );
    clickProcessingServiceOnPayButtonClickSpy = clickProcessingService.onPayButtonClick;
    const modalStateService: jasmine.SpyObj<ModalStateService> = jasmine.createSpyObj('ModalStateService', [
      'isPending',
      'isDisabled',
      'setModalState',
      'subscribeForCheckoutFormStateChanges',
      'subscribeForModalStateContextChanges',
    ]);
    modalStateServiceSetModalState = modalStateService.setModalState;
    const setupConfigProvider: jasmine.SpyObj<SetupConfigProvider> = jasmine.createSpyObj('SetupConfigProvider', [
      'getBillingAddress',
    ]);
    setupConfigProvider.getBillingAddress.and.returnValue(JSON.parse(JSON.stringify(BILLING_ADDRESS)));
    setupConfigProviderGetBillingAddressSpy = setupConfigProvider.getBillingAddress;
    setupConfigProvider.translation = TRANSLATIONS.en_US;
    setupConfigProvider.currency = 'CAD';
    const navigationService: jasmine.SpyObj<NavigationService> = jasmine.createSpyObj('NavigationService', [
      'subscribeForCurrentRouteNavigation',
      'navigate',
    ]);
    navigationServiceNavigateSpy = navigationService.navigate;
    const billingAddressProvider: jasmine.SpyObj<BillingAddressProvider> = jasmine.createSpyObj(
      'BillingAddressProvider',
      ['setBillingAddress', 'getBillingAddress'],
    );
    billingAddressProvider.getBillingAddress.and.returnValue(EMPTY_BILLING_ADDRESS);
    billingAddressProviderGetBillingAddressSpy = billingAddressProvider.getBillingAddress;
    validationService = jasmine.createSpyObj('ValidationService', ['areFieldsValid']);
    validationService.areFieldsValid.and.returnValue(true);

    TestBed.configureTestingModule({
      declarations: [BillingAddressComponent],
      imports: [CommonComponentsModule, CommonDirectivesModule, CommonModule, DirectivesModule, FormsModule],
      providers: [
        { provide: ClickProcessingService, useValue: clickProcessingService },
        { provide: ModalStateService, useValue: modalStateService },
        { provide: SetupConfigProvider, useValue: setupConfigProvider },
        { provide: NavigationService, useValue: navigationService },
        { provide: BillingAddressProvider, useValue: billingAddressProvider },
        { provide: ValidationService, useValue: validationService },
      ],
    })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(BillingAddressComponent);
        component = fixture.componentInstance;
        component.ngOnInit();

        modalStateServiceInstance = TestBed.get(ModalStateService);
      });
  }));

  it('should navigate to direct debit eft component on pay button click', () => {
    invokeOnPayButtonClickCallback();

    expect(navigationServiceNavigateSpy).toHaveBeenCalledWith(Route.DIRECT_DEBIT_EFT);
  });

  it('should not navigate to direct debit eft component on pay button click when fields are invalid', () => {
    validationService.areFieldsValid.and.returnValue(false);

    invokeOnPayButtonClickCallback();

    expect(navigationServiceNavigateSpy).not.toHaveBeenCalled();
    expect(modalStateServiceSetModalState).toHaveBeenCalledWith(ModalState.SHAKE);
  });

  it('should use setupConfigProvider billing address if present', () => {
    const expectedBillingAddress: BillingAddress = JSON.parse(JSON.stringify(BILLING_ADDRESS));
    expectedBillingAddress.street2 = undefined;
    expectedBillingAddress.state = undefined;

    expect(setupConfigProviderGetBillingAddressSpy).toHaveBeenCalledTimes(1);
    expect(component.billingAddress).toEqual(expectedBillingAddress);
  });

  it('should use billing address provider address if none present in the setup config provider', () => {
    setupConfigProviderGetBillingAddressSpy.and.returnValue(undefined);
    component.ngOnInit();
    expect(billingAddressProviderGetBillingAddressSpy).toHaveBeenCalledTimes(1);
    expect(component.billingAddress).toEqual(billingAddressProviderGetBillingAddressSpy());
  });

  it('should use billing address provider address if currency is not supported by the country in the setup', () => {
    const billingAddress: BillingAddress = JSON.parse(JSON.stringify(BILLING_ADDRESS));
    billingAddress.country = 'US';
    setupConfigProviderGetBillingAddressSpy.and.returnValue(billingAddress);
    component.ngOnInit();
    expect(billingAddressProviderGetBillingAddressSpy).toHaveBeenCalledTimes(1);
    const expectedBillingAddress: BillingAddress = JSON.parse(JSON.stringify(EMPTY_BILLING_ADDRESS));
    expectedBillingAddress.country = 'CA';
    expectedBillingAddress.street2 = undefined;
    expectedBillingAddress.state = undefined;
    expect(component.billingAddress).toEqual(expectedBillingAddress);
  });

  it('should set empty string when city and street are undefined', () => {
    const billingAddress: BillingAddress = JSON.parse(JSON.stringify(BILLING_ADDRESS));
    billingAddress.city = undefined;
    billingAddress.street = undefined;
    setupConfigProviderGetBillingAddressSpy.and.returnValue(billingAddress);
    component.ngOnInit();
    expect(billingAddressProviderGetBillingAddressSpy).not.toHaveBeenCalledWith();
    const expectedBillingAddress: BillingAddress = JSON.parse(JSON.stringify(BILLING_ADDRESS));
    expectedBillingAddress.city = '';
    expectedBillingAddress.street = '';
    expectedBillingAddress.street2 = undefined;
    expectedBillingAddress.state = undefined;
    expect(component.billingAddress).toEqual(expectedBillingAddress);
  });

  it('all fields should be readonly during router animation', () => {
    const street: HTMLInputElement = fixture.debugElement.query(By.css('#street')).nativeElement;
    const city: HTMLInputElement = fixture.debugElement.query(By.css('#street')).nativeElement;
    const zip: HTMLInputElement = fixture.debugElement.query(By.css('#street')).nativeElement;
    expect(street.readOnly).toBe(false);
    expect(city.readOnly).toBe(false);
    expect(zip.readOnly).toBe(false);

    modalStateServiceInstance.isRouterAnimationActive = true;
    fixture.detectChanges();

    expect(street.readOnly).toBe(true);
    expect(city.readOnly).toBe(true);
    expect(zip.readOnly).toBe(true);
  });

  function invokeOnPayButtonClickCallback(): void {
    const onPayButtonClickCallback: Function = clickProcessingServiceOnPayButtonClickSpy.calls.argsFor(0)[0];
    onPayButtonClickCallback();
  }
});

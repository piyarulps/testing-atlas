import { ErrorType } from 'internal/src/app/shared/helpers/error-mapping.helper';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { PaymentResultService } from 'internal/src/app/shared/services/payment-result.service';
import { Route } from 'internal/src/app/routing/routing';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TestBed } from '@angular/core/testing';
import { TRANSLATIONS } from 'internal/src/app/shared/translations';
import { CheckoutFormState, ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { FormControl, FormGroup } from '@angular/forms';

describe('[UNIT TEST] PaymentResultService.', () => {
  let paymentResultService: PaymentResultService;
  let modalStateService: ModalStateService;
  let navigationService: NavigationService;
  let setupConfigProvider: SetupConfigProvider;

  beforeEach(() => {
    navigationService = jasmine.createSpyObj('NavigationService', ['navigate']);

    setupConfigProvider = jasmine.createSpyObj('SetupConfigProvider', ['dummy']);
    setupConfigProvider.translation = TRANSLATIONS.en_US;

    modalStateService = jasmine.createSpyObj('ModalStateService', ['setCheckoutFormState', 'setModalState']);

    TestBed.configureTestingModule({
      providers: [
        PaymentResultService,
        { provide: ModalStateService, useValue: modalStateService },
        { provide: NavigationService, useValue: navigationService },
        { provide: SetupConfigProvider, useValue: setupConfigProvider },
      ],
    });

    paymentResultService = TestBed.get(PaymentResultService);
  });

  it('should navigate to PAYMENT_RESULT when there is display error', () => {
    paymentResultService.handleError({
      type: ErrorType.Display,
      message: 'error',
    });

    expect(modalStateService.setCheckoutFormState).toHaveBeenCalledWith(CheckoutFormState.FAILURE_RESULT);
    expect(navigationService.navigate).toHaveBeenCalledWith(Route.PAYMENT_RESULT);
  });

  it('should navigate to PAYMENT_RESULT set staty to FAILURE_RESULT_SESSION_EXPIRED_CLOSE when session has expired', () => {
    paymentResultService.handleError({
      type: ErrorType.Display,
      message: setupConfigProvider.translation.sessionExpiredError,
    });

    expect(modalStateService.setCheckoutFormState).toHaveBeenCalledWith(
      CheckoutFormState.FAILURE_RESULT_SESSION_EXPIRED_CLOSE,
    );
    expect(navigationService.navigate).toHaveBeenCalledWith(Route.PAYMENT_RESULT);
  });

  it('should shake screen on fields errors', () => {
    const dummyInput: HTMLElement = document.createElement('input');
    const dummyElement: HTMLElement = document.createElement('div');
    dummyElement.appendChild(dummyInput);
    dummyElement.setAttribute('id', 'cards-form-cvv-container');
    document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(dummyElement);

    const formGroup: FormGroup = new FormGroup({
      cvv: new FormControl(''),
      else: new FormControl(''),
    });
    paymentResultService.handleError(
      {
        type: ErrorType.Fields,
        message: 'error',
        invalidFields: ['cvv'],
      },
      formGroup,
    );
    expect(modalStateService.setModalState).toHaveBeenCalledWith(ModalState.SHAKE);
    expect(formGroup.controls.cvv.errors).toEqual({ error: 'invalid' });
    expect(formGroup.controls.else.errors).toBeNull();
    expect(dummyElement.classList.contains('cards-form-invalid')).toBeTruthy();
    expect(dummyInput.getAttribute('aria-describedby')).toBe('form-input-error');
  });

  it('should set class valid and remove invalid class', () => {
    const dummyInput: HTMLElement = document.createElement('input');
    dummyInput.setAttribute('aria-describedby', 'form-input-error');
    const dummyElement: HTMLElement = document.createElement('div');
    dummyElement.appendChild(dummyInput);
    dummyElement.setAttribute('id', 'cards-form-cvv-container');
    dummyElement.classList.add('cards-form-invalid');
    document.getElementById = jasmine.createSpy('HTML Element').and.returnValue(dummyElement);

    paymentResultService.setFieldValidationClass('cvv', true);
    expect(dummyElement.classList.contains('cards-form-valid')).toBeTruthy();
    expect(dummyElement.classList.contains('cards-form-invalid')).toBeFalsy();
    expect(dummyInput.getAttribute('aria-describedby')).toBeNull();
  });
});

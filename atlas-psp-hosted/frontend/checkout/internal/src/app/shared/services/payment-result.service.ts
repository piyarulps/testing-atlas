import { Injectable } from '@angular/core';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { Route } from 'internal/src/app/routing/routing';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { AbstractControl, FormGroup } from '@angular/forms';
import { CheckoutFormState, ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { CommunicationError, ErrorType } from 'internal/src/app/shared/helpers/error-mapping.helper';

const VALID_CLASS = 'cards-form-valid';
const INVALID_CLASS = 'cards-form-invalid';
const ARIA_DESCRIBEDBY = 'aria-describedby';

@Injectable()
export class PaymentResultService {
  constructor(
    private navigationService: NavigationService,
    private modalStateService: ModalStateService,
    private setupConfigProvider: SetupConfigProvider,
  ) {}

  handleError(communicationError: CommunicationError, form?: FormGroup, failureResult?: string): void {
    if (communicationError.type === ErrorType.Display) {
      this.modalStateService.paymentNote = communicationError.message;
      if (communicationError.title) {
        this.modalStateService.paymentNoteTitle = communicationError.title;
      }
      const checkoutFormState: string = this.isSessionExpiredError(communicationError)
        ? CheckoutFormState.FAILURE_RESULT_SESSION_EXPIRED_CLOSE
        : failureResult || CheckoutFormState.FAILURE_RESULT;
      this.modalStateService.setCheckoutFormState(checkoutFormState);

      this.navigationService.navigate(Route.PAYMENT_RESULT);
    } else if (communicationError.type === ErrorType.Fields && form) {
      this.handleInvalidFieldsStateChange(communicationError.invalidFields, form);
    }
  }

  isSessionExpiredError(communicationError: CommunicationError): boolean {
    return (
      communicationError.type === ErrorType.Display
      && communicationError.message === this.setupConfigProvider.translation.sessionExpiredError
    );
  }

  setFieldValidationClass = (field: string, isValid: boolean): void => {
    const container: HTMLElement = document.getElementById(`cards-form-${field}-container`);
    if (container) {
      container.classList.remove(isValid ? INVALID_CLASS : VALID_CLASS);
      container.classList.add(isValid ? VALID_CLASS : INVALID_CLASS);
      const input = container.querySelector('input');
      if (isValid) {
        input.removeAttribute(ARIA_DESCRIBEDBY);
      } else {
        input.setAttribute(ARIA_DESCRIBEDBY, 'form-input-error');
      }
    }
  };

  private handleInvalidFieldsStateChange(invalidFields: string[], form: FormGroup): void {
    for (const field of invalidFields) {
      this.setInvalidFieldError(field, form);
      this.setFieldValidationClass(field, false);
    }
    this.modalStateService.setModalState(ModalState.SHAKE);
    this.modalStateService.isFormValid = false;
  }

  private setInvalidFieldError(field: string, form: FormGroup): void {
    const control: AbstractControl = form.controls[field];
    if (!control) {
      this.modalStateService.paymentNote = this.setupConfigProvider.translation.connectionError;
      this.modalStateService.setCheckoutFormState(CheckoutFormState.FAILURE_RESULT);
      this.navigationService.navigate(Route.PAYMENT_RESULT);
    } else {
      control.setErrors({ error: 'invalid' });
    }
  }
}

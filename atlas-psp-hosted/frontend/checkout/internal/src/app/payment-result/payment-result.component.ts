import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { Route } from 'internal/src/app/routing/routing';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { CheckoutFormState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { Component, ElementRef } from '@angular/core';

const SUCCESS_TITLE_CLASS = 'payment-result-success';
const FAILURE_TITLE_CLASS = 'payment-result-failure';

@Component({
  selector: 'payment-result',
  templateUrl: './payment-result.component.html',
  styleUrls: ['./payment-result.component.scss'],
})
export class PaymentResultComponent {
  paymentTitle: string;

  paymentStatusClass: string;

  paymentButtonLabel = '';

  ariaLabel: string;

  constructor(
    public setupConfigProvider: SetupConfigProvider,
    public modalStateService: ModalStateService,
    public navigationService: NavigationService,
    private clickProcessingService: ClickProcessingService,
    private elementRef: ElementRef,
  ) {
    this.listenForPayButtonClick();
    this.listenForRouteNavigation();
    this.listenForRouteNavigationEnd();
  }

  private listenForPayButtonClick(): void {
    this.clickProcessingService.onPayButtonClick(() => {
      if (
        this.modalStateService.checkoutFormState === CheckoutFormState.SUCCESS_RESULT
        || this.modalStateService.checkoutFormState === CheckoutFormState.FAILURE_RESULT_SESSION_EXPIRED_CLOSE
      ) {
        this.modalStateService.closeModal();
      } else if (this.modalStateService.checkoutFormState === CheckoutFormState.FAILURE_RESULT) {
        this.modalStateService.setCheckoutFormState(CheckoutFormState.ACTIVE);
        if (
          this.navigationService.currentPaymentMethodComponent === 'cards'
          && this.navigationService.paymentMethodComponentStates.get('cards')
        ) {
          this.navigationService.navigate(this.navigationService.paymentMethodComponentStates.get('cards'));
        } else {
          this.navigationService.navigate(this.navigationService.currentPaymentMethodComponent);
        }
      } else if (this.modalStateService.checkoutFormState === CheckoutFormState.FAILURE_RESULT_SAVED_CARDS_TRY_AGAIN) {
        this.modalStateService.setCheckoutFormState(CheckoutFormState.ACTIVE);
        this.navigationService.navigate(this.navigationService.paymentMethodComponentStates.get('cards'));
      }
      const paymentTab = this.elementRef.nativeElement.ownerDocument.querySelector('.payment-tab.'
        + `${this.navigationService.currentPaymentMethodComponent}`);
      if (paymentTab) {
        paymentTab.removeAttribute('disabled');
      }
    });
  }

  private listenForRouteNavigation(): void {
    this.navigationService.subscribeForCurrentRouteNavigation(() => {
      if (this.modalStateService.checkoutFormState === CheckoutFormState.SUCCESS_RESULT) {
        this.paymentButtonLabel = this.setupConfigProvider.translation.buttonClose;
        this.paymentTitle = this.setupConfigProvider.translation.successTitle;
        this.paymentStatusClass = SUCCESS_TITLE_CLASS;
      } else if (
        this.modalStateService.checkoutFormState === CheckoutFormState.FAILURE_RESULT
        || this.modalStateService.checkoutFormState === CheckoutFormState.FAILURE_RESULT_SAVED_CARDS_TRY_AGAIN
      ) {
        this.paymentButtonLabel = this.setupConfigProvider.translation.buttonTryAgain;
        this.paymentTitle = this.setupConfigProvider.translation.failureTitle;
        this.paymentStatusClass = FAILURE_TITLE_CLASS;
      } else if (this.modalStateService.checkoutFormState === CheckoutFormState.FAILURE_RESULT_SESSION_EXPIRED_CLOSE) {
        this.paymentButtonLabel = this.setupConfigProvider.translation.buttonClose;
        this.paymentTitle = this.setupConfigProvider.translation.failureTitle;
        this.paymentStatusClass = FAILURE_TITLE_CLASS;
      }
      this.setAriaLabel();
      this.elementRef.nativeElement.querySelector('.payment-result-container').focus();
      const paymentTab = this.elementRef.nativeElement.ownerDocument.querySelector('.payment-tab.'
        + `${this.navigationService.currentPaymentMethodComponent}`);
      if (paymentTab) {
        paymentTab.setAttribute('disabled', 'true');
      }
    });
  }

  private listenForRouteNavigationEnd(): void {
    this.navigationService.subscribeForNavigationEnd((path: string) => {
      if (path !== Route.PAYMENT_RESULT) {
        this.modalStateService.paymentNoteTitle = undefined;
      }
    });
  }

  private setAriaLabel(): void {
    this.ariaLabel = this.modalStateService.paymentNoteTitle !== undefined
      ? this.modalStateService.paymentNoteTitle : this.paymentTitle;
    if (this.modalStateService.checkoutFormState === 'success_result'
      && this.modalStateService.paymentResultSuccessDetails) {
      const details = this.modalStateService.paymentResultSuccessDetails.replace(/<.*?>/g, '');
      this.ariaLabel = `${this.ariaLabel} ${details}`;
    }
    if (this.modalStateService.paymentNote) {
      this.ariaLabel = `${this.ariaLabel} ${this.modalStateService.paymentNote}`;
    }
  }
}

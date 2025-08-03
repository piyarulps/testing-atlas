import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { PaymentMethodNavigationService } from 'internal/src/app/routing/services/payment-method-navigation.service';
import { Route } from 'internal/src/app/routing/routing';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { CardValidation, LogMessage } from 'hosted-utils';
import { CheckoutFormState, ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { CommunicationProvider, DetailsMessage } from 'internal/src/app/shared/providers/communication.provider';
import { Component, HostListener } from '@angular/core';
import {
  MODAL_ANIMATION,
  PAYMENT_SELECTION_ANIMATION,
  ROUTE_CHANGE_ANIMATIONS,
} from 'internal/src/app/animations/animations';

declare let paysafe: any;

@Component({
  selector: 'app-modal',
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.scss'],
  animations: [MODAL_ANIMATION, ROUTE_CHANGE_ANIMATIONS, PAYMENT_SELECTION_ANIMATION],
})
export class ModalComponent {
  isSlideBackActive = false;

  ceil: (x: number) => number = Math.ceil;

  constructor(
    private communication: CommunicationProvider,
    private navigationService: NavigationService,
    private logger: InternalLoggerService,
    public modalStateService: ModalStateService,
    public paymentMethodNavigationService: PaymentMethodNavigationService,
    public setupConfigProvider: SetupConfigProvider,
  ) {
    this.subscribeForClose();
    this.subscribeForSuccess();
    this.subscribeForFailure();
    this.subscribeForCheckoutFormStateChanges();
    this.subscribeForNavigationEnd();
    this.triggerFocus();
    this.setCardPatterns();
  }

  @HostListener('document:keydown.escape', ['$event'])
  onKeydownHandler(event: KeyboardEvent): void {
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLButtonElement) {
      event.target.blur();
    } else {
      this.modalStateService.closeModal();
    }
  }

  triggerHandler = (e: any): void => {
    if (e.toState === ModalState.SHAKE) {
      this.modalStateService.setModalState(ModalState.DEFAULT);
    }
  };

  slideBack = (): void => {
    this.paymentMethodNavigationService.slideBack();
  };

  private subscribeForCheckoutFormStateChanges = (): void => {
    this.modalStateService.subscribeForCheckoutFormStateChanges(() => {
      this.modalStateService.setModalState(ModalState.DEFAULT);
    });
  };

  private subscribeForNavigationEnd = (): void => {
    this.navigationService.subscribeForNavigationEnd((path: string) => {
      this.isSlideBackActive
        = (path === Route.SAVED_CARD_NEW_CARD && this.savedCardsPresent())
        || this.navigationService.canNavigateBack(path);
    });
  };

  private triggerFocus = (): void => {
    window.focus();
  };

  private subscribeForClose = (): void => {
    this.communication.onFlowControlClose(() => {
      this.modalStateService.closeModal();
    });
  };

  private subscribeForSuccess = (): void => {
    this.communication.subscribeFlowControlSuccess((details: DetailsMessage) => {
      this.modalStateService.paymentNote = details ? details.additionalDetails : undefined;
      this.modalStateService.paymentNoteTitle = details ? details.title : undefined;
      this.setPaymentDetails(details);
      this.modalStateService.setCheckoutFormState(CheckoutFormState.SUCCESS_RESULT);
      this.navigationService.navigate(Route.PAYMENT_RESULT);
    });
  };

  private subscribeForFailure = (): void => {
    this.communication.subscribeFlowControlFailure((details: DetailsMessage) => {
      this.modalStateService.paymentNote = details ? details.additionalDetails : undefined;
      this.modalStateService.paymentNoteTitle = details ? details.title : undefined;
      this.modalStateService.setCheckoutFormState(CheckoutFormState.FAILURE_RESULT);
      this.navigationService.navigate(Route.PAYMENT_RESULT);
    });
  };

  private setCardPatterns = (): void => {
    if (typeof paysafe !== 'undefined' && paysafe.cardValidationPatterns) {
      CardValidation.setPatterns(paysafe.cardValidationPatterns);
    } else {
      this.logger.log(LogMessage.createCardValidationPatternsNotFoundMessage());
    }
  };

  private savedCardsPresent = (): boolean =>
    this.setupConfigProvider.savedCards && this.setupConfigProvider.savedCards.length > 0;

  private setPaymentDetails(details: DetailsMessage): void {
    const paymentDetails = details ? details.paymentDetails : undefined;
    if (paymentDetails !== undefined) {
      this.modalStateService.paymentResultSuccessDetails = paymentDetails;
      this.modalStateService.hasCustomDetails = true;
    }
  }
}

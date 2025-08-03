import { CommunicationError } from 'internal/src/app/shared/helpers/error-mapping.helper';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { LogMessage } from 'hosted-utils';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { PaymentResultService } from 'internal/src/app/shared/services/payment-result.service';
import { Route } from 'internal/src/app/routing/routing';
import { SavedCard } from 'internal/src/app/shared/models/saved-card';
import { SavedCardDeleteService } from 'internal/src/app/cards/saved-card-delete/saved-card-delete.service';
import { SavedCardsService } from 'internal/src/app/cards/saved-cards.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { Translation } from 'internal/src/app/shared/translations';
import { CheckoutFormState, ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'saved-card-delete',
  templateUrl: './saved-card-delete.component.html',
  styleUrls: ['../cards.component.scss'],
})
export class SavedCardDeleteComponent implements OnInit {
  card: SavedCard;

  translation: Translation;

  constructor(
    private savedCardsService: SavedCardsService,
    private navigationService: NavigationService,
    private modalStateService: ModalStateService,
    private setupConfig: SetupConfigProvider,
    private savedCardDeleteService: SavedCardDeleteService,
    private paymentResultService: PaymentResultService,
    private logger: InternalLoggerService,
  ) {}

  ngOnInit(): void {
    this.translation = this.setupConfig.translation;
    this.savedCardsService.selectedCard.subscribe((card: SavedCard) => {
      this.card = card;
      return this.card;
    });
  }

  cancelDelete(): void {
    this.navigationService.navigateBack();
  }

  confirmDelete(): void {
    this.modalStateService.setModalState(ModalState.PENDING);
    this.savedCardDeleteService.deleteCard().subscribe(
      () => {
        this.logger.log(LogMessage.createSuccessfulDeleteSavedCardMessage());
        if (this.savedCardsService.savedCardsEmpty()) {
          this.navigationService.navigate(Route.CARDS);
        } else {
          this.navigationService.navigateBack();
        }
      },
      (error: CommunicationError) => {
        this.logger.log(LogMessage.createFailedToDeleteSavedCardMessage());
        this.moveToFailureScreen(error);
      },
    );
  }

  private moveToFailureScreen(communicationError: CommunicationError): void {
    if (!this.paymentResultService.isSessionExpiredError(communicationError)) {
      this.modalStateService.paymentNote = this.translation.connectionError;
      this.modalStateService.setCheckoutFormState(CheckoutFormState.FAILURE_RESULT_SAVED_CARDS_TRY_AGAIN);
      this.navigationService.navigate(Route.PAYMENT_RESULT);
    } else {
      this.paymentResultService.handleError(communicationError);
    }
  }
}

import { CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';
import { ErrorHandlerService } from 'internal/src/app/cards/error-handler.service';
import { Injectable } from '@angular/core';
import { ModifySavedCardAction } from 'common/communication-contract';
import { SavedCardsService } from 'internal/src/app/cards/saved-cards.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { AjaxRequest, CustomerVaultError, RequestData } from 'hosted-utils';
import { CardExpiry, SavedCard } from 'internal/src/app/shared/models/saved-card';
import { CommunicationError, CommunicationErrorCallback } from 'internal/src/app/shared/helpers/error-mapping.helper';

const CARD_UPDATE_URI = 'checkout/api/v1/card/update';

type CardUpdateRequest = {
  card: Card;
  singleUseProfileToken: string;
};

type Card = {
  cardExpiry: CardExpiry;
  defaultCardIndicator: boolean;
  paymentToken: string;
};

@Injectable()
export class SavedCardEditService {
  constructor(
    private communication: CommunicationProvider,
    private savedCardsService: SavedCardsService,
    private setupConfigProvider: SetupConfigProvider,
    private errorHandlerService: ErrorHandlerService,
  ) {}

  sendUpdateCardRequest = (
    cardExpiry: CardExpiry,
    defaultCardIndicator: boolean,
    errorCallback: CommunicationErrorCallback,
    successCallback: () => void,
  ): void => {
    const request: CardUpdateRequest = this.prepareRequestBody(cardExpiry, defaultCardIndicator);
    const url: string = this.setupConfigProvider.environment + CARD_UPDATE_URI;
    const requestData: RequestData = {
      apiKey: this.setupConfigProvider.apiKey,
      clientInfo: this.setupConfigProvider.getClientInfo(),
      body: request,
    };
    AjaxRequest.send(
      url,
      requestData,
      (errorResponse: CustomerVaultError, data: string, status: number) => {
        const error: CommunicationError = this.errorHandlerService.handleBackendError(errorResponse, data, status);
        errorCallback(error);
      },
      () => {
        cardExpiry.expired = false;
        this.sendModifySavedCardEvent(cardExpiry, defaultCardIndicator);
        this.savedCardsService.updateCard(cardExpiry, defaultCardIndicator);
        successCallback();
      },
      this.isResponseValid,
    );
  };

  private prepareRequestBody = (cardExpiry: CardExpiry, defaultCardIndicator: boolean): CardUpdateRequest =>
    ({
      card: {
        cardExpiry,
        defaultCardIndicator,
        paymentToken: this.savedCardsService.selectedCard.value.paymentToken,
      },
      singleUseProfileToken: this.setupConfigProvider.singleUseProfileToken,
    });

  private isResponseValid = (response: any): boolean =>
    Object.keys(response).length === 0;

  private sendModifySavedCardEvent(cardExpiry: CardExpiry, defaultCardIndicator: boolean): void {
    const selectedCard: SavedCard = this.savedCardsService.selectedCard.value;
    const actions: ModifySavedCardAction[] = [];
    if (selectedCard.cardExpiry.month !== cardExpiry.month || selectedCard.cardExpiry.year !== cardExpiry.year) {
      actions.push(ModifySavedCardAction.expiryDateModified);
    }
    if (!!selectedCard.defaultCardIndicator !== defaultCardIndicator) {
      actions.push(ModifySavedCardAction.setAsDefault);
    }
    if (actions.length > 0) {
      this.communication.sendModifySavedCard(selectedCard.paymentToken, actions);
    }
  }
}

import { CommunicationError } from 'internal/src/app/shared/helpers/error-mapping.helper';
import { CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';
import { ErrorHandlerService } from 'internal/src/app/cards/error-handler.service';
import { Injectable } from '@angular/core';
import { mergeMap } from 'rxjs/operators';
import { ModifySavedCardAction } from 'common/communication-contract';
import { SavedCardsService } from 'internal/src/app/cards/saved-cards.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import {
  AjaxRequest,
  CustomerVaultError,
  ErrorListener,
  IsResponseValidFn,
  RequestData,
  SuccessListener,
} from 'hosted-utils';
import { Observable, from as observableFromPromise } from 'rxjs';

type CardDeleteRequest = {
  card: Card;
  singleUseProfileToken: string;
};

type Card = {
  paymentToken: string;
};

@Injectable()
export class SavedCardDeleteService {
  constructor(
    private communication: CommunicationProvider,
    private savedCardsService: SavedCardsService,
    private setupConfigProvider: SetupConfigProvider,
    private errorHandlerService: ErrorHandlerService,
  ) {}

  deleteCard = (): Observable<boolean> =>
    this.deleteRemoteCard().pipe(mergeMap(() =>
      this.savedCardsService.deleteLocalCard()));

  private deleteRemoteCard = (): Observable<boolean> => {
    const promise: Promise<boolean> = new Promise(
      (resolve: (value?: boolean | PromiseLike<boolean>) => void, reject: (reason?: any) => void): any =>
        AjaxRequest.send(
          this.createDeleteUrl(),
          this.createDeleteRequest(),
          this.rejectError(reject),
          this.resolveSuccess(resolve),
          this.validateResponse(),
        ),
    );

    return observableFromPromise(promise);
  };

  private createDeleteUrl = (): string =>
    `${this.setupConfigProvider.environment}checkout/api/v1/card/delete`;

  private createDeleteRequest = (): RequestData => {
    const requestData: RequestData = {
      apiKey: this.setupConfigProvider.apiKey,
      clientInfo: this.setupConfigProvider.getClientInfo(),
      body: this.prepareRequestBody(),
    };

    return requestData;
  };

  private prepareRequestBody = (): CardDeleteRequest =>
    ({
      card: {
        paymentToken: this.savedCardsService.selectedCard.value.paymentToken,
      },
      singleUseProfileToken: this.setupConfigProvider.singleUseProfileToken,
    });

  private rejectError = (reject: any): ErrorListener =>
    (
      error: CustomerVaultError,
      data: string,
      status: number,
    ): void => {
      const communicationError: CommunicationError = this.errorHandlerService.handleBackendError(error, data, status);
      reject(communicationError);
    };

  private resolveSuccess = (resolve: any): SuccessListener =>
    (): void => {
      const savedCard = this.savedCardsService.selectedCard.value;
      this.communication.sendModifySavedCard(savedCard.paymentToken, [ModifySavedCardAction.deleted]);
      resolve(true);
    };

  private validateResponse = (): IsResponseValidFn =>
    (): boolean =>
      true;
}

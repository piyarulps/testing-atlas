import { Injectable } from '@angular/core';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { BehaviorSubject, Observable, of as observableOf } from 'rxjs';
import { CardExpiry, SavedCard } from 'internal/src/app/shared/models/saved-card';
import { CardValidation, CardValidationPattern } from 'hosted-utils';

@Injectable()
export class SavedCardsService {
  selectedCard: BehaviorSubject<SavedCard> = new BehaviorSubject(null);

  constructor(private setupConfigProvider: SetupConfigProvider) {
    this.orderSavedCards();
    this.prepareSavedCardsData();
  }

  updateCard = (cardExpiry: CardExpiry, defaultCardIndicator: boolean): void => {
    this.selectedCard.value.cardExpiry = cardExpiry;
    if (defaultCardIndicator) {
      this.setupConfigProvider.savedCards.forEach((card: SavedCard) => {
        card.defaultCardIndicator = false;
      });
      this.selectedCard.value.defaultCardIndicator = true;
      this.orderSavedCards();
    }
  };

  selectCard = (index: number): void => {
    this.selectedCard.next(this.setupConfigProvider.savedCards[index]);
  };

  getCardByIndex = (index: number): SavedCard =>
    this.setupConfigProvider.savedCards[index];

  savedCardsEmpty = (): boolean =>
    this.setupConfigProvider.savedCards.length <= 0;

  deleteLocalCard = (): Observable<boolean> => {
    this.setupConfigProvider.savedCards.splice(this.getSelectedCardIndex(), 1);

    return observableOf(true);
  };

  private getSelectedCardIndex = (): number =>
    this.setupConfigProvider.savedCards.findIndex((card: SavedCard) =>
      card === this.selectedCard.value);

  private orderSavedCards = (): void => {
    this.setupConfigProvider.savedCards.sort((a: SavedCard, b: SavedCard) => {
      if (a.defaultCardIndicator) return -1;
      if (b.defaultCardIndicator) return 1;
      return 0;
    });
  };

  private prepareSavedCardsData = (): void => {
    this.setupConfigProvider.savedCards.forEach((card: SavedCard) => {
      this.brandCard(card);
      this.normalizeExpiryDate(card);
    });
  };

  private brandCard = (card: SavedCard): void => {
    const pattern: CardValidationPattern = CardValidation.getCardBrandValidationPatternByCardValue(card.cardBin);
    let name: string = pattern && pattern.name;
    name = name || '';
    card.cardBrand = name.toLowerCase().replace(' ', '_');
  };

  private normalizeExpiryDate = (card: SavedCard): void => {
    card.cardExpiry.month = `0${card.cardExpiry.month}`.slice(-2);
  };
}

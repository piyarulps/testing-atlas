export interface CardExpiry {
  month: string;
  year: string;
  expired?: boolean;
}

export interface SavedCard {
  cardBin: string;
  lastDigits: string;
  cardExpiry: CardExpiry;
  holderName: string;
  defaultCardIndicator?: boolean;
  paymentToken: string;
  cardBrand?: string;
}

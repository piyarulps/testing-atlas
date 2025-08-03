import { CardNumberFormatter } from './card-number-formatter';
import { ExpiryDateFormatter } from './expiry-date-formatter';
import { ExpiryMonthFormatter } from './expiry-month-formatter';
import { GeneralFormatter } from './general-formatter';

export type Result = {
  value: string;
  offset: number;
};

export interface FieldFormatter {
  add(value: string, addition: string, begin: number, end: number, maxLength: number): Result;
  del(value: string, begin: number, end: number): Result;
  backspace(value: string, begin: number, end: number): Result;
  format(value: string, maxLength: number): Result;
}

export class FormatterFactory {
  public static newCardNumber(separator: string): FieldFormatter {
    return new CardNumberFormatter(separator);
  }

  public static newExpiryDate(): FieldFormatter {
    return new ExpiryDateFormatter();
  }

  public static newExpiryMonth(): FieldFormatter {
    return new ExpiryMonthFormatter();
  }

  public static newGeneral(): FieldFormatter {
    return new GeneralFormatter();
  }
}

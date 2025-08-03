import { BasicValidation } from './basic-validation';
import { CardValidation } from './card-validation-patterns';

export class PaymentInstrumentValidation {
  public static validateCardHolderName(value: string): boolean {
    return BasicValidation.isProvided(value) && value.length > 1;
  }

  public static validateCardNumber(cardNumber: string): boolean {
    return (
      PaymentInstrumentValidation.hasValidCardPattern(cardNumber)
      && PaymentInstrumentValidation.performLuhnCheck(cardNumber)
    );
  }

  public static validateCvv(cvv: string, cardBrandName: string): boolean {
    const cardBrandValidationPattern = CardValidation.getCardBrandValidationPatternByName(cardBrandName);
    if (cardBrandValidationPattern) {
      return cardBrandValidationPattern.codeLength === cvv.length;
    }
    return /^\d{3,4}$/.test(cvv);
  }

  public static validateExpiryDate(expiryDate: string): boolean {
    if (!/^\d{2}\s\/\s\d{2}$/.test(expiryDate)) {
      return false;
    }

    const dateParts = expiryDate.split(' / ');

    return (
      PaymentInstrumentValidation.validateExpiryYear(dateParts[1])
      && PaymentInstrumentValidation.validateExpiryMonth(dateParts[0], dateParts[1])
    );
  }

  public static validateExpiryMonth(expiryMonth: string, expiryYear?: string): boolean {
    if (!/^(0[1-9]|1[0-2])$/.test(expiryMonth)) {
      return false;
    }

    if (expiryYear) {
      const currentDate = new Date();
      const currentYear = currentDate.getFullYear() % 1000;
      const currentMonth = currentDate.getMonth() + 1;
      return parseInt(expiryYear, 10) === currentYear ? parseInt(expiryMonth, 10) >= currentMonth : true;
    }
    return true;
  }

  public static validateExpiryYear(expiryYear: string): boolean {
    if (!/^\d{2}$/.test(expiryYear)) {
      return false;
    }
    const currentYear = new Date().getFullYear() % 1000;
    return parseInt(expiryYear, 10) >= currentYear;
  }

  private static contains(searchArray: Array<number>, targetValue: number): boolean {
    for (const value of searchArray) {
      if (value === targetValue) {
        return true;
      }
    }
    return false;
  }

  private static performLuhnCheck(cardNumber: string): boolean {
    let sum = 0;
    let alternate = false;

    for (let i = cardNumber.length - 1; i >= 0; i--) {
      let currentDigit = Number(cardNumber[i]);

      if (alternate) {
        currentDigit *= 2;
        if (currentDigit > 9) {
          currentDigit = (currentDigit % 10) + 1;
        }
      }

      sum += currentDigit;
      alternate = !alternate;
    }

    return sum % 10 === 0;
  }

  private static hasValidCardPattern(cardNumber: string): boolean {
    const cardBrandValidationPattern = CardValidation.getCardBrandValidationPatternByCardValue(cardNumber);
    if (cardBrandValidationPattern) {
      const pattern = new RegExp(cardBrandValidationPattern.pattern);
      const { lengths } = cardBrandValidationPattern;
      return pattern.test(cardNumber) && PaymentInstrumentValidation.contains(lengths, cardNumber.length);
    }

    return /^\d{10,20}$/.test(cardNumber);
  }
}

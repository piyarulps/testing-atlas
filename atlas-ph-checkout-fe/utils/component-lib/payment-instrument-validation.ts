import { CardValidation } from "./card-validation-patterns";

export namespace PaymentInstrumentValidation {

  export function validateCardNumber(cardNumber: string): boolean {
    let cardBrandValidationPattern = CardValidation.getCardBrandValidationPatternByCardValue(cardNumber);
    if (cardBrandValidationPattern) {
      let pattern = new RegExp(cardBrandValidationPattern.pattern);
      let lengths = cardBrandValidationPattern.lengths;
      return pattern.test(cardNumber) && contains(lengths, cardNumber.length);
    }
    return /^\d{10,20}$/.test(cardNumber);
  }

  export function validateCvv(cvv: string, cardBrandName: string): boolean {
    let cardBrandValidationPattern = CardValidation.getCardBrandValidationPatternByName(cardBrandName);
    if (cardBrandValidationPattern) {
      return cardBrandValidationPattern.codeLength === cvv.length;
    }
    return /^\d{3,4}$/.test(cvv);
  }

  export function validateExpiryDate(expiryDate: string): boolean {
    if (!/^\d{2}\s\/\s\d{2}$/.test(expiryDate)) {
      return false;
    }

    let dateParts = expiryDate.split(" / ");

    return validateExpiryMonth(dateParts[0]) && validateExpiryYear(dateParts[1]);
  }

  export function validateExpiryMonth(expiryMonth: string): boolean {
    return /^(0[1-9]|1[0-2])$/.test(expiryMonth);
  }

  export function validateExpiryYear(expiryYear: string): boolean {
    return /^\d{2}$/.test(expiryYear);
  }

  function contains(searchArray: Array<number>, targetValue: number): boolean {
    for (let value of searchArray) {
      if (value === targetValue) {
        return true;
      }
    }
    return false;
  }
}

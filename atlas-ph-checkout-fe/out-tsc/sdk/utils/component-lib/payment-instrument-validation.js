import { CardValidation } from "./card-validation-patterns";
export var PaymentInstrumentValidation;
(function (PaymentInstrumentValidation) {
    function validateCardNumber(cardNumber) {
        let cardBrandValidationPattern = CardValidation.getCardBrandValidationPatternByCardValue(cardNumber);
        if (cardBrandValidationPattern) {
            let pattern = new RegExp(cardBrandValidationPattern.pattern);
            let lengths = cardBrandValidationPattern.lengths;
            return pattern.test(cardNumber) && contains(lengths, cardNumber.length);
        }
        return /^\d{10,20}$/.test(cardNumber);
    }
    PaymentInstrumentValidation.validateCardNumber = validateCardNumber;
    function validateCvv(cvv, cardBrandName) {
        let cardBrandValidationPattern = CardValidation.getCardBrandValidationPatternByName(cardBrandName);
        if (cardBrandValidationPattern) {
            return cardBrandValidationPattern.codeLength === cvv.length;
        }
        return /^\d{3,4}$/.test(cvv);
    }
    PaymentInstrumentValidation.validateCvv = validateCvv;
    function validateExpiryDate(expiryDate) {
        if (!/^\d{2}\s\/\s\d{2}$/.test(expiryDate)) {
            return false;
        }
        let dateParts = expiryDate.split(" / ");
        return validateExpiryMonth(dateParts[0]) && validateExpiryYear(dateParts[1]);
    }
    PaymentInstrumentValidation.validateExpiryDate = validateExpiryDate;
    function validateExpiryMonth(expiryMonth) {
        return /^(0[1-9]|1[0-2])$/.test(expiryMonth);
    }
    PaymentInstrumentValidation.validateExpiryMonth = validateExpiryMonth;
    function validateExpiryYear(expiryYear) {
        return /^\d{2}$/.test(expiryYear);
    }
    PaymentInstrumentValidation.validateExpiryYear = validateExpiryYear;
    function contains(searchArray, targetValue) {
        for (let value of searchArray) {
            if (value === targetValue) {
                return true;
            }
        }
        return false;
    }
})(PaymentInstrumentValidation || (PaymentInstrumentValidation = {}));
//# sourceMappingURL=payment-instrument-validation.js.map
import { CardValidation, CardValidationPatterns } from "../component-lib/card-validation-patterns";
import { PaymentInstrumentValidation } from "../component-lib/payment-instrument-validation";

describe("Payment instrument validation", () => {

  describe("validate card number", () => {

    let cardValidationPatternsMock: CardValidationPatterns = {
      "VISA": {
        name: "Visa",
        pattern: "^4\\d*$",
        lengths: [16],
        codeLength: 3
      },
      "MASTERCARD": {
        name: "MasterCard",
        pattern: "^(5[1-5]\\d*|22|222|222[1-9]\\d*|2[3-6]\\d*|27[0-1]\\d*|2720\\d*)$",
        lengths: [16],
        codeLength: 3
      },
      "AMERICAN_EXPRESS": {
        name: "American Express",
        pattern: "^3[47]\\d*$",
        lengths: [15],
        codeLength: 4
      },
      "DINERS_CLUB": {
        name: "Diners Club",
        pattern: "^3((0([0-5]\\d*)?)|[689]\\d*)$",
        lengths: [14],
        codeLength: 3
      },
      "DISCOVER": {
        name: "Discover",
        pattern: "^6(0|01|011\\d*|5\\d*|4|4[4-9]\\d*)$",
        lengths: [16, 19],
        codeLength: 3
      },
      "JCB": {
        name: "JCB",
        pattern: "^((21|213|2131\\d*)|(1|18|180|1800\\d*)|35\\d*)$",
        lengths: [16],
        codeLength: 3
      },
      "UNIONPAY": {
        name: "UnionPay",
        pattern: "^62\\d*$",
        lengths: [16, 17, 18, 19],
        codeLength: 3
      },
      "MAESTRO": {
        name: "Maestro",
        pattern: "^(5(0|[6-9])\\d*|6[37]\\d*)$",
        lengths: [12, 13, 14, 15, 16, 17, 18, 19],
        codeLength: 3
      }
    };

    let validCardNumberInput: { [cardBrand: string]: string } = {
      "VISA": "4255268080808089",
      "MASTERCARD": "5450426856858585",
      "AMERICAN_EXPRESS": "371217987987972",
      "DINERS_CLUB": "36148278787879",
      "DISCOVER": "6011123412341234",
      "JCB": "3589659725650903",
      "UNIONPAY": "6212123412341234",
      "MAESTRO": "5012123412341234"
    };

    let invalidCardNumberInputs = [null, undefined, "", "AAA", "3712179879879722222222"];

    for (let cardNumber of invalidCardNumberInputs) {
      it("should return invalid result for invalid input and not loaded credit-cards.json", () => {
        let isValid = PaymentInstrumentValidation.validateCardNumber(cardNumber);
        expect(isValid).toBeFalsy();
      });
    }

    for (let cardNumber of invalidCardNumberInputs) {
      it("should return invalid result for invalid input and loaded credit-cards.json", () => {
        CardValidation.setPatterns(cardValidationPatternsMock);

        let isValid = PaymentInstrumentValidation.validateCardNumber(cardNumber);
        expect(isValid).toBeFalsy();

        CardValidation.setPatterns(undefined);
      });
    }

    it("should return valid result for matching card brand", () => {
      for (let cardBrand in validCardNumberInput) {
        let cardNumber = validCardNumberInput[cardBrand];
        let isValid = PaymentInstrumentValidation.validateCardNumber(cardNumber);
        expect(isValid).toBeTruthy();
      }
    });
  });

  describe("validate cvv", () => {

    let invalidCvvInputs = [null, undefined, "", "a123", "12", "12345"];
    let validCvvInputs = ["123", "1234"];

    for (let invalidCvvInput of invalidCvvInputs) {
      it("should return invalid result for invalid input", () => {
        let isValid = PaymentInstrumentValidation.validateCvv(invalidCvvInput, null);
        expect(isValid).toBeFalsy();
      });
    }

    for (let validCvvInput of validCvvInputs) {
      it("should return valid result for digit input symbols and matching input length", () => {
        let isValid = PaymentInstrumentValidation.validateCvv(validCvvInput, null);
        expect(isValid).toBeTruthy();
      });
    }
  });

  describe("validate expiry date", () => {

    let invalidExpiryDateInputs = [null, undefined, "", "asd", "123//22", "13/00"];

    for (let expiryDate of invalidExpiryDateInputs) {
      it("should return invalid result for invalid input", () => {
        let isValid = PaymentInstrumentValidation.validateExpiryDate(expiryDate);
        expect(isValid).toBeFalsy();
      });
    }

    it("should return valid result for valid expiry date input", () => {
      let isValid = PaymentInstrumentValidation.validateExpiryDate("01 / 17");
      expect(isValid).toBeTruthy();
    });
  });

  describe("validate expiry month", () => {

    let invalidExpiryMonthInputs = [null, undefined, "", "asd", "133", "00", "7", "13"];
    let validExpiryMonthInputs = ["12", "07"];

    for (let expiryMonth of invalidExpiryMonthInputs) {
      it("should return invalid result for invalid input", () => {
        let isValid = PaymentInstrumentValidation.validateExpiryMonth(expiryMonth);
        expect(isValid).toBeFalsy();
      });
    }

    for (let expiryMonth of validExpiryMonthInputs) {
      it("should return valid result for input number between 1 and 12", () => {
        let isValid = PaymentInstrumentValidation.validateExpiryMonth(expiryMonth);
        expect(isValid).toBeTruthy();
      });
    }
  });

  describe("validate expiry year", () => {

    let invalidExpiryYearInputs = [null, undefined, "", "asd", "133"];

    for (let expiryYear of invalidExpiryYearInputs) {
      it("should return invalid result for invalid input", () => {
        let isValid = PaymentInstrumentValidation.validateExpiryYear(expiryYear);
        expect(isValid).toBeFalsy();
      });
    }

    it("should return valid result for input number in the range of [00-99]", () => {
      let isValid = PaymentInstrumentValidation.validateExpiryYear("18");
      expect(isValid).toBeTruthy();
    });
  });
});

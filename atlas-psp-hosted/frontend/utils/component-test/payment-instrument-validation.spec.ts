import { PaymentInstrumentValidation } from 'component-lib/payment-instrument-validation';
import { CardValidation, CardValidationPatterns } from 'component-lib/card-validation-patterns';

describe('Payment instrument validation.', () => {
  describe('validate card number', () => {
    const cardValidationPatternsMock: CardValidationPatterns = {
      VISA: {
        name: 'Visa',
        pattern: '^4\\d*$',
        lengths: [16],
        codeLength: 3,
      },
      MASTERCARD: {
        name: 'MasterCard',
        pattern: '^(5[1-5]\\d*|22|222|222[1-9]\\d*|2[3-6]\\d*|27[0-1]\\d*|2720\\d*)$',
        lengths: [16],
        codeLength: 3,
      },
      AMERICAN_EXPRESS: {
        name: 'American Express',
        pattern: '^3[47]\\d*$',
        lengths: [15],
        codeLength: 4,
      },
      DINERS_CLUB: {
        name: 'Diners Club',
        pattern: '^3((0([0-5]\\d*)?)|[689]\\d*)$',
        lengths: [14],
        codeLength: 3,
      },
      DISCOVER: {
        name: 'Discover',
        pattern: '^6(0|01|011\\d*|5\\d*|4|4[4-9]\\d*)$',
        lengths: [16, 19],
        codeLength: 3,
      },
      JCB: {
        name: 'JCB',
        pattern: '^((21|213|2131\\d*)|(1|18|180|1800\\d*)|35\\d*)$',
        lengths: [16],
        codeLength: 3,
      },
      UNIONPAY: {
        name: 'UnionPay',
        pattern: '^62\\d*$',
        lengths: [16, 17, 18, 19],
        codeLength: 3,
      },
      MAESTRO: {
        name: 'Maestro',
        pattern: '^(5(0|[6-9])\\d*|6[37]\\d*)$',
        lengths: [12, 13, 14, 15, 16, 17, 18, 19],
        codeLength: 3,
      },
    };

    const validCardNumberInput: { [cardBrand: string]: string } = {
      VISA: '4255268080808089',
      MASTERCARD: '5450426856858585',
      AMERICAN_EXPRESS: '371217987987972',
      DINERS_CLUB: '36148278787879',
      DISCOVER: '6011000000000004',
      JCB: '3589659725650903',
      UNIONPAY: '6250947000000014',
      MAESTRO: '6759649826438453',
    };

    const invalidCardNumberInputs = [null, undefined, '', 'AAA', '3712179879879722222222', '3712179879879722222221'];
    const invalidLuhnCheckCardNumberInputs = [
      '6011123412341234',
      '6212123412341234',
      '5012123412341234',
      '12341442244146',
      '1',
    ];

    for (const cardNumber of invalidLuhnCheckCardNumberInputs) {
      it('should return invalid result for card numbers with invalid luhn check', () => {
        const isValid = PaymentInstrumentValidation.validateCardNumber(cardNumber);
        expect(isValid).toBeFalsy();
      });
    }

    for (const cardNumber of invalidCardNumberInputs) {
      it('should return invalid result for invalid input and not loaded credit-cards.json', () => {
        const isValid = PaymentInstrumentValidation.validateCardNumber(cardNumber);
        expect(isValid).toBeFalsy();
      });
    }

    for (const cardNumber of invalidCardNumberInputs) {
      it('should return invalid result for invalid input and loaded credit-cards.json', () => {
        CardValidation.setPatterns(cardValidationPatternsMock);

        const isValid = PaymentInstrumentValidation.validateCardNumber(cardNumber);
        expect(isValid).toBeFalsy();

        CardValidation.setPatterns(undefined);
      });
    }

    it('should return valid result for matching card brand', () => {
      for (const cardBrand in validCardNumberInput) {
        const cardNumber = validCardNumberInput[cardBrand];
        const isValid = PaymentInstrumentValidation.validateCardNumber(cardNumber);
        expect(isValid).toBeTruthy();
      }
    });
  });

  describe('validate cvv', () => {
    const invalidCvvInputs = [null, undefined, '', 'a123', '12', '12345'];
    const validCvvInputs = ['123', '1234'];

    for (const invalidCvvInput of invalidCvvInputs) {
      it('should return invalid result for invalid input', () => {
        const isValid = PaymentInstrumentValidation.validateCvv(invalidCvvInput, null);
        expect(isValid).toBeFalsy();
      });
    }

    for (const validCvvInput of validCvvInputs) {
      it('should return valid result for digit input symbols and matching input length', () => {
        const isValid = PaymentInstrumentValidation.validateCvv(validCvvInput, null);
        expect(isValid).toBeTruthy();
      });
    }
  });

  describe('validate expiry date', () => {
    const invalidExpiryDateInputs = [
      null,
      undefined,
      '',
      'asd',
      '123//22',
      '13/00',
      `${new Date().getMonth() + 1} / ${new Date().getFullYear() % 1000}`,
      `${new Date().getMonth() + 1} / ${(new Date().getFullYear() - 1) % 1000}`,
    ];

    for (const expiryDate of invalidExpiryDateInputs) {
      it(`should return invalid result for invalid input, for expiryDate=${expiryDate}`, () => {
        const isValid = PaymentInstrumentValidation.validateExpiryDate(expiryDate);
        expect(isValid).toBeFalsy();
      });
    }

    it('should return valid result for valid expiry date input', () => {
      const nextMonth = `0${new Date().getMonth() + 1}`;
      const date = `${nextMonth.substr(nextMonth.length - 2)} / ${(new Date().getFullYear() + 1) % 1000}`;
      const isValid = PaymentInstrumentValidation.validateExpiryDate(date);
      expect(isValid).toBeTruthy();
    });

    it('should return valid result for current date', () => {
      const month = `0${new Date().getMonth() + 1}`;
      const currentDate = `${month.substr(month.length - 2)} / ${new Date().getFullYear() % 1000}`;
      const isValid = PaymentInstrumentValidation.validateExpiryDate(currentDate);
      expect(isValid).toBeTruthy();
    });
  });

  describe('validate expiry month', () => {
    const invalidExpiryMonthInputs = [null, undefined, '', 'asd', '133', '00', '7', '13'];
    const validExpiryMonthInputs = ['12', '07'];

    for (const expiryMonth of invalidExpiryMonthInputs) {
      it('should return invalid result for invalid input', () => {
        const isValid = PaymentInstrumentValidation.validateExpiryMonth(expiryMonth);
        expect(isValid).toBeFalsy();
      });
    }

    for (const expiryMonth of validExpiryMonthInputs) {
      it('should return valid result for input number between 1 and 12', () => {
        const isValid = PaymentInstrumentValidation.validateExpiryMonth(expiryMonth);
        expect(isValid).toBeTruthy();
      });
    }

    it('should return valid result for valid month, but year in the past', () => {
      const isValid = PaymentInstrumentValidation.validateExpiryMonth('05', '18');
      expect(isValid).toBeTruthy();
    });

    it('should return valid result for valid month and valid year', () => {
      const isValid = PaymentInstrumentValidation.validateExpiryMonth('01', '70');
      expect(isValid).toBeTruthy();
    });

    it('should return valid result for current month and year', () => {
      const month = `0${new Date().getMonth() + 1}`;
      const year = (new Date().getFullYear() % 1000).toString();
      const isValid = PaymentInstrumentValidation.validateExpiryMonth(month.substr(month.length - 2), year);
      expect(isValid).toBeTruthy();
    });
  });

  describe('validate expiry year', () => {
    const invalidExpiryYearInputs = [null, undefined, '', 'asd', '133'];

    for (const expiryYear of invalidExpiryYearInputs) {
      it('should return invalid result for invalid input', () => {
        const isValid = PaymentInstrumentValidation.validateExpiryYear(expiryYear);
        expect(isValid).toBeFalsy();
      });
    }

    it('should return valid result for input number greater than current year', () => {
      const isValid = PaymentInstrumentValidation.validateExpiryYear('99');
      expect(isValid).toBeTruthy();
    });

    it('should return invalid result for input number lesser than current year', () => {
      const isValid = PaymentInstrumentValidation.validateExpiryYear('11');
      expect(isValid).toBeFalsy();
    });
  });

  describe('validate card holder name', () => {
    const invalidHolderName = [null, undefined, '', 'a'];

    for (const holderName of invalidHolderName) {
      it('should return invalid result for invalid input', () => {
        const isValid = PaymentInstrumentValidation.validateCardHolderName(holderName);
        expect(isValid).toBeFalsy();
      });
    }

    it('should return valid result when card holder name is provided', () => {
      const isValid = PaymentInstrumentValidation.validateCardHolderName('John Doe');
      expect(isValid).toBeTruthy();
    });
  });
});

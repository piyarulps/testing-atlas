import { CardValidation, CardValidationPatterns } from "../component-lib/card-validation-patterns";

const MOCK_PATTERNS: CardValidationPatterns = {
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
};

describe("Card validation patterns", () => {

  beforeEach(() => {
    CardValidation.setPatterns(MOCK_PATTERNS);
  });

  it("should resolve correctly brand name by card number", () => {
    expect(CardValidation.getCardBrandNameByCardNumber("411")).toBe("Visa");
    expect(CardValidation.getCardBrandNameByCardNumber("511")).toBe("MasterCard");
  });

  it("should resolve to undefined brand name by card number when value is unsupported", () => {
    expect(CardValidation.getCardBrandNameByCardNumber("999")).toBeUndefined();
  });

  it("should resolve to undefined brand name by card number when patterns are not loaded", () => {
    CardValidation.setPatterns(undefined);

    expect(CardValidation.getCardBrandNameByCardNumber("411")).toBeUndefined();
  });

  it("should be able to resolve card validation pattern by brand name", () => {
    expect(CardValidation.getCardBrandValidationPatternByName("MasterCard")).toBe(MOCK_PATTERNS["MASTERCARD"]);
    expect(CardValidation.getCardBrandValidationPatternByName("Visa")).toBe(MOCK_PATTERNS["VISA"]);
  });

  it("should resolve to undefined card validation pattern by brand name when patterns are not loaded", () => {
    CardValidation.setPatterns(undefined);

    expect(CardValidation.getCardBrandValidationPatternByName("MasterCard")).toBeUndefined();
  });

  it("should resolve to undefined card validation pattern by brand name when brand is unsupported", () => {
    expect(CardValidation.getCardBrandValidationPatternByName("Amex")).toBeUndefined();
  });
});

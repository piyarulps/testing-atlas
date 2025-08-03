import { CardValidation, CardValidationPatterns } from 'component-lib/card-validation-patterns';

declare let paysafe: any;

const MOCK_PATTERNS: CardValidationPatterns = paysafe.cardValidationPatterns;
const BRANDS_TO_DEVICE_FINGERPRINT = ['VISA', 'AMERICAN_EXPRESS'];

describe('Card validation patterns', () => {
  beforeEach(() => {
    CardValidation.setPatterns(MOCK_PATTERNS);
  });

  it('should resolve brand with precedence when there is a collition in their BIN ranges', () => {
    MOCK_PATTERNS.OVERRIDEN = {
      name: 'Overriden',
      pattern: '^0\\d*$',
      lengths: [16],
      overridenBy: ['OVERRIDING'],
      codeLength: 3,
    };
    MOCK_PATTERNS.OVERRIDING = {
      name: 'Overriding',
      pattern: '^0\\d*$',
      lengths: [16],
      codeLength: 3,
    };
    const bin = '0011000000000000';
    expect(CardValidation.getCardBrandNameByCardNumber(bin)).toBe(MOCK_PATTERNS.OVERRIDING.name);
  });

  it('should resolve to undefined brand name by card number when value is unsupported', () => {
    expect(CardValidation.getCardBrandNameByCardNumber('999')).toBeUndefined();
  });

  it('should resolve to undefined brand name by card number when patterns are not loaded', () => {
    CardValidation.setPatterns(undefined);

    expect(CardValidation.getCardBrandNameByCardNumber('411')).toBeUndefined();
  });

  it('should be able to resolve card validation pattern by brand name', () => {
    expect(CardValidation.getCardBrandValidationPatternByName('MasterCard')).toBe(MOCK_PATTERNS.MASTERCARD);
    expect(CardValidation.getCardBrandValidationPatternByName('Visa')).toBe(MOCK_PATTERNS.VISA);
  });

  it('should resolve to undefined card validation pattern by brand name when patterns are not loaded', () => {
    CardValidation.setPatterns(undefined);

    expect(CardValidation.getCardBrandValidationPatternByName('MasterCard')).toBeUndefined();
  });

  it('should resolve to undefined card validation pattern by brand name when brand is unsupported', () => {
    expect(CardValidation.getCardBrandValidationPatternByName('Amex')).toBeUndefined();
  });

  it('isCardBrandSupportedByMerchant should return true when the card brand is enabled for threeDsV2', () => {
    expect(CardValidation.isCardBrandSupportedByMerchant('411', BRANDS_TO_DEVICE_FINGERPRINT)).toEqual(true);
  });

  it('isCardBrandSupportedByMerchant should return false when the card brand is not enabled for threeDsV2', () => {
    expect(CardValidation.isCardBrandSupportedByMerchant('511', BRANDS_TO_DEVICE_FINGERPRINT)).toEqual(false);
  });

  it('isCardBrandSupportedByMerchant should return false when the card brand is not recognized', () => {
    expect(CardValidation.isCardBrandSupportedByMerchant('999', BRANDS_TO_DEVICE_FINGERPRINT)).toEqual(false);
  });
});

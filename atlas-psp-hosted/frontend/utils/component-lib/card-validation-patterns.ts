type CardValidationPattern = {
  name: string;
  pattern: string;
  lengths: Array<number>;
  overridenBy?: Array<string>;
  codeLength: number;
};

type CardValidationPatterns = {
  [cardBrand: string]: CardValidationPattern;
};

class CardValidation {
  private static patterns: CardValidationPatterns;

  public static setPatterns(value: CardValidationPatterns): void {
    CardValidation.patterns = value;
  }

  public static getCardBrandNameByCardNumber(value: string): string {
    const cardBrandPattern = CardValidation.getCardBrandValidationPatternByCardValue(value);
    return cardBrandPattern ? cardBrandPattern.name : undefined;
  }

  public static getCardBrandValidationPatternByCardValue(value: string): CardValidationPattern {
    const brandName = CardValidation.getCardBrandValidationPatternNameByCardValue(value);
    return brandName ? CardValidation.patterns[brandName] : undefined;
  }

  public static isCardBrandSupportedByMerchant(cardBin: string, brandsToDeviceFingerprint: string[]): boolean {
    const brandName = CardValidation.getCardBrandValidationPatternNameByCardValue(cardBin);
    return brandsToDeviceFingerprint.indexOf(brandName) !== -1;
  }

  public static getCardBrandValidationPatternByName(name: string): CardValidationPattern {
    if (name && CardValidation.patterns) {
      for (const brandName in CardValidation.patterns) {
        if (CardValidation.patterns[brandName].name === name) {
          return CardValidation.patterns[brandName];
        }
      }
    }
  }

  private static getCardBrandValidationPatternNameByCardValue(value: string): string {
    return CardValidation.getCardBrand(value, CardValidation.patterns);
  }

  private static getCardBrand(
    cardBin: string,
    patternsList: CardValidationPatterns | Array<string>,
    fallBackBrand?: string,
  ): string {
    if (!cardBin || !patternsList) {
      return fallBackBrand;
    }

    let overridenByBrand: Array<string>;
    for (const brandName in patternsList) {
      const name = CardValidation.patterns[brandName] ? brandName : (patternsList as string[])[parseInt(brandName, 10)];
      overridenByBrand = CardValidation.patterns[name].overridenBy;
      const patternRegExp = new RegExp(CardValidation.patterns[name].pattern);
      fallBackBrand = patternRegExp.test(cardBin) ? name : fallBackBrand;
      if (fallBackBrand && !overridenByBrand) {
        return fallBackBrand;
      }
    }

    if (!overridenByBrand) {
      return fallBackBrand;
    }

    return CardValidation.getCardBrand(cardBin, overridenByBrand, fallBackBrand);
  }
}

export { CardValidation, CardValidationPattern, CardValidationPatterns };

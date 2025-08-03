type CardValidationPattern = {
  name: string
  pattern: string
  lengths: Array<number>
  codeLength: number
};

type CardValidationPatterns = {
  [cardBrand: string]: CardValidationPattern
};

namespace CardValidation {

  let patterns: CardValidationPatterns;

  export function setPatterns(value: CardValidationPatterns): void {
    patterns = value;
  }

  export function getCardBrandNameByCardNumber(value: string): string {
    let cardBrandPattern = getCardBrandValidationPatternByCardValue(value);
    return cardBrandPattern ? cardBrandPattern.name : undefined;
  }

  export function getCardBrandValidationPatternByCardValue(value: string): CardValidationPattern {
    let pattern;
    if (value && patterns) {
      for (let brandName in patterns) {
        let patternRegExp = new RegExp(patterns[brandName].pattern);
        if (patternRegExp.test(value)) {
          pattern = patterns[brandName];
        }
      }
    }
    return pattern;
  }

  export function getCardBrandValidationPatternByName(name: string): CardValidationPattern {
    let pattern;
    if (name && patterns) {
      for (let brandName in patterns) {
        if (patterns[brandName].name === name) {
          pattern = patterns[brandName];
        }
      }
    }
    return pattern;
  }
}

export { CardValidation, CardValidationPattern, CardValidationPatterns };

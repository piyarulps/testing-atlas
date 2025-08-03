var CardValidation;
(function (CardValidation) {
    let patterns;
    function setPatterns(value) {
        patterns = value;
    }
    CardValidation.setPatterns = setPatterns;
    function getCardBrandNameByCardNumber(value) {
        let cardBrandPattern = getCardBrandValidationPatternByCardValue(value);
        return cardBrandPattern ? cardBrandPattern.name : undefined;
    }
    CardValidation.getCardBrandNameByCardNumber = getCardBrandNameByCardNumber;
    function getCardBrandValidationPatternByCardValue(value) {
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
    CardValidation.getCardBrandValidationPatternByCardValue = getCardBrandValidationPatternByCardValue;
    function getCardBrandValidationPatternByName(name) {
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
    CardValidation.getCardBrandValidationPatternByName = getCardBrandValidationPatternByName;
})(CardValidation || (CardValidation = {}));
export { CardValidation };
//# sourceMappingURL=card-validation-patterns.js.map
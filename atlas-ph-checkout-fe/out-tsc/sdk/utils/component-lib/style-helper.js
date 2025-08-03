export var StyleHelper;
(function (StyleHelper) {
    /**
     * Given a style object with properties - selectors and values - CSS declarations
     * creates a style element in the DOM which applies the given style
     * @param - style - Object
     * @return undefined
     */
    function applyStyle(style) {
        let styleSheet = createStyleSheet();
        styleSheet.disabled = true;
        let ruleIndex = 0;
        for (let selector in style) {
            let cssDeclarations = convertToString(selector, style[selector]);
            if (styleSheet.insertRule) {
                styleSheet.insertRule(`${selector} {${cssDeclarations}}`, ruleIndex);
                ++ruleIndex;
            }
            else if (isSelectorMediaQuery(selector) && styleSheet.addRule) {
                continue;
            }
            else if (styleSheet.addRule) {
                styleSheet.addRule(selector, cssDeclarations, ruleIndex);
                ++ruleIndex;
            }
        }
        styleSheet.disabled = false;
        return styleSheet;
    }
    StyleHelper.applyStyle = applyStyle;
    function createStyleSheet() {
        let styleSheet;
        if (document.createStyleSheet) {
            styleSheet = document.createStyleSheet();
        }
        else {
            let styleElement = document.createElement("style");
            let headElement = document.getElementsByTagName("head")[0];
            headElement.appendChild(styleElement);
            styleSheet = styleElement.sheet;
        }
        return styleSheet;
    }
    function convertToString(selector, style) {
        if (isSelectorMediaQuery(selector)) {
            return convertMediaQueryToString(style);
        }
        else {
            return convertCssPropertiesToString(style);
        }
    }
    function convertMediaQueryToString(query) {
        let mediaQuery = "";
        for (let selector in query) {
            mediaQuery += `${selector}{${convertCssPropertiesToString(query[selector])}}`;
        }
        return mediaQuery;
    }
    function convertCssPropertiesToString(style) {
        let cssDeclarations = "";
        for (let property in style) {
            cssDeclarations += `${property}:${style[property]};`;
        }
        return cssDeclarations;
    }
    function isSelectorMediaQuery(selector) {
        return selector.indexOf("@media") !== -1;
    }
})(StyleHelper || (StyleHelper = {}));
//# sourceMappingURL=style-helper.js.map
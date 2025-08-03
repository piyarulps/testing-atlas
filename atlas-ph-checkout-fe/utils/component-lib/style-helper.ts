export interface CssProperties {
  [property: string]: string | number;
}

export interface MediaQuery {
  [query: string]: CssProperties;
}

export interface Style {
  [selector: string]: MediaQuery | CssProperties;
}

export namespace StyleHelper {
  /**
   * Given a style object with properties - selectors and values - CSS declarations
   * creates a style element in the DOM which applies the given style
   * @param - style - Object
   * @return undefined
   */

  export function applyStyle(style: Style): StyleSheet {
    let styleSheet = createStyleSheet();
    styleSheet.disabled = true;

    let ruleIndex = 0;
    for (let selector in style) {
      let cssDeclarations = convertToString(selector, style[selector]);
      if ((styleSheet as any).insertRule) {
        (styleSheet as any).insertRule(`${selector} {${cssDeclarations}}`, ruleIndex);
        ++ruleIndex;
      } else if (isSelectorMediaQuery(selector) && (styleSheet as any).addRule) {
        continue;
      } else if ((styleSheet as any).addRule) {
        (styleSheet as any).addRule(selector, cssDeclarations, ruleIndex);
        ++ruleIndex;
      }
    }
    styleSheet.disabled = false;
    return styleSheet;
  }

  function createStyleSheet(): StyleSheet {
    let styleSheet: StyleSheet;
    if ((document as any).createStyleSheet) {
      styleSheet = (document as any).createStyleSheet();
    } else {
      let styleElement = document.createElement("style");
      let headElement = document.getElementsByTagName("head")[0];
      headElement.appendChild(styleElement);
      styleSheet = styleElement.sheet;
    }
    return styleSheet;
  }

  function convertToString(selector: string, style: MediaQuery | CssProperties): string {
    if (isSelectorMediaQuery(selector)) {
      return convertMediaQueryToString(style as MediaQuery);
    } else {
      return convertCssPropertiesToString(style as CssProperties);
    }
  }

  function convertMediaQueryToString(query: MediaQuery): string {
    let mediaQuery = "";
    for (let selector in query) {
      mediaQuery += `${selector}{${convertCssPropertiesToString(query[selector])}}`;
    }
    return mediaQuery;
  }

  function convertCssPropertiesToString(style: CssProperties): string {
    let cssDeclarations = "";
    for (let property in style) {
      cssDeclarations += `${property}:${(style as any)[property]};`;
    }
    return cssDeclarations;
  }

  function isSelectorMediaQuery(selector: string): boolean {
    return selector.indexOf("@media") !== -1;
  }
}

export interface CssProperties {
  [property: string]: string | number;
}

export interface MediaQuery {
  [query: string]: CssProperties;
}

export interface Style {
  [selector: string]: MediaQuery | CssProperties;
}

export class StyleHelper {
  /**
   * Given a style object with properties - selectors and values - CSS declarations
   * creates a style element in the DOM which applies the given style
   * @param - style - Object
   * @return undefined
   */

  public static applyStyle(style: Style): StyleSheet {
    const styleSheet = StyleHelper.createStyleSheet();
    styleSheet.disabled = true;

    let ruleIndex = 0;
    for (const selector in style) {
      const cssDeclarations = StyleHelper.convertToString(selector, style[selector]);
      const sheet: any = styleSheet;
      if (sheet.insertRule) {
        sheet.insertRule(`${selector}{${cssDeclarations}}`, ruleIndex++);
      } else if (!StyleHelper.isSelectorMediaQuery(selector) && sheet.addRule) {
        sheet.addRule(selector, cssDeclarations, ruleIndex++);
      }
    }
    styleSheet.disabled = false;
    return styleSheet;
  }

  private static createStyleSheet(): StyleSheet {
    let styleSheet: StyleSheet;
    if ((document as any).createStyleSheet) {
      styleSheet = (document as any).createStyleSheet();
    } else {
      const styleElement = document.createElement('style');
      const headElement = document.getElementsByTagName('head')[0];
      headElement.appendChild(styleElement);
      styleSheet = styleElement.sheet;
    }
    return styleSheet;
  }

  private static convertToString(selector: string, style: MediaQuery | CssProperties): string {
    if (StyleHelper.isSelectorMediaQuery(selector)) {
      return StyleHelper.convertMediaQueryToString(style as MediaQuery);
    }
    return StyleHelper.convertCssPropertiesToString(style as CssProperties);
  }

  private static convertMediaQueryToString(query: MediaQuery): string {
    let mediaQuery = '';
    for (const selector in query) {
      mediaQuery += `${selector}{${StyleHelper.convertCssPropertiesToString(query[selector])}}`;
    }
    return mediaQuery;
  }

  private static convertCssPropertiesToString(style: CssProperties): string {
    let cssDeclarations = '';
    for (const property in style) {
      cssDeclarations += `${property}:${style[property]};`;
    }
    return cssDeclarations;
  }

  private static isSelectorMediaQuery(selector: string): boolean {
    return selector.indexOf('@media') !== -1;
  }
}

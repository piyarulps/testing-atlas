import { browser, ElementFinder, ExpectedConditions } from "protractor";

import { GlobalUtil } from "./global.lib";
export class ActionLibrary {
  globalutil = new GlobalUtil();

  async clickOnELement(elem: ElementFinder, pageName: string, elementName: string) {
    let passMessage = "Clicked on Page: " + pageName + " Element: " + elementName + ": PASS";
    let failMessage = "Clicked on Page: " + pageName + " Element: " + elementName + " Error: ";
    try {
      await elem.click();
      this.globalutil.logConsoleMessage(passMessage);
    } catch (error) {
      this.globalutil.logConsoleMessage(failMessage + error + ": Fail");
      expect(true).toBe(false);
    }
  }

  async enterTextInTextbox(elem: ElementFinder, pageName: string, value: any, elementName: string) {
    let message = "Enter on Page: " + pageName + " Element: " + elementName;
    try {
      await elem.clear();
      await elem.sendKeys(value);
      this.globalutil.logConsoleMessage(message + "  Value: " + value + ": PASS");
    } catch (error) {
      this.globalutil.logConsoleMessage(message + "  Error: " + error + ": FAIL");
      expect(true).toBe(false);
    }
  }

  async waitForElementToClickable(ele: ElementFinder, pageName: string, elementName: string): Promise<boolean> {
    let isClickable = false;
    let message = "Page Name: " + pageName + " Element: " + elementName;
    try {
      await browser.wait(ExpectedConditions.elementToBeClickable(ele), 60000).then((res) => {
        isClickable = true;
      });
      this.globalutil.logConsoleMessage(message + "isDisplayed" + ": PASS");
      return await Promise.resolve(isClickable);
    } catch (error) {
      this.globalutil.logConsoleMessage(message + "Error:" + error + ": FAIL");
      expect(true).toBe(false);
    }
  }

  async waitForElementToBePresent(ele: ElementFinder, pageName: string, elementName: string): Promise<boolean> {
    let isPresent = false;
    let message = "Page Name: " + pageName + " Element: " + elementName;
    try {
      await browser.wait(ExpectedConditions.visibilityOf(ele), 5000).then((res) => {
        isPresent = true;
      });
      this.globalutil.logConsoleMessage(message + "isDisplayed" + ":PASS");
      return await Promise.resolve(isPresent);
    } catch (error) {
      this.globalutil.logConsoleMessage(message + "Error:" + error + ":FAIL");
      expect(true).toBe(false);
    }
  }

  async clickOnELementByJs(elem: ElementFinder, pageName: string, elementName: string) {
    let message = "Clicked on Page: " + pageName + " Element: " + elementName;
    try {
      await browser.executeScript("arguments[0].click();", elem.getWebElement());
      this.globalutil.logConsoleMessage(message + " :PASS");
    } catch (error) {
      this.globalutil.logConsoleMessage(message + "Error:" + error + ": FAIL");
      expect(true).toBe(false);
    }
  }

  async scrollElementToView(elem: ElementFinder, pageName: string, elementName: string) {
    let message = "Scrolled on Page: " + pageName + " Element to be Viewed: " + elementName;
    try {
      await browser.executeScript("arguments[0].scrollIntoView();", elem.getWebElement());
      this.globalutil.logConsoleMessage(message + " :PASS");
    } catch (error) {
      this.globalutil.logConsoleMessage(message + "Error:" + error + ": FAIL");
      expect(true).toBe(false);
    }

  }

  async waitForElementToBeDisappear(ele: ElementFinder, pageName: string, elementName: string): Promise<boolean> {
    let isPresent = false;
    let message = "Page Name: " + pageName + " Element: " + elementName;
    try {
      await browser.wait(ExpectedConditions.invisibilityOf(ele), 5000).then((res) => {
        isPresent = true;
      });
      this.globalutil.logConsoleMessage(message + "isDisplayed" + ":PASS");
      return await Promise.resolve(isPresent);
    } catch (error) {
      this.globalutil.logConsoleMessage(message + "Error:" + error + ":FAIL");
      expect(true).toBe(false);
    }
  }

}

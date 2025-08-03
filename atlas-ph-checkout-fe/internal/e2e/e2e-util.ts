import { browser, ElementFinder, protractor } from "protractor";
import { AtlasCheckoutPage } from "./app.po";

export function openCheckout(checkoutConfiguration: any, shouldWaitForTabs: boolean = true): AtlasCheckoutPage {
  let atlasCheckoutPage: AtlasCheckoutPage = new AtlasCheckoutPage();
  let util = protractor.ExpectedConditions;
  atlasCheckoutPage.navigateTo().then(() => {
    simulateCommunication(checkoutConfiguration);
  });
  if (shouldWaitForTabs) {
    browser.wait(util.presenceOf(atlasCheckoutPage.getFirstSelectionTabElement()),
                 3000, "First selection tab is not present");
  }
  return atlasCheckoutPage;
}

export function simulateCommunication(message: any): void {
  browser.executeScript(`window.postMessage('${JSON.stringify(message)}', '*');`);
}

export function expectToContain(element: ElementFinder, text: string): void {
  browser.wait(protractor.ExpectedConditions.textToBePresentInElement(element, text), 1500);
}

export function waitToBeClickable(element: ElementFinder): void {
  browser.wait(protractor.ExpectedConditions.elementToBeClickable(element), 3000);
}

export function waitForPresence(element: ElementFinder): void {
  browser.wait(protractor.ExpectedConditions.presenceOf(element), 3000);
}

export function expectOneBrowserTab() {
  browser.getAllWindowHandles().then(function (handles: any) {
    if (handles && Object.prototype.toString.call(handles) === "[object Array]") {
      expect(handles.length).toBe(1);
    }
  });
}

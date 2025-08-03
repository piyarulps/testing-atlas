import { browser, by, element, ElementFinder } from "protractor";
import { ActionLibrary } from "../utils/action-lib";
import { Select } from "../utils/select";

export class PaysafeCashPaymentPage extends ActionLibrary {
    pageName = "Paysafe cash Page";
    checkboxPaysafeCash = element(by.xpath("//li/img[@alt='Paysafe Cash']"));
    buttonProceed = element(by.xpath("//*[@class='btn btn-primary']"));
    buttonSubmit = element(by.xpath("//*[@class='btn boot-btn-default']"));

    async clickOnPaysafeCashAsPayment() {
      await this.waitForElementToClickable(this.checkboxPaysafeCash, this.pageName, "paysafe cash");
      await this.clickOnELementByJs(this.checkboxPaysafeCash, this.pageName, "paysafe cash");
      await this.waitForElementToClickable(this.buttonProceed, this.pageName, "paysafe cash");
      await this.clickOnELementByJs(this.buttonProceed, this.pageName, "paysafe cash");
   }
    async paysafeCashCheckout() {
      await this.waitForElementToClickable(this.buttonSubmit, this.pageName, "paysafe cash");
      await this.clickOnELementByJs(this.buttonSubmit, this.pageName, "paysafe cash");
      expect(browser.getTitle()).toBeTruthy("3D Secure Success");
 }
   selectTimeZone(timezone: string) {
    let dropdownEle: ElementFinder = element(by.css("select#timezone"));
    let sel: Select = new Select(dropdownEle);
    sel.selectByVisibleText(timezone);
  }
  }

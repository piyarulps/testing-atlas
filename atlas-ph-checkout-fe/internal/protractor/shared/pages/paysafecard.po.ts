import { browser, by, element, ElementFinder } from "protractor";
import { ActionLibrary } from "../utils/action-lib";
import { Select } from "../utils/select";

export class PaysafeCardPaymentPage extends ActionLibrary {
    pageName = "Paysafe card Page";
    checkboxPaysafeCard = element(by.xpath("//li/img[@alt='Paysafe Card']"));
    buttonProceed = element(by.xpath("//*[@class='btn btn-primary']"));
    buttonSubmit = element(by.xpath("//*[@class='btn boot-btn-default']"));

    async clickOnPaysafeCardAsPayment() {
      await this.waitForElementToClickable(this.checkboxPaysafeCard, this.pageName, "paysafe card");
      await this.clickOnELementByJs(this.checkboxPaysafeCard, this.pageName, "paysafe card");
      await this.waitForElementToClickable(this.buttonProceed, this.pageName, "paysafe card");
      await this.clickOnELementByJs(this.buttonProceed, this.pageName, "paysafe card");
   }
    async paysafeCardCheckout() {
      await this.waitForElementToClickable(this.buttonSubmit, this.pageName, "paysafe card");
      await this.clickOnELementByJs(this.buttonSubmit, this.pageName, "paysafe card");
      expect(browser.getTitle()).toBeTruthy("3D Secure Success");
 }
   selectTimeZone(timezone: string) {
    let dropdownEle: ElementFinder = element(by.css("select#timezone"));
    let sel: Select = new Select(dropdownEle);
    sel.selectByVisibleText(timezone);
  }
  }

import { browser, by, element, ElementFinder } from "protractor";
import { ActionLibrary } from "../utils/action-lib";
import { Select } from "../utils/select";

export class SkrillpaymentPage extends ActionLibrary {
    pageName = "Skrill QCO Page";
    checkboxSkrill = element(by.xpath("//li/img[@alt='Skrill']"));
    buttonProceed = element(by.xpath("//*[@class='btn btn-primary']"));
    buttonSubmit = element(by.xpath("//*[@class='btn boot-btn-default']"));

    async clickOnSkrillAsPayment() {
      await this.waitForElementToClickable(this.checkboxSkrill, this.pageName, "skrill");
      await this.clickOnELementByJs(this.checkboxSkrill, this.pageName, "skrill");
      await this.waitForElementToClickable(this.buttonProceed, this.pageName, "skrill");
      await this.clickOnELementByJs(this.buttonProceed, this.pageName, "skrill");
   }
    async skrillCheckout() {
      await this.waitForElementToClickable(this.buttonSubmit, this.pageName, "skrill");
      await this.clickOnELementByJs(this.buttonSubmit, this.pageName, "skrill");
      expect(browser.getTitle()).toBeTruthy("3D Secure Success");
 }
   selectTimeZone(timezone: string) {
    let dropdownEle: ElementFinder = element(by.css("select#timezone"));
    let sel: Select = new Select(dropdownEle);
    sel.selectByVisibleText(timezone);
  }
  }

import { browser, by, element } from "protractor";
import { ActionLibrary } from "../utils/action-lib";

export class CheckoutPage extends ActionLibrary {
    pagename = "Checkout Page";
    sshIframe = element(by.xpath("//iframe[@class='noscreen desktop']"));
    pay = element(by.xpath("//button//span[contains(text(),' Pay')]"));

    async completeCheckout() {
       await this.waitForElementToBePresent(this.pay , this.pagename , "Pay Button is Present");
       this.waitForElementToClickable(this.pay, this.pagename, "Checkout Element to be clickable");
       this.clickOnELementByJs(this.pay, this.pagename, "Checkout is performed");
       browser.sleep(5000);
    }

}

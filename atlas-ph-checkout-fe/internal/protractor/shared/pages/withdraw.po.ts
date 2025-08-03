import { $ , browser, by , element } from "protractor";
import { ActionLibrary } from "../utils/action-lib";

export class Withdraw extends ActionLibrary {
    pageHome = "Home Page";
    pageCheckout = "Checkout Page";
    withdrawInHomePage = $(".withdraw");
    withdrawButtonInCheckoutPage = element(by.xpath("//span[contains(text(),' Withdraw')]"));

    async selectWithDrawInHome() {
        this.waitForElementToClickable(this.withdrawInHomePage, this.pageHome, "Withdraw Element Present");
        this.clickOnELementByJs(this.withdrawInHomePage, this.pageHome, "Withdraw Element Clicked");
    }

   async withdrawTheAmountInCheckout() {
      this.waitForElementToClickable(this.withdrawButtonInCheckoutPage, this.pageHome,
        "Withdraw Element Present in checkout page");
      this.clickOnELementByJs(this.withdrawButtonInCheckoutPage, this.pageHome, "Withdraw the amount in checkout page");
      browser.sleep(8000);
   }
}

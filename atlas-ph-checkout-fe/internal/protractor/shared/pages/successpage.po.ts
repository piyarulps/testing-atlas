import {  browser, by, element } from "protractor";
import { ActionLibrary } from "../utils/action-lib";

export class SuccessPage extends ActionLibrary {
    pagename = "Success Order";
    successTitle = element(by.xpath("//p[@class='title']"));
    orderId = element(by.id("order-id-details"));
    checkoutsuccessmsg = element(by.xpath("//*[@class='title' and contains(text(),'Order successful')]"));
    closeButton = element(by.xpath("//div[@class='success']/img[@id='order-close']"));

    withdrawsuccessmsg = element(by.xpath("//*[@class='title' and contains(text(),'Withdrawal successful')]"));

    async verifySuccessMessage() {
        browser.sleep(5000);
        browser.switchTo().defaultContent();
        await this.checkoutsuccessmsg.isEnabled;
        let orderSuccessTitle = element(this.checkoutsuccessmsg).getWebElement;
        expect(orderSuccessTitle).toBeTruthy("Order successful");
        console.log(orderSuccessTitle);
        let orderIdText = element(this.orderId).getText;
        console.log("Received Order ID" , orderIdText);
    }

    async verifyWithdrawSuccessMessage() {
        browser.sleep(5000);
        browser.switchTo().defaultContent();
        await this.checkoutsuccessmsg.isEnabled;
        let orderSuccessTitle = element(this.withdrawsuccessmsg).getWebElement;
        expect(orderSuccessTitle).toBeTruthy("Withdrawal successful");
    }

    closeSuccessOrderWindow() {
        this.clickOnELement(this.closeButton, this.pagename, "Success Order window closed");
    }
}

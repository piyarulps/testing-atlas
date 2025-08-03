import { $, browser, by, element } from "protractor";
import { ActionLibrary } from "../utils/action-lib";

export class BuyWithSavedCards extends ActionLibrary {
    pageName = "Secure Payment";
    labelUserName = $("#user-name");
    clickSavedCards = element(by.xpath("//span[contains(text(),'0008')]"));
    textboxCvv = element(by.name("securityCode"));
    buttonPay = element(by.xpath("//*[@class=\"btn btn-primary\"]"));
    successMessage = element(by.xpath("//p[contains(text(),'Order successful')]"));

    clickOnUseSavedCards() {
        browser.sleep(2000);
        this.clickOnELementByJs(this.clickSavedCards, this.pageName, "select saved card");
        this.enterTextInTextbox(this.textboxCvv, this.pageName, "123", "Enter CVV");
        browser.sleep(5000);
        this.clickOnELementByJs(this.buttonPay, this.pageName, "Pay Button");
        browser.sleep(5000);
    }

    verifyUserNameisDisplayed(username: string) {
        this.labelUserName.getText().then((userName) => {
            expect(userName).toEqual(username);
        });
    }

    async verifyAlertMessage() {
        browser.driver.switchToParentFrame();
        let actualValue = this.successMessage.getText();
        expect(actualValue).toEqual("Order successful");
    }
}

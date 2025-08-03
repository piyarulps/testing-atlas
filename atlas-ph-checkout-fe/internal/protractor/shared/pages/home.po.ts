import { $, browser, by, element } from "protractor";
import { ActionLibrary } from "../utils/action-lib";

export class HomePage extends ActionLibrary {
    pageName = "Home Page";
    labelUserName = element(by.id("user-name"));
    withdraw = element(by.className("withdraw"));
    iconCasino = $("//p[text(),Casino]");
    buttonCasino = $(".buy-now-button");
    checkboxCreditDebitcard = element(by.xpath("//span[text()='Credit/Debit Card']"));
    checkboxVipPreffered = element(by.xpath("//li/img[@alt='VIP Preffered']"));
    checkboxSkrill = element(by.xpath("//li/img[@alt='Skrill']"));
    addNewAddressLink = $(".add-address");
    loading = element(by.className("lds-roller"));
    closeCheckOutPageButton = element(by.css("close-button"));

    waitForPageToLoad() {
        this.waitForElementToClickable(this.withdraw, this.pageName, "Able to select Withdraw ");
    }

    async clickOnBuyCasino() {
        await this.clickOnELementByJs(this.buttonCasino, this.pageName, "Buy Button");
        await browser.sleep(1000);
    }

    clickOnCreditDebitCardAsPayment() {
        browser.driver.switchTo().frame($("#paysafe-checkout").getWebElement()).then(async () => {
            console.log("before clicking radio button");
            await this.waitForElementToClickable(this.checkboxCreditDebitcard, this.pageName, "Checbox credit debit card");
            console.log("After clicking radio button");
            this.clickOnELementByJs(this.checkboxCreditDebitcard, this.pageName, "Checbox credit debit card");
        });
    }

    clickOnVipPreferredAsPayment() {
        browser.driver.switchTo().frame($("#paysafe-checkout").getWebElement()).then(async () => {
            console.log("before clicking radio button");
            await this.waitForElementToClickable(this.checkboxVipPreffered, this.pageName, "VIP Preferred checkbox");
            console.log("After clicking radio button");
            this.clickOnELementByJs(this.checkboxVipPreffered, this.pageName, "Check box VIP Prefferred");
        });
    }

    clickOnSkrillAsPayment() {
        browser.driver.switchTo().frame($("#paysafe-checkout").getWebElement()).then(async () => {
            console.log("before clicking radio button");
            await this.waitForElementToClickable(this.checkboxSkrill, this.pageName, "Skrill checkbox");
            console.log("After clicking radio button");
            this.clickOnELementByJs(this.checkboxSkrill, this.pageName, "Check box Skrill");
        });
    }

    async closeCheckOutWindow() {
        await browser.driver.switchToParentFrame();
        console.log("Switched to Checkout Iframe to perform close button");
        await browser.executeScript("document.querySelector('.close-button').click()");
        console.log("Close buttton performed");
    }

    async switchToWindow(windowNumber: number) {
        browser.sleep(3000);
        browser.getAllWindowHandles().then(function (handles) {
            let skrillWindowHandle = handles[windowNumber];
            browser.switchTo().window(skrillWindowHandle).then(function () {
                browser.sleep(3000);
            });
        });
    }

    verifyUserNameisDisplayed(username: string) {
        this.labelUserName.getText().then((userName) => {
            expect(userName).toEqual(username);
        });
    }

    clickAddNewAddressLink() {
        browser.sleep(3000);
        this.clickOnELementByJs(this.addNewAddressLink, this.pageName, "Add New Address Link");
    }
}

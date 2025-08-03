import { browser, by, element } from "protractor";
import { ActionLibrary } from "../utils/action-lib";

export class DeleteBank extends ActionLibrary {

    pageName = "Secure Payment";
    delete = "//span[text()=19]/../../../div[@class='radio']/../following-sibling::div[@class='delete clickable']/img";
    accountNumber = element(by.xpath(this.delete));
    selectDeleteRadioButton = element(by.xpath("//span[text()=19]/../../input[@type='radio']"));
    deleteButton = element(by.buttonText("Delete"));
    deletionmsg = element(by.xpath("//p[text()= 'Account deletion successful']"));
    bankaccounts = element(by.xpath("//div[@class='account-number']//input[@name='bankAccount']"));
    balance = element(by.className("balance"));
    messageClass = element(by.className("message-hide"));

    async deleteBankAccount() {
        let beforeBank = element(this.bankaccounts).getSize;
        browser.sleep(3000);
        await this.clickOnELementByJs(this.selectDeleteRadioButton, this.pageName, "Selected Delete Radio Button");
        await this.clickOnELementByJs(this.accountNumber, this.pageName, "Delete Bank Account Number");
        this.clickOnELementByJs(this.deleteButton, this.pageName, "Delete Button Pressed");
        await this.waitForElementToBeDisappear(this.deletionmsg, this.pageName,
            "Deletion message appeared successfully");
        await this.messageClass.isElementPresent;
        this.waitForElementToBePresent(this.balance, this.pageName, "Balance is present");
        let afterBank = element(this.bankaccounts).getSize;
        this.verifyCountsForAddOrDeleteBank(beforeBank, afterBank);
    }

    async verifyCountsForAddOrDeleteBank(beforeBank: any,  afterBank: any) {
        if (afterBank === beforeBank - 1) {
            expect((this.bankaccounts).isDisplayed()).toBeTruthy();
         } else {
            expect(true).toEqual(false);
         }
     }

}

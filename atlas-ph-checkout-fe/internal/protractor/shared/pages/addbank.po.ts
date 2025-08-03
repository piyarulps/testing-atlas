import { by, element } from "protractor";
import { addbank } from "../../testdata/addBankAccountNumber";
import { ActionLibrary } from "../utils/action-lib";

export class AddBank extends ActionLibrary {

  pageName = "Secure Payment";
  clickAddBankAccountLink = element(by.linkText("+ Add bank account"));
  inputBankAccountNumber = element(by.id("account-number"));
  inputBankRoutingNumber = element(by.id("routing-number"));
  clickAddBankLink = element(by.buttonText("Add Bank"));
  addedBank = element(by.xpath("//span[text()=19]/../../input[@name='bankAccount']"));
  loading = element(by.className("section-loader"));
  additionmsg = element(by.xpath("//*[text()= 'Account addition successful']"));
  bankaccounts = element(by.xpath("//div[@class='account-number']//input[@name='bankAccount']"));
  balance = element(by.className("balance"));
  messageClass = element(by.className("message-hide"));

  async addBankAccount() {
    await this.waitForElementToClickable(this.clickAddBankAccountLink, this.pageName,
      "Wait Add bank Account link should be present");
    let beforeBank = element(this.bankaccounts).getSize;
    this.clickOnELement(this.clickAddBankAccountLink, this.pageName, "click on add new bank link");
    await this.enterTextInTextbox(this.inputBankAccountNumber,
      this.pageName, addbank.BankAccountNumber, "Input of Bank Account Number");
    this.enterTextInTextbox(this.inputBankRoutingNumber, this.pageName, addbank.RoutingNumnber,
      "Input of Bank Routing Number");
    await this.waitForElementToClickable(this.clickAddBankLink, this.pageName, "Add new bank to be clickable");
    await this.clickOnELementByJs(this.clickAddBankLink, this.pageName, "Add new bank");
    this.waitForElementToBePresent(this.additionmsg, this.pageName, "Add new bank successful message");
    await this.waitForElementToBeDisappear(this.additionmsg, this.pageName, "Add new bank successful disappear");
    await this.messageClass.isEnabled;
    await this.waitForElementToBePresent(this.balance, this.pageName, "Balance is present");
    let afterBank = element(this.bankaccounts).getSize;
    this.verifyCountsForAddOrDeleteBank(beforeBank, afterBank);
    }

 async verifyCountsForAddOrDeleteBank(beforeBank: any,  afterBank: any) {
     if ( afterBank === beforeBank + 1) {
        expect((this.bankaccounts).isDisplayed()).toBeTruthy();
     } else {
        expect(true).toEqual(false);
     }
  }
}

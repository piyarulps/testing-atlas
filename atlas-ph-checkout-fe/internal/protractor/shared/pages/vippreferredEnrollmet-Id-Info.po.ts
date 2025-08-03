import { browser, by, element, ElementFinder } from "protractor";
import { addIdInfo } from "../../testdata/addIdInfo";
import { ActionLibrary } from "../utils/action-lib";
import { Select } from "../utils/select";

export class VippreferredEnrollmentIdInfoPage extends ActionLibrary {
  pageName = "Vippreferred Enrollment ID Page";
  textboxIdNumber = element(by.id("id-number"));
  textboxExpiryMonth = element(by.xpath("//div[@class='col-6 col-sm-6 month-field']/input"));
  textboxExpiryYear = element(by.xpath("//div[@class='col-6 col-sm-6 year-field']/input"));
  textboxBankAccountNo = element(by.name("accountNumber"));
  textboxRoutingNo = element(by.name("routingNumber"));
  clickEnroll = element(by.buttonText("Enroll"));
  checkBoxTnC = element(by.xpath("//div[@class='checkbox']/input"));

  async enrollWithIdinfo() {
    await this.selectIdType(addIdInfo.idType[0]);
    await this.selectState(addIdInfo.idIssueState[0]);
    await this.waitForElementToClickable(this.textboxIdNumber, this.pageName, "id-number");
    await this.enterTextInTextbox(this.textboxIdNumber, this.pageName, addIdInfo.idNumber, "id-number");
    await this.waitForElementToClickable(this.textboxExpiryMonth, this.pageName, "Expiry Month to be clickable");
    await this.enterTextInTextbox(this.textboxExpiryMonth, this.pageName, addIdInfo.month[0], "Expiry Month");
    await this.waitForElementToClickable(this.textboxExpiryYear, this.pageName, "Expiry Year to be clickable");
    await this.enterTextInTextbox(this.textboxExpiryYear, this.pageName, addIdInfo.year[1], "Expiry Year");
    await this.waitForElementToClickable(this.textboxBankAccountNo, this.pageName, "Bank Account No");
    await this.enterTextInTextbox(this.textboxBankAccountNo, this.pageName, addIdInfo.bankAccountNumber,
      "Bank Account No");
    await this.waitForElementToClickable(this.textboxRoutingNo, this.pageName, "Routing No");
    await this.enterTextInTextbox(this.textboxRoutingNo, this.pageName, addIdInfo.routingNumber, "Routing No");
    await this.clickOnELementByJs(this.checkBoxTnC, this.pageName, "click on Terms & Conditions");
    await this.waitForElementToClickable(this.clickEnroll, this.pageName, "click On Enroll");
    await this.clickOnELementByJs(this.clickEnroll, this.pageName, "click On Enroll");
    browser.sleep(2000);
}

selectIdType(idType: string) {
  let dropdownEle: ElementFinder = element(by.css("select#id-type"));
  let sel: Select = new Select(dropdownEle);
  sel.selectByVisibleText(idType);
}

selectState(state: string) {
  let dropdownEle: ElementFinder = element(by.css("select#stateId"));
  let sel: Select = new Select(dropdownEle);
  sel.selectByVisibleText(state);
}

}

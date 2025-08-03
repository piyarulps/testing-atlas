import { by, element, ElementFinder } from "protractor";
import { addaddress } from "../../testdata/addAddress";
import { ActionLibrary } from "../utils/action-lib";
import { Select } from "../utils/select";

export class AddNewAddressPage extends ActionLibrary {

  pageName = "Add New Address";
  nickname = element(by.name("nickName"));
  addressone = element(by.name("street"));
  addresstwo = element(by.name("street2"));
  zipcode = element(by.name("zip"));
  city = element(by.name("city"));
  state = element(by.css("select#state"));
  saveaddress = element(by.xpath("//button[contains(text(),'Save Address')]"));
  existingAddressNickName = element(by.xpath("//h6[@class='name inline-block']"));
  existingAddress = element(by.xpath("//div[@class='address text-truncate']"));

  async addNickName() {
    await this.waitForElementToClickable(this.nickname, this.pageName, "click Nick Name text box");
    await this.enterTextInTextbox(this.nickname, this.pageName, addaddress.NickName, "Enter Nick Name");
  }

  async addAddress() {
    await this.waitForElementToClickable(this.addressone, this.pageName, "click Address One text box");
    await this.enterTextInTextbox(this.addressone, this.pageName, addaddress.AddressOne, "Enter Address one");
    await this.waitForElementToClickable(this.addresstwo, this.pageName, "click Address Two text box");
    await this.enterTextInTextbox(this.addresstwo, this.pageName, addaddress.AddressTwwo, "Enter Address Two");
  }

  async addZipCode() {
    await this.waitForElementToClickable(this.zipcode, this.pageName, "click ZipCode text box");
    await this.enterTextInTextbox(this.zipcode, this.pageName, addaddress.ZipCode, "Enter Zip Code");
  }

  async addCity() {
    await this.waitForElementToClickable(this.city, this.pageName, "click City text box");
    await this.enterTextInTextbox(this.city, this.pageName, addaddress.City, "Enter City");

  }

  selectState() {
    let dropdownEle: ElementFinder = element(by.css("select#state"));
    let sel: Select = new Select(dropdownEle);
    sel.selectByVisibleText("California");
  }

  selectCountry() {
    let dropdownEle: ElementFinder = element(by.css("select#country"));
    let sel: Select = new Select(dropdownEle);
    sel.selectByVisibleText("United States");
  }

  clickSaveAddress() {
    this.clickOnELementByJs(this.saveaddress, this.pageName, "Save Address button");
   }

  verifyNewAddressisDisplayed() {
    let actualNickName = this.existingAddressNickName.getText();
    expect(actualNickName).toContain(addaddress.NickName);
    let actualAddress = this.existingAddress.getText();
    expect(actualAddress).toContain(addaddress.AddressOne + ", " + addaddress.AddressTwwo + ", " + addaddress.City);
  }

}

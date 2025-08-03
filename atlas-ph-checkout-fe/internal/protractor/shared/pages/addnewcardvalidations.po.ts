import { by, element, ElementFinder } from "protractor";
import { addaddress } from "../../testdata/addAddress";
import { ActionLibrary } from "../utils/action-lib";
import { Select } from "../utils/select";

export class AddNewCardValidations extends ActionLibrary {

  pageName = "Add New Card";
  cardnumber = element(by.name("CardNumber"));
  textboxCardholdername = element(by.name("CardHolderName"));
  cardnumbererrormsg =
  element(by.xpath("//*[@class=\"field-error-msg\" and contains(text(),\"Card number is required.\")]"));
  saveaddress = element(by.xpath("//button[contains(text(),'Save Address')]"));
  existingAddressNickName = element(by.xpath("//h6[@class='name inline-block']"));
  existingAddress = element(by.xpath("//div[@class='address text-truncate']"));

  async addCardValidationswithBlank() {
    element(by.model("todoList.todoText")).sendKeys("write first protractor test");
    element(by.xpath("//*[@class=\"btn btn-primary\"]")).click();
  }

  selectState() {
    let dropdownEle: ElementFinder = element(by.css("select#state"));
    let sel: Select = new Select(dropdownEle);
    sel.selectByVisibleText("California");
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

import { $, browser, by, element } from "protractor";
import { addcard } from "../../testdata/addCard";
import { ActionLibrary } from "../utils/action-lib";

export class AddNewCard extends ActionLibrary {

   pageName = "Add New Card";
   labelUserName = $("#user-name");
   clickAddNewCard = element(by.xpath("//h4[contains(text(),'Add New Card')]"));
   textboxCardnumber = element(by.name("CardNumber"));
   textboxCardholdername = element(by.name("CardHolderName"));
   expirydatemonth = element(by.xpath("//*[@placeholder='MM']"));
   textboxExpirydateMonth = element(by.xpath("//*[@class=\"suggestion\"][1]"));
   expirydateyear = element(by.xpath("//*[@placeholder='YYYY']"));
   textboxExpirydateYear = element(by.xpath("//*[@class=\"suggestion\"][6]"));
   textboxSecurityCode = element(by.name("securityCode"));
   checkSaveCard = element(by.id("checkbox1"));
   buttonPay = element(by.xpath("//*[@class=\"btn btn-primary\"]"));

   async clickOnAddNewCard() {
      await this.waitForElementToClickable(this.clickAddNewCard, this.pageName, "click on add new card");
      await this.clickOnELementByJs(this.clickAddNewCard, this.pageName, "click on add new card");
      await this.enterTextInTextbox(this.textboxCardnumber, this.pageName, addcard.Cardnumber, "cardNumber");
      await this.enterTextInTextbox(this.textboxCardholdername, this.pageName, addcard.Cardholdername,
         "cardholdername");
      await this.clickOnELementByJs(this.expirydatemonth, this.pageName, "expirydatemonth");
      await this.enterTextInTextbox(this.expirydatemonth, this.pageName, addcard.ExpirydateMonth,
         "expirymonth");
      await this.clickOnELementByJs(this.expirydateyear, this.pageName, "expirydateyear");
      await this.enterTextInTextbox(this.expirydateyear, this.pageName, addcard.ExpirydateYear,
         "expiryyear");
      await this.enterTextInTextbox(this.textboxSecurityCode, this.pageName, addcard.SecurityCode,
         "securitycode");
      await this.clickOnELementByJs(this.checkSaveCard, this.pageName, "check save button");
      this.clickOnELementByJs(this.buttonPay, this.pageName, "Pay Button");
      browser.sleep(3000);
   }

   verifyUserNameisDisplayed(username: string) {
      this.labelUserName.getText().then((userName) => {
         expect(userName).toEqual(username);
      });
   }
}

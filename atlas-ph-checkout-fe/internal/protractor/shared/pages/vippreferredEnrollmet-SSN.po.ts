import { browser, by, element, ElementFinder } from "protractor";
import { addSsn } from "../../testdata/addSsn";
import { ActionLibrary } from "../utils/action-lib";
import { Select } from "../utils/select";

export class VippreferredEnrollmentSSNPage extends ActionLibrary {
    pageName = "Vippreferred Enrollment SSN Page";
    checkboxVippreferred = element(by.xpath("//li/img[@alt='VIP Preffered']"));
    textboxEmail = element(by.id("email"));
    textboxSsn = element(by.id("ssn"));
    textboxMobile = element(by.id("mobile"));
    textboxDob = element(by.id("dob"));
    loading = element(by.className("section-loader"));
    sshIframe = element(by.xpath("//iframe[@class='noscreen desktop']"));
    enrollNowLink = element(by.linkText("Enroll Now"));
    mobile = element(by.name("mobileNumber"));
    clickNext = element(by.buttonText("Next"));

    async clickEnrollment() {
        this.waitForElementToBeDisappear(this.loading, this.pageName, "Loading Image is present");
        this.waitForElementToBeDisappear(this.loading, this.pageName, "Loading Image is present");
        await browser.sleep(3000);
        await this.waitForElementToBePresent(this.sshIframe, this.pageName, "Enrollment");
        browser.driver.switchTo().frame(this.sshIframe.getWebElement()).then(async () => {
          await this.clickOnELementByJs(this.enrollNowLink, this.pageName, "Select enroll now link");
        });
   }

    async addSsnForEnrollment() {
         browser.sleep(2000);
         console.log("before enterring enrollment feilds");
         await this.waitForElementToClickable(this.textboxDob, this.pageName, "dob");
         await this.enterTextInTextbox(this.textboxDob, this.pageName, addSsn.dateOfBirth, "Enter dob");
         await this.waitForElementToClickable(this.textboxSsn, this.pageName, "ssn");
         await this.enterTextInTextbox(this.textboxSsn, this.pageName, addSsn.ssn, "Enter Ssn");
         await this.waitForElementToClickable(this.textboxEmail, this.pageName, "email");
         await this.enterTextInTextbox(this.textboxEmail, this.pageName, addSsn.email, "Enter Email");
         await this.selectTimeZone(addSsn.timeZone[0]);
         await this.waitForElementToClickable(this.textboxMobile, this.pageName, "mobile");
         await this.enterTextInTextbox(this.textboxMobile, this.pageName, addSsn.mobileNumber, "Enter Mobile");
         await browser.sleep(2000);
         await this.waitForElementToClickable(this.clickNext, this.pageName, "click on Next");
         await this.clickOnELementByJs(this.clickNext, this.pageName, "click on Next");
         await browser.sleep(10000);
         console.log("after enterring enrollment feilds");
  }

   selectTimeZone(timezone: string) {
    let dropdownEle: ElementFinder = element(by.css("select#timezone"));
    let sel: Select = new Select(dropdownEle);
    sel.selectByVisibleText(timezone);
  }
  }

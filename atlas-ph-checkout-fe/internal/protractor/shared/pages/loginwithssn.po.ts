import { browser, by, element } from "protractor";
import { ssn } from "../../testdata/ssnData";
import { ActionLibrary } from "../utils/action-lib";

export class LoginWithSsn extends ActionLibrary {

    pageName = "Secure Payment";
    ssn = element(by.id("ssn"));
    loading = element(by.className("section-loader"));
    buttonLogin = element(by.xpath("//*[@class='btn btn-primary']"));
    sshIframe = element(by.xpath("//iframe[@class='noscreen desktop']"));

    async loginWithSsn() {
        this.waitForElementToBeDisappear(this.loading, this.pageName, "Loading Image is present");
        this.waitForElementToBeDisappear(this.loading, this.pageName, "Loading Image is present");
        this.waitForElementToBeDisappear(this.loading, this.pageName, "Loading Image is present");
        await  browser.driver.switchTo().frame(this.sshIframe.getWebElement()).then(async () => {
            console.log("Wait for SSN to locate");
            await this.waitForElementToBePresent(this.ssn, this.pageName, "Wait SSN to be present");
            await this.enterTextInTextbox(this.ssn, this.pageName, ssn.SSN, "Input of SSN");
            this.clickOnELementByJs(this.buttonLogin, this.pageName, "Login");
            console.log("Pressed Login Button");
        });
      }

}

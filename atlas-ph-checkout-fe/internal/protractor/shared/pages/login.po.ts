import { $, browser, by, element } from "protractor";
import { User } from "../objects/user";
import { ActionLibrary } from "../utils/action-lib";

export class LoginPage extends ActionLibrary {
  pageName = "Login Page";
  textboxUsername = element(by.name("username"));
  textboxPassword = element(by.name("password"));
  buttonLogin = $(".btn");
  logoutButton = element(by.css("logout"));

  async openBrowser() {
    browser.ignoreSynchronization = true;
    await browser.manage().window().maximize();
    await browser.get(browser.baseUrl);
  }

  async loginUsingCredential(user: User) {
    if (user.getUserName() !== null) {
      await this.waitForElementToClickable(this.textboxUsername, this.pageName, "userName");
      await this.enterTextInTextbox(this.textboxUsername, this.pageName, user.getUserName(), "userName");
    }
    if (user.getPassword() !== null) {
      await this.waitForElementToClickable(this.textboxPassword, this.pageName, "password");
      await this.enterTextInTextbox(this.textboxPassword, this.pageName, user.getPassword(), "password");
    }
  }

  async clickOnLoginButton() {
    await this.clickOnELement(this.buttonLogin, this.pageName, "Login Button");
    await browser.waitForAngularEnabled;
  }

  async logout() {
    await browser.switchTo().defaultContent();
    await browser.executeScript(`document.querySelector('.logout').click()`);
  }

  async closeBrowser() {
    browser.ignoreSynchronization = true;
    browser.manage().deleteAllCookies;
    await browser.close();
  }
}

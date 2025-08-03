import { browser } from "protractor";
import { User } from "../shared/objects/user";
import { HomePage } from "../shared/pages/home.po";
import { LoginPage } from "../shared/pages/login.po";
import { LoginWithSsn } from "../shared/pages/loginwithssn.po";

let userdata = require("../testdata/testdata-e2e.json");

let loginpo = new LoginPage();
let homepo = new HomePage();
let loginssn = new LoginWithSsn();

describe("Delete Bank Suite", () => {

    beforeAll(async () => {
        await loginpo.openBrowser();
    });

    it("User should be able to login to the Application", async () => {
        let user = new User();
        user.setUserName(userdata["mtl-qa"]["user-credentials"].username);
        user.setPassword(userdata["mtl-qa"]["user-credentials"].password);
        await loginpo.loginUsingCredential(user);
        await loginpo.clickOnLoginButton();
    });

    it("User should be able to see the user name", async () => {
        homepo.waitForPageToLoad();
    });

    it("Initialize checkout", () => {
        homepo.clickOnBuyCasino();
        homepo.clickOnVipPreferredAsPayment();
    });

    it("Login With SSN", async () => {
        loginssn.loginWithSsn();
    });

    it("Close checkout page window" , async () => {
        homepo.closeCheckOutWindow();
    });

    it("Logout page" , async () => {
        await browser.switchTo().defaultContent();
        await browser.executeScript(`document.querySelector('.logout').click()`);
    });

    afterAll(async () => {
        await loginpo.closeBrowser();
    });

});

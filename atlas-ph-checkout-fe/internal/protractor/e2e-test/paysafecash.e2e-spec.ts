import { User } from "../shared/objects/user";
import { HomePage } from "../shared/pages/home.po";
import { LoginPage } from "../shared/pages/login.po";
import { PaysafeCashPaymentPage } from "../shared/pages/paysafecash.po";
import { SuccessPage } from "../shared/pages/successpage.po";

let userdata = require("../testdata/testdata-e2e.json");

let loginpo = new LoginPage();
let homepo = new HomePage();
let paysafecashpaymentPage = new PaysafeCashPaymentPage();
let successpage = new SuccessPage();

describe("Paysafe card scenarios", () => {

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
        homepo.clickOnSkrillAsPayment();
    });

    it("User should be able to view paysafe card payment page", () => {
        paysafecashpaymentPage.clickOnPaysafeCashAsPayment();
    });

    it("Switch to window", async () => {
        homepo.switchToWindow(1);
    });

    it("Making payment", async () => {
        paysafecashpaymentPage.paysafeCashCheckout();
    });

    it("Switch to Parent window", async () => {
        loginpo.closeBrowser();
        homepo.switchToWindow(0);
    });

    it("Verify Checkout Successfull Message" , async () => {
        successpage.verifySuccessMessage();
        successpage.closeSuccessOrderWindow();
    });

    it("Logout page" , async () => {
        await loginpo.logout();
     });

    afterAll(async () => {
        await loginpo.closeBrowser();
    });
});

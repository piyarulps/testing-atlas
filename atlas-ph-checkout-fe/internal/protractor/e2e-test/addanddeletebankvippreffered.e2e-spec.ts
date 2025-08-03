import { User } from "../shared/objects/user";
import { AddBank } from "../shared/pages/addbank.po";
import { CheckoutPage } from "../shared/pages/checkout.po";
import { DeleteBank } from "../shared/pages/deletebank.po";
import { HomePage } from "../shared/pages/home.po";
import { LoginPage } from "../shared/pages/login.po";
import { LoginWithSsn } from "../shared/pages/loginwithssn.po";
import { SuccessPage } from "../shared/pages/successpage.po";

let userdata = require("../testdata/testdata-e2e.json");

let loginpo = new LoginPage();
let homepo = new HomePage();
let addbankpo = new AddBank();
let loginssn = new LoginWithSsn();
let deletebankpo = new DeleteBank();
let checkout = new CheckoutPage();
let successpage = new SuccessPage();

describe("Add , Delete Bank And Checkout Suite", () => {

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

    it("Add Bank Account", async () => {
       loginssn.loginWithSsn();
       addbankpo.addBankAccount();
    });

    it("Delete Bank Account", async () => {
        deletebankpo.deleteBankAccount();
    });

    it("Checkout Account", async () => {
        checkout.completeCheckout();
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

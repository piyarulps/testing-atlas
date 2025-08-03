import { User } from "../shared/objects/user";
import { HomePage } from "../shared/pages/home.po";
import { LoginPage } from "../shared/pages/login.po";
import { LoginWithSsn } from "../shared/pages/loginwithssn.po";
import { SuccessPage } from "../shared/pages/successpage.po";
import { Withdraw } from "../shared/pages/withdraw.po";

let userdata = require("../testdata/testdata-e2e.json");

let loginpo = new LoginPage();
let homepo = new HomePage();
let loginssn = new LoginWithSsn();
let successpage = new SuccessPage();
let withdraw = new Withdraw();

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
        withdraw.selectWithDrawInHome();
        homepo.clickOnVipPreferredAsPayment();
    });

    it("Withdraw Bank Account", async () => {
       loginssn.loginWithSsn();
       withdraw.withdrawTheAmountInCheckout();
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

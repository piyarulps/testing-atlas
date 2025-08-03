import { User } from "../shared/objects/user";
import { CheckoutPage } from "../shared/pages/checkout.po";
import { HomePage } from "../shared/pages/home.po";
import { LoginPage } from "../shared/pages/login.po";
import { LoginWithSsn } from "../shared/pages/loginwithssn.po";
import { SuccessPage } from "../shared/pages/successpage.po";

let userdata = require("../testdata/testdata-e2e.json");

let loginpo = new LoginPage();
let homepo = new HomePage();
let loginssn = new LoginWithSsn();
let successpage = new SuccessPage();
let checkout = new CheckoutPage();

describe("Checkout Suite", () => {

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

    it("Checkou Account", async () => {
       loginssn.loginWithSsn();
       checkout.completeCheckout();
    });

    it("Verify Checkout Successfull Message" , async () => {
        successpage.verifySuccessMessage();

    });

    it("Logout page" , async () => {
         await loginpo.logout();
     });

    afterAll(async () => {
        await loginpo.closeBrowser();
    });
});

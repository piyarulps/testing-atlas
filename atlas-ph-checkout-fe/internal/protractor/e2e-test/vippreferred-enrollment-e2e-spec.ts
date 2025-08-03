import { User } from "../shared/objects/user";
import { HomePage } from "../shared/pages/home.po";
import { LoginPage } from "../shared/pages/login.po";
import { VippreferredEnrollmentIdInfoPage } from "../shared/pages/vippreferredEnrollmet-Id-Info.po";
import { VippreferredEnrollmentSSNPage } from "../shared/pages/vippreferredEnrollmet-SSN.po";
let userdata = require("../testdata/testdata-e2e.json");

let loginpo = new LoginPage();
let homepo = new HomePage();
let vippreferredEnrollmentSSNPage = new VippreferredEnrollmentSSNPage();
let vippreferredEnrollmentIdInfoPage = new VippreferredEnrollmentIdInfoPage();

describe("Vip Preferred Enrollment Suite", () => {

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
        homepo.verifyUserNameisDisplayed(userdata["mtl-qa"]["user-credentials"].username);
    });

    it("Initialize checkout", async () => {
        homepo.clickOnBuyCasino();
        homepo.clickOnVipPreferredAsPayment();
    });

    it("User should be able to view VIP Preferred New Enrollment Page", () => {
        vippreferredEnrollmentSSNPage.clickEnrollment();
    });

    it("User should be able to fill ssn details for Enrollment", async () => {
            await vippreferredEnrollmentSSNPage.addSsnForEnrollment();
    });
    it("User should be able to fill Id Info for Enrollment", async () => {
        await vippreferredEnrollmentIdInfoPage.enrollWithIdinfo();
    });
});

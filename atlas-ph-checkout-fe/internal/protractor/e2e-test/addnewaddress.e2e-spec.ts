import { User } from "../shared/objects/user";
import { AddNewAddressPage } from "../shared/pages/addnewaddress.po";
import { HomePage } from "../shared/pages/home.po";
import { LoginPage } from "../shared/pages/login.po";

let userdata = require("../testdata/testdata-e2e.json");

let loginpo = new LoginPage();
let homepo = new HomePage();
let addnewaddresspage = new AddNewAddressPage();

describe("Add New Address Suite", () => {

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

    it("Initialize checkout", () => {
        homepo.clickOnBuyCasino();
        homepo.clickOnCreditDebitCardAsPayment();
    });

    it("User should Add New Address", () => {
        homepo.clickAddNewAddressLink();
        addnewaddresspage.addNickName();
        addnewaddresspage.addAddress();
        addnewaddresspage.addZipCode();
        addnewaddresspage.addCity();
        addnewaddresspage.selectState();
        addnewaddresspage.selectCountry();
        addnewaddresspage.clickSaveAddress();
        addnewaddresspage.verifyNewAddressisDisplayed();
    });

    afterAll(async () => {
        await loginpo.closeBrowser();
    });
});

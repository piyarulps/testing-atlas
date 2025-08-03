import { browser, ElementFinder, protractor } from "protractor";
import { AtlasCheckoutPage } from "./app.po";
import { expectToContain, openCheckout, simulateCommunication, waitForPresence, waitToBeClickable } from "./e2e-util";
describe("Direct Debit payment method component", () => {

  const INVALID_ZIP: string = "aaaaaaaaaaa";
  const VALID_ZIP: string   = "2300aaaaaa";
  const INVALID_ACCOUNT_NUMBER: string = "0a1s23a][4!aS567a$8912";
  const VALID_ACCOUNT_NUMBER: string   = "012345678912";
  const VALID_ZIP_LENGTH: number            = 10;
  const VALID_ACCOUNT_NUMBER_LENGTH: number = 12;
  const VALID_TRANSIT_NUMBER = "54236";
  const VALID_INSTITUTION_ID = "111";
  const INSTITUTION_ID_INVALID_EFT_FIELDS = "211";
  const INSTITUTION_ID_INVALID_BILLING_ADDRESS = "311";
  const INSTITUTION_ID_INVALID_EFT_AND_BILLING_ADDRESS_FIELDS = "411";
  const ROUTING_NUMBER_INVALID_ACH_FIELD = "222222222";
  const ROUTING_NUMBER_VALID_ACH_FIELD = "111111111";

  let configuration: any;
  let page: AtlasCheckoutPage;

  let flowControlSuccess: any = {
    event: "FlowControlSuccess"
  };

  let flowControlFailure: any = {
    event: "FlowControlFailure"
  };

  beforeAll(() => {
    browser.driver.getCapabilities().then(function(caps: any) {
      if ("MAC" || "WINDOWS" === caps.get("platform")) {
        browser.waitForAngularEnabled(false);
      }
    });
  });

  beforeEach(() => {
    configuration = {
      event: "Configuration",
      message: {
        apiKey: "API KEY",
        options: {
          amount: "1000",
          currency: "CAD",
          companyName: "Overlanders shop",
          holderName: "John Smith",
          environmentUrl: "http://localhost:3000/",
          preferredPaymentMethod: "directdebit",
          billingAddress: {
            city: "Pernik",
            zip: "2300",
            street: "Ivan Rilski",
            country: "CA"
          }
        }
      },
      replyEvent: "reply-guid"
    };
    page = openCheckout(configuration);
  });

  it("should contain all input fields of the direct debit component", () => {
    page.getDirectDebitStreetElement().isPresent().then((value: boolean) => {
      expect(value).toBeTruthy();
    });
    page.getDirectDebitZipElement().isPresent().then((value: boolean) => {
      expect(value).toBeTruthy();
    });
    page.getDirectDebitCountryElement().isPresent().then((value: boolean) => {
      expect(value).toBeTruthy();
    });
    page.getDirectDebitCityElement().isPresent().then((value: boolean) => {
      expect(value).toBeTruthy();
    });
    page.clickPayButton();
    page.getDirectDebitAccountNumberElement().isPresent().then((value: boolean) => {
      expect(value).toBeTruthy();
    });
    page.getDirectDebitNameElement().isPresent().then((value: boolean) => {
      expect(value).toBeTruthy();
    });
    page.getDirectDebitInstitutionIdElement().isPresent().then((value: boolean) => {
      expect(value).toBeTruthy();
    });
    page.getDirectDebitTransitNumberElement().isPresent().then((value: boolean) => {
      expect(value).toBeTruthy();
    });
  });

  it("should correctly display app configuration", () => {
    page.getDirectDebitStreetElement().getAttribute("value").then((value: string) => {
      expect(value).toEqual("Ivan Rilski");
    });
    page.getDirectDebitCityElement().getAttribute("value").then((value: string) => {
      expect(value).toEqual("Pernik");
    });
    page.getDirectDebitZipElement().getAttribute("value").then((value: string) => {
      expect(value).toEqual("2300");
    });
    page.getPaymentButtonLabel().then((value: string) => {
      expect(value).toEqual("NEXT: Account Details");
    });
  });

  it("should open direct debit without billing address supplied", () => {
    configuration.message.options.billingAddress = undefined;
    page = openCheckout(configuration);
    page.getDirectDebitStreetElement().getAttribute("value").then((value: string) => {
      expect(value).toEqual("");
    });
  });

  it("should allow inserting text at beginning of the configured fields [PSP-8024]", () => {
    skipBrowsersNotSupportingSendKeys(() => {
      const startToken = "66KKaa";

      page.getDirectDebitStreetElement().sendKeys(protractor.Key.HOME, startToken);
      page.getDirectDebitCityElement().sendKeys(protractor.Key.HOME, startToken);
      page.getDirectDebitZipElement().sendKeys(protractor.Key.HOME, startToken);

      page.getDirectDebitStreetElement().getAttribute("value").then((value: string) => {
        expect(value).toEqual(startToken + "Ivan Rilski");
      });
      page.getDirectDebitCityElement().getAttribute("value").then((value: string) => {
        expect(value).toEqual(startToken + "Pernik");
      });
      page.getDirectDebitZipElement().getAttribute("value").then((value: string) => {
        expect(value).toEqual(startToken + "2300");
      });
    });
  });

  it("should restrict keys for reached maximal length of alpha-numerical input", () => {
    skipBrowsersNotSupportingSendKeys(() => {
      page.getDirectDebitZipElement().click().then(() => {
        page.getDirectDebitZipElement().sendKeys(INVALID_ZIP);
      });
      page.getDirectDebitZipElement().getAttribute("value").then((value: string) => {
        expect(value.length).toEqual(VALID_ZIP_LENGTH);
        expect(value).toEqual(VALID_ZIP);
      });
    });
  });

  it("should restrict non numerical keys and length of numerical input", () => {
    skipBrowsersNotSupportingSendKeys(() => {
      page.clickPayButton();
      waitToBeClickable(page.getDirectDebitAccountNumberElement());
      page.getDirectDebitAccountNumberElement().sendKeys(INVALID_ACCOUNT_NUMBER);
      page.getDirectDebitAccountNumberElement().getAttribute("value").then((value: string) => {
        expect(value.length).toEqual(VALID_ACCOUNT_NUMBER_LENGTH);
        expect(value).toEqual(VALID_ACCOUNT_NUMBER);
      });
    });
  });

  it("should show success page on correct direct debit data and pay button click", () => {
    page.clickPayButton();
    enterDirectDebitEftData();
    page.clickPayButton();
    simulateCommunication(flowControlSuccess);
    expectToContain(page.getResultLabelElement(), "Payment Successful");
    expectToContain(page.getResultPaymentInfoElement(), "CAD 10.00");
    expect(page.getPaymentResultDetailsText()).toEqual("You've successfully authorized Direct Debit transactions for" +
      " CAD 10.00 from your account ending ********8912");
  });

  it("should show failure page on correct direct debit data and pay button click", () => {
    page.clickPayButton();
    enterDirectDebitEftData();
    page.clickPayButton();
    simulateCommunication(flowControlFailure);
    expectToContain(page.getResultLabelElement(), "Something Went Wrong");
  });

  it("should not navigate to eft account fields screen if billing address fields are not valid", () => {
    configuration.message.options.billingAddress.street = "";
    openCheckout(configuration);
    expect(page.getDirectDebitStreetElement().getAttribute("class")).toContain("ng-invalid");
    expect(page.getDirectDebitCityElement().getAttribute("class")).toContain("ng-valid");
    expect(page.getDirectDebitZipElement().getAttribute("class")).toContain("ng-valid");
    page.clickPayButton();
    expect(page.getDirectDebitAccountNumberElement().isPresent()).toBeFalsy();
    expect(page.getDirectDebitInstitutionIdElement().isPresent()).toBeFalsy();
    expect(page.getDirectDebitTransitNumberElement().isPresent()).toBeFalsy();
  });

  it("should not process with tokenization if eft account fields are not valid", () => {
    page.clickPayButton();
    expect(page.getDirectDebitAccountNumberElement().getAttribute("class")).toContain("ng-invalid");
    expect(page.getDirectDebitInstitutionIdElement().getAttribute("class")).toContain("ng-invalid");
    expect(page.getDirectDebitTransitNumberElement().getAttribute("class")).toContain("ng-invalid");
    page.clickPayButton();
    expect(page.getModalElement().getAttribute("class")).not.toMatch("pending");
  });

  it("should set account number as invalid field when error for invalid account number is return from BE", () => {
    page.clickPayButton();
    enterDirectDebitEftData(INSTITUTION_ID_INVALID_EFT_FIELDS);
    waitForClassToBePresent(page.getDirectDebitAccountNumberElement(), "ng-valid", "Account number is not valid");
    page.clickPayButton();
    waitForClassToBePresent(page.getDirectDebitAccountNumberElement(), "ng-invalid", "Account number is not invalid");
  });

  it("should set city as invalid field and navigate to billing address screen when error for invalid city " +
     "is return from BE", () => {
    let util = protractor.ExpectedConditions;
    let directDebitCityElement = page.getDirectDebitCityElement();
    expect(directDebitCityElement.getAttribute("class")).toContain("ng-valid");
    page.clickPayButton();
    enterDirectDebitEftData(INSTITUTION_ID_INVALID_BILLING_ADDRESS);
    page.clickPayButton();
    browser.wait(util.presenceOf(directDebitCityElement), 2000, "City element is not present").then(() => {
      waitForClassToBePresent(directDebitCityElement, "ng-invalid", "City is not invalid");
    });
  });

  it("should set city, zip, account number as invalid fields and navigate to billing address screen when error for " +
    "invalid fields is return from BE", () => {
    let util = protractor.ExpectedConditions;
    let directDebitCityElement = page.getDirectDebitCityElement();
    let directDebitZipElement = page.getDirectDebitZipElement();
    expect(directDebitCityElement.getAttribute("class")).toContain("ng-valid");
    expect(directDebitZipElement.getAttribute("class")).toContain("ng-valid");
    page.clickPayButton();
    enterDirectDebitEftData(INSTITUTION_ID_INVALID_EFT_AND_BILLING_ADDRESS_FIELDS);
    waitForClassToBePresent(page.getDirectDebitAccountNumberElement(), "ng-valid", "Account number is not valid");
    page.clickPayButton();
    browser.wait(util.visibilityOf(directDebitCityElement), 2000, "City element is not present").then(() => {
      waitForClassToBePresent(directDebitCityElement, "ng-invalid", "City is not invalid");
      waitForClassToBePresent(directDebitZipElement, "ng-invalid", "Zip is not invalid");
      directDebitZipElement.sendKeys("123");
      directDebitCityElement.sendKeys("123");
      page.clickPayButton();
      waitForClassToBePresent(page.getDirectDebitAccountNumberElement(), "ng-invalid", "Account number is not invalid");
    });
  });

  it("should set country field depending on the currency passed on the setup and disregard supplied billing address" +
      " if country does not match the selected DD schemes", () => {
    configuration.message.options.billingAddress.country = "US";
    openCheckout(configuration);
    page.getDirectDebitCountryElement().getAttribute("value").then((value: string) => {
      expect(value).toEqual("Canada");
    });
    page.getDirectDebitStreetElement().getAttribute("value").then((value: string) => {
      expect(value).toEqual("");
    });
    page.getDirectDebitCityElement().getAttribute("value").then((value: string) => {
      expect(value).toEqual("");
    });
    page.getDirectDebitZipElement().getAttribute("value").then((value: string) => {
      expect(value).toEqual("");
    });
  });

  it("should contain all input fields for direct debit ach screen", () => {
    loadAchConfiguration();
    page.clickPayButton();
    page.getDirectDebitAccountNumberElement().isPresent().then((value: boolean) => {
      expect(value).toBeTruthy();
    });
    page.getDirectDebitNameElement().isPresent().then((value: boolean) => {
      expect(value).toBeTruthy();
    });
    page.getDirectDebitRoutingNumberElement().isPresent().then((value: boolean) => {
      expect(value).toBeTruthy();
    });
    page.getDirectDebitAccountTypeElement().isPresent().then((value: boolean) => {
      expect(value).toBeTruthy();
    });
  });

  it("should select first option from AccountType dropdown for direct debit ach screen", () => {
    loadAchConfiguration();
    page.clickPayButton();
    browser.wait(protractor.ExpectedConditions.elementToBeClickable(page.getDirectDebitAccountTypeElement()), 3000);
    page.clickDirectDebitAccountTypeElement();
    page.clickDirectDebitAccountTypeFirstOption();
    expect(page.getAccountType()).toBe("Checking");
  });

  it("should not process with tokenization if ach account fields are not valid", () => {
    loadAchConfiguration();

    page.clickPayButton();

    waitToBeClickable(page.getDirectDebitAccountNumberElement());
    page.getDirectDebitAccountNumberElement().sendKeys("12");
    waitToBeClickable(page.getDirectDebitRoutingNumberElement());
    page.getDirectDebitRoutingNumberElement().sendKeys("12");

    expect(page.getDirectDebitAccountNumberElement().getAttribute("class")).toContain("ng-invalid");
    expect(page.getDirectDebitRoutingNumberElement().getAttribute("class")).toContain("ng-invalid");

    page.clickPayButton();

    expect(page.getModalElement().getAttribute("class")).not.toMatch("pending");
  });

  it("should set routing number as invalid field when error for invalid routing number is return from BE", () => {
    loadAchConfiguration();
    page.clickPayButton();
    browser.wait(protractor.ExpectedConditions.elementToBeClickable(page.getDirectDebitAccountTypeElement()), 3000);
    page.clickDirectDebitAccountTypeElement();
    page.clickDirectDebitAccountTypeFirstOption();
    enterDirectDebitAchData(ROUTING_NUMBER_INVALID_ACH_FIELD);
    waitForClassToBePresent(page.getDirectDebitRoutingNumberElement(), "ng-valid", "Routing number is not valid");
    page.clickPayButton();
    waitForClassToBePresent(page.getDirectDebitRoutingNumberElement(), "ng-invalid", "Routing number is not invalid");
  });

  it("[ACH] should set 'pending' class to modal and disable selection of input fields after pay button click", () => {
    loadAchConfiguration();
    page.clickPayButton();
    expect(page.getModalElement().getAttribute("class")).not.toMatch("pending");
    expect(page.getDirectDebitNameElement().getAttribute("readOnly")).not.toEqual("true");
    expect(page.getDirectDebitAccountNumberElement().getAttribute("readOnly")).not.toEqual("true");
    expect(page.getDirectDebitRoutingNumberElement().getAttribute("readOnly")).not.toEqual("true");
    expect(page.getDirectDebitAccountTypeElement().getAttribute("disabled")).not.toEqual("true");
    expect(page.getDirectDebitNameElement().getAttribute("tabIndex")).not.toEqual("-1");
    expect(page.getDirectDebitAccountNumberElement().getAttribute("tabIndex")).not.toEqual("-1");
    expect(page.getDirectDebitRoutingNumberElement().getAttribute("tabIndex")).not.toEqual("-1");
    expect(page.getDirectDebitAccountTypeElement().getAttribute("tabIndex")).not.toEqual("-1");
    enterDirectDebitAchData();
    browser.wait(protractor.ExpectedConditions.elementToBeClickable(page.getDirectDebitAccountTypeElement()), 3000);
    page.clickDirectDebitAccountTypeElement();
    page.clickDirectDebitAccountTypeFirstOption();
    page.clickPayButton();
    expect(page.getModalElement().getAttribute("class")).toMatch("pending");
    expect(page.getDirectDebitNameElement().getAttribute("readOnly"));
    expect(page.getDirectDebitAccountNumberElement().getAttribute("readOnly"));
    expect(page.getDirectDebitRoutingNumberElement().getAttribute("readOnly"));
    expect(page.getDirectDebitAccountTypeElement().getAttribute("disabled"));
    expect(page.getDirectDebitNameElement().getAttribute("tabIndex")).toEqual("-1");
    expect(page.getDirectDebitAccountNumberElement().getAttribute("tabIndex")).toEqual("-1");
    expect(page.getDirectDebitRoutingNumberElement().getAttribute("tabIndex")).toEqual("-1");
    expect(page.getDirectDebitAccountTypeElement().getAttribute("tabIndex")).toEqual("-1");
  });

  it("[ACH] should allow inserting text at beginning of holder name [PSP-8024]", () => {
    skipBrowsersNotSupportingSendKeys(() => {
      loadAchConfiguration();

      waitForPresence(page.getPaymentButton());
      page.clickPayButton();

      const startToken = "66KKaa";

      waitToBeClickable(page.getDirectDebitNameElement());
      page.getDirectDebitNameElement().sendKeys(protractor.Key.HOME, startToken);
      page.getDirectDebitNameElement().getAttribute("value").then((value: string) => {
        expect(value).toEqual(startToken + "John Smith");
      });

    });
  });

  it("[EFT] should set 'pending' class to modal and disable selection of input fields after pay button click", () => {
    page.clickPayButton();
    expect(page.getModalElement().getAttribute("class")).not.toMatch("pending");
    expect(page.getDirectDebitNameElement().getAttribute("readOnly")).not.toEqual("true");
    expect(page.getDirectDebitAccountNumberElement().getAttribute("readOnly")).not.toEqual("true");
    expect(page.getDirectDebitTransitNumberElement().getAttribute("readOnly")).not.toEqual("true");
    expect(page.getDirectDebitInstitutionIdElement().getAttribute("readOnly")).not.toEqual("true");
    expect(page.getDirectDebitNameElement().getAttribute("tabIndex")).not.toEqual("-1");
    expect(page.getDirectDebitAccountNumberElement().getAttribute("tabIndex")).not.toEqual("-1");
    expect(page.getDirectDebitTransitNumberElement().getAttribute("tabIndex")).not.toEqual("-1");
    expect(page.getDirectDebitInstitutionIdElement().getAttribute("tabIndex")).not.toEqual("-1");
    enterDirectDebitEftData();
    page.clickPayButton();
    expect(page.getModalElement().getAttribute("class")).toMatch("pending");
    expect(page.getDirectDebitNameElement().getAttribute("readOnly"));
    expect(page.getDirectDebitAccountNumberElement().getAttribute("readOnly"));
    expect(page.getDirectDebitTransitNumberElement().getAttribute("readOnly"));
    expect(page.getDirectDebitInstitutionIdElement().getAttribute("disabled"));
    expect(page.getDirectDebitNameElement().getAttribute("tabIndex")).toEqual("-1");
    expect(page.getDirectDebitAccountNumberElement().getAttribute("tabIndex")).toEqual("-1");
    expect(page.getDirectDebitTransitNumberElement().getAttribute("tabIndex")).toEqual("-1");
    expect(page.getDirectDebitInstitutionIdElement().getAttribute("tabIndex")).toEqual("-1");
  });

  function enterDirectDebitEftData(institutionId: string = VALID_INSTITUTION_ID): void {
    page.accountNumber(VALID_ACCOUNT_NUMBER);
    page.institutionId(institutionId);
    page.transitNumber(VALID_TRANSIT_NUMBER);
  }

  function enterDirectDebitAchData(routingNumber: string = ROUTING_NUMBER_VALID_ACH_FIELD): void {
    page.accountNumber(VALID_ACCOUNT_NUMBER);
    page.routingNumber(routingNumber);
  }

  function waitForClassToBePresent(element: ElementFinder, className: string, message: string) {
    browser.wait(() => {
      return element.getAttribute("class").then((value: string) => {
        return value.indexOf(className) !== -1;
      });
    }, 2000, message);
  }

  function loadAchConfiguration(): void {
    configuration.message.options.currency = "USD";
    configuration.message.options.billingAddress.country = "US";
    openCheckout(configuration, true);
  }

  function skipBrowsersNotSupportingSendKeys(runTest: () => void): void {
    browser.getCapabilities().then((capabilities: any) => {
      let browserName = capabilities.get("browserName");
      let browserVersion = <string>capabilities.get("version");
      console.log(browserName);
      console.log(browserVersion);

      if (supportedBrowser(browserName.toLowerCase(), browserVersion)) {
        runTest();
      }
    });
  }

  function supportedBrowser(browserName: string, browserVersion: string) {
    let unsupportedBrowser = (
      (browserName === "safari")
      || (browserName === "internet explorer" && (browserVersion === "9" || browserVersion === "10"))
    );

    return !unsupportedBrowser;
  }

});

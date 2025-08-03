import { browser, protractor } from "protractor";
import { openCheckout } from "../e2e-util";
import { PaypalPage } from "./paypal.po";

describe("PayPal component", () => {

  let configuration: any;
  let paypalPage: PaypalPage;

  beforeAll(() => {
    browser.driver.getCapabilities().then((caps: any) => {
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
          currency: "EUR",
          companyName: "Overlanders shop",
          holderName: "John Smith",
          environmentUrl: "http://localhost:3000/",
          preferredPaymentMethod: "paypal",
          billingAddress: {
            city: "Pernik",
            zip: "2300",
            street: "Ivan Rilski",
            country: "US"
          }
        }
      },
      replyEvent: "reply-guid"
    };
    openCheckout(configuration);
    paypalPage = new PaypalPage();
  });

  it("should render paypal button", () => {
    skipUnsupportedIE(() => {
      expect(paypalPage.paypalPlaceholder.isPresent()).toBeTruthy();

      let conditions = protractor.ExpectedConditions;
      browser.wait(conditions.visibilityOf(paypalPage.paypalDiv), 3000, "No result.")
        .then(() => {
          expect(paypalPage.paypalDiv.isPresent()).toBeTruthy();
        });
    });
  });

  function skipUnsupportedIE(runTest: () => void): void {
    browser.getCapabilities().then((capabilities: any) => {
      let browserName = capabilities.get("browserName");
      let browserVersion = <string>capabilities.get("version");

      if (supportedIE(browserName, browserVersion)) {
        runTest();
      }
    });
  }

  function supportedIE (browserName: string, browserVersion: string): boolean {
    return !((browserName.toLowerCase() === "internet explorer"
      && (browserVersion === "9" || browserVersion === "10")));
  }

});

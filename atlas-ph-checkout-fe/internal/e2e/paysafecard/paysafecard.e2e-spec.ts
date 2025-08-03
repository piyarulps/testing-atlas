import { browser, protractor } from "protractor";
import { AtlasCheckoutPage } from "../app.po";
import { expectOneBrowserTab, expectToContain, openCheckout, simulateCommunication } from "../e2e-util";
import { PaysafecardPage } from "./paysafe.po";


describe("Paysafecard component", () => {

  let configuration: any;
  let checkoutPage: AtlasCheckoutPage;
  let paysafecardPage: PaysafecardPage;

  let flowControlSuccess: any = {
    event: "FlowControlSuccess"
  };

  beforeAll(() => {
    browser.driver.getCapabilities().then(function (caps: any) {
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
          currency: "USD",
          companyName: "Overlanders shop",
          holderName: "John Smith",
          environmentUrl: "http://localhost:3000/",
          preferredPaymentMethod: "paysafecard",
          paymentMethodDetails: {
            paysafecard: { consumerId: "merchantclientid5HzDvoZSodKDJ7X7VQ" },
          },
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
    checkoutPage = openCheckout(configuration);
    paysafecardPage = new PaysafecardPage();
  });

  it("should make a payment", () => {
    expect(paysafecardPage.paysafecardText.isPresent()).toBeTruthy();

    checkoutPage.clickPayButton().then(function () {
      simulateCommunication(flowControlSuccess);
    });

    let conditions = protractor.ExpectedConditions;
    browser.wait(conditions.visibilityOf(checkoutPage.getResultLabelElement()), 3000, "No result.")
      .then(function () {
        expectToContain(checkoutPage.getResultLabelElement(), "Payment Successful");
      })
      .then(function () {
        expectOneBrowserTab();
      });
  });

});

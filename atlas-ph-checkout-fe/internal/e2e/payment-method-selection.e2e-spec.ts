import { browser, protractor } from "protractor";
import { AtlasCheckoutPage } from "./app.po";
import { openCheckout, simulateCommunication } from "./e2e-util";

describe("Payment method selection component", () => {

  let configuration: any;
  let page: AtlasCheckoutPage;

  let flowControlSuccess: any = {
    event: "FlowControlSuccess"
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
          currency: "USD",
          companyName: "Overlanders shop",
          holderName: "John Smith",
          environmentUrl: "http://localhost:3000/",
          billingAddress: {
            city: "Pernik",
            zip: "2300",
            street: "Ivan Rilski",
          }
        }
      },
      replyEvent: "reply-guid"
    };
  });

  it("should navigate to first payment method when preferred payment method is not provided", () => {
    page = openCheckout(configuration);
    expect(page.getPaymentMethodSelectionElement().isPresent())
      .toBeTruthy("Payment method selection is not present");
    expect(page.getCardsFormElement().isPresent())
      .toBeTruthy("Cards form is not present");
    expect(page.getDirectDebitFormElement().isPresent())
      .toBeFalsy("Direct debit form is present");
  });

  it("should navigate to preferred payment method", () => {
    configuration.message.options.preferredPaymentMethod = "directdebit";

    page = openCheckout(configuration);

    expect(page.getPaymentMethodSelectionElement().isPresent())
      .toBeTruthy("Payment method selection is not present");
    expect(page.getDirectDebitFormElement().isPresent())
      .toBeTruthy("Direct debit form is not present");
    expect(page.getCardsFormElement().isPresent())
      .toBeFalsy("Cards form is present");
  });

  it("should navigate from cards to directdebit payment method", () => {
    page = openCheckout(configuration);
    let InkBarLeftPositionBeforeNavigation = page.getInkBarLeftPosition();

    expect(page.getPaymentMethodSelectionElement().isPresent())
      .toBeTruthy("Payment method selection is not present");
    expect(page.getCardsFormElement().isPresent())
      .toBeTruthy("Cards form is not present");
    expect(page.getDirectDebitFormElement().isPresent())
      .toBeFalsy("Direct debit form is present");

    page.getDirectDebitSelectionTabElement().click();

    let util = protractor.ExpectedConditions;
    browser.wait(util.presenceOf(page.getDirectDebitFormElement()), 500, "Direct debit form is not present");
    browser.wait(util.stalenessOf(page.getCardsFormElement()), 500, "Cards form is present");
    expect(InkBarLeftPositionBeforeNavigation).not.toEqual(page.getInkBarLeftPosition());
  });

  it("should hide payment method selection on success result page", () => {
    page = openCheckout(configuration);

    expect(page.getPaymentMethodSelectionElement().isDisplayed())
      .toBeTruthy("Payment method selection is not present");

    simulateCommunication(flowControlSuccess);

    let paymentSelectionElement = page.getPaymentSelectionElement();

    browser.wait(protractor.ExpectedConditions.stalenessOf(paymentSelectionElement), 500,
      "Payment selection element is still present.");
  });

  it("should show the provided payment methods in correct order", () => {
    configuration.message.options.displayPaymentMethods = ["interac", "directdebit"];

    page = openCheckout(configuration);

    let allPaymentTabElements = page.getAllPaymentTabElements();
    expect(allPaymentTabElements.count()).toEqual(2);
    expect(allPaymentTabElements.get(0).getAttribute("class")).toEqual("payment-tab interac");
    expect(allPaymentTabElements.get(1).getAttribute("class")).toEqual("payment-tab directdebit");
  });
});

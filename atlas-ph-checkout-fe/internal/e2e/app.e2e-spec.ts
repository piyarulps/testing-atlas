import { browser, protractor } from "protractor";
import { AtlasCheckoutPage } from "./app.po";
import { expectToContain, openCheckout, simulateCommunication, waitForPresence, waitToBeClickable } from "./e2e-util";

const CARD_SUCCESSFUL = "4111111111111111";
const CARD_AUTHENTICATION_ERROR_9040 = "4111111111111112";
const CARD_EXPIRY_VALID = "1118";

const CVV_SUCCESSFUL_TOKEN = "111";
const CVV_SUCCESSFUL_3DS = "211";
const CVV_FAILED_AUTHORIZATION = "311";

const FIELD_VALIDATION_TEST_DATA = [
  {
    classState: "cards-form-valid",
    cardNumber: CARD_SUCCESSFUL, cvv: CVV_SUCCESSFUL_TOKEN, cardExpiry: CARD_EXPIRY_VALID, state: "valid"
  },
  {
    classState: "cards-form-invalid",
    cardNumber: "41111", cvv: "dd", cardExpiry: "0000", state: "invalid"
  }
];

describe("atlas-checkout App", () => {
  let page: AtlasCheckoutPage;
  let configuration: any;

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
          currency: "USD",
          companyName: "Overlanders shop",
          holderName: "John Smith",
          environmentUrl: "http://localhost:3000/",
          preferredPaymentMethod: "cards"
        }
      },
      replyEvent: "reply-guid"
    };
    page = openCheckout(configuration, true);
  });

  afterEach(() => {
    // browser.manage().logs().get("browser").then(function(browserLog) {
    //   console.log("log: " + require("util").inspect(browserLog));
    // });
  });

  it("should show tooltip on 'cvv' icon click and remove it on tooltip close button click ", () => {
    let util = protractor.ExpectedConditions;
    let cardCvvTooltipElement = page.getCardsCvvTooltipElement();
    let cardCloseCvvTooltipButtonElement = page.getCardsCloseCvvTooltipButtonElement();
    expect(cardCvvTooltipElement.isPresent()).toBeFalsy();
    page.clickCvvIcon();
    browser.wait(util.presenceOf(cardCvvTooltipElement), 3000, "Card cvv tooltip is not present");
    browser.wait(util.presenceOf(cardCloseCvvTooltipButtonElement), 3000, "Card close cvv tooltip is not present");
    page.clickCloseCvvTooltipButton();
    browser.wait(util.stalenessOf(cardCvvTooltipElement), 3000, "Card cvv tooltip is not closed");
  });

  it("should focus 'CardNumber' input element when label is clicked", () => {
    page.clickCardsNumberLabelElement();
    expect(page.getCardsCardElement().getAttribute("id"))
      .toEqual(browser.driver.switchTo().activeElement().getAttribute("id"));
  });

  it("should correctly display app configuration", () => {
    expectToContain(page.getCompanyName(), configuration.message.options.companyName);
    expect(page.getHolderName()).toEqual(configuration.message.options.holderName);
    expect(page.getAmount()).toEqual("$10.00");
    expect(page.getCurrency()).toEqual("");
    expect(page.getMerchantLogo()).toContain("atlas-logo.svg");
  });

  it("should set merchant logo", () => {
    configuration.message.options.imageUrl = "./assets/images/merchant-logo.png";
    openCheckout(configuration);
    expect(page.getMerchantLogo()).toContain("/assets/images/merchant-logo.png");
  });

  it("should show success page on correct card data and pay button click", () => {
    enterCardData(page, CARD_SUCCESSFUL);
    page.clickPayButton();
    simulateCommunication(flowControlSuccess);
    expectToContain(page.getResultLabelElement(), "Payment Successful");
    expectToContain(page.getResultPaymentInfoElement(), "$10.00");
    expect(page.getPaymentResultDetailsText()).toEqual("$10.00 was charged to **** **** **** 1111 VISA");
  });

  it("should set 'pending' class to modal and disable selection of input fields after pay button click", () => {
    expect(page.getModalElement().getAttribute("class")).not.toMatch("pending");
    expect(page.getCardsCvvElement().getAttribute("readOnly")).not.toEqual("true");
    expect(page.getCardsCardElement().getAttribute("readOnly")).not.toEqual("true");
    expect(page.getCardsNameElement().getAttribute("readOnly")).not.toEqual("true");
    expect(page.getCardsDateElement().getAttribute("readOnly")).not.toEqual("true");
    expect(page.getCardsCvvElement().getAttribute("tabIndex")).not.toEqual("-1");
    expect(page.getCardsCardElement().getAttribute("tabIndex")).not.toEqual("-1");
    expect(page.getCardsNameElement().getAttribute("tabIndex")).not.toEqual("-1");
    expect(page.getCardsDateElement().getAttribute("tabIndex")).not.toEqual("-1");
    enterCardData(page, CARD_SUCCESSFUL);
    page.clickPayButton();
    expect(page.getModalElement().getAttribute("class")).toMatch("pending");
    expect(page.getCardsCvvElement().getAttribute("readOnly")).toEqual("true");
    expect(page.getCardsCardElement().getAttribute("readOnly")).toEqual("true");
    expect(page.getCardsNameElement().getAttribute("readOnly")).toEqual("true");
    expect(page.getCardsDateElement().getAttribute("readOnly")).toEqual("true");
    expect(page.getCardsCvvElement().getAttribute("tabIndex")).toEqual("-1");
    expect(page.getCardsCardElement().getAttribute("tabIndex")).toEqual("-1");
    expect(page.getCardsNameElement().getAttribute("tabIndex")).toEqual("-1");
    expect(page.getCardsDateElement().getAttribute("tabIndex")).toEqual("-1");
  });

  it("should loose focus of clicked pay button", () => {
    skipUnsupportedBrowser(() => {
      enterCardData(page, CARD_SUCCESSFUL);

      browser.executeScript("return document.activeElement.id").then((firsId) => {
        expect(page.getPaymentButton().getAttribute("id")).not.toEqual(firsId);

        page.clickPayButton().then(() => {
          browser.executeScript("return document.activeElement.id").then((secondId) => {
            expect(page.getPaymentButton().getAttribute("id")).not.toEqual(secondId);
          });
        });

      });
    }, supportedFirefox);
  });

  it("should show failure page on correct card data and pay button click", () => {
    enterCardData(page, CARD_SUCCESSFUL);
    page.clickPayButton();
    simulateCommunication(flowControlFailure);
    expectToContain(page.getResultLabelElement(), "Something Went Wrong");
  });

  it("should correctly use passed locale as a language", () => {
    configuration.message.options.locale = "fr_CA";
    openCheckout(configuration);
    expect(page.getCardHolderNamePlaceholderText()).toEqual("Nom sur la carte");
    enterCardData(page, CARD_SUCCESSFUL);
    page.clickPayButton();
    simulateCommunication(flowControlSuccess);
    expectToContain(page.getResultLabelElement(), "Paiement complété");
  });

  it("should remove modal window on close button click", () => {
    skipUnsupportedBrowser(() => {
      expect(page.getModalElement().isPresent()).toBeTruthy();

      waitToBeClickable(page.getPaymentButton());
      page.clickCloseButton().then(() => {
        browser.driver.wait(protractor.ExpectedConditions.invisibilityOf(page.getModalElement()), 1500);
      });
    }, supportedIE);
  });

  it("should result with payment token on successful 3ds payment", () => {
    createElementOnMessageEvent().then(() => {
      enterCardData(page, CARD_SUCCESSFUL, CVV_SUCCESSFUL_3DS);

      waitForPresence(page.getPaymentButton());
      page.clickPayButton();

      let paymentTokenContainer = page.getPaymentToken();
      browser.wait(protractor.ExpectedConditions.presenceOf(paymentTokenContainer), 3000);
      paymentTokenContainer.getText().then(function (data: any) {
        let paymentResult = JSON.parse(data);
        expect(paymentResult.message).toEqual({ error: null, token: "XC8W5eCPd0YdOSGZ", paymentMethod: "Cards" });
        expect(paymentResult.event).toEqual("TokenizationResult");
      });
    });
  });

  it("should show failure screen for communication error", () => {
    enterCardData(page, CARD_SUCCESSFUL, CVV_FAILED_AUTHORIZATION);
    page.clickPayButton().then(() => {
      expectToContain(page.getResultLabelElement(), "Something Went Wrong");
      expectToContain(page.getResultPaymentNote(),
        "Connection problem detected. Please check your network connection and try again.");
    });
  });

  it("should show failure screen for 3DS error", () => {
    enterCardData(page, CARD_AUTHENTICATION_ERROR_9040, CVV_SUCCESSFUL_3DS);
    page.clickPayButton().then(() => {
      expectToContain(page.getResultLabelElement(), "Something Went Wrong");
      let secureText: string = "3D Secure authentication failed.";
      secureText += " Please try again with the same card or another payment instrument.";
      expectToContain(page.getResultPaymentNote(), secureText);
    });
  });

  it("should set button color", () => {
    configuration.message.options.buttonColor = "#eeeeee";
    openCheckout(configuration);
    expect(["rgba(238, 238, 238, 1)", "rgb(238, 238, 238)"]).toContain(page.getPaymentButtonBackgroundColor());
  });

  it("should have independent holder name for direct-debit and credit", () => {
    configuration.message.options.billingAddress = {
      city: "Pernik",
      zip: "2300",
      street: "Ivan Rilski",
      country: "US"
    };
    openCheckout(configuration, true);

    const TEST_HOLDER_NAME = "DD BillingName";
    let creditHolderName = page.getHolderName();

    waitToBeClickable(page.getDirectDebitSelectionTabElement());
    page.getDirectDebitSelectionTabElement().click();

    page.clickPayButton();

    waitToBeClickable(page.getDirectDebitNameElement());
    page.getDirectDebitNameElement().sendKeys(TEST_HOLDER_NAME);

    waitToBeClickable(page.getCardsSelectionTabElement());
    page.getCardsSelectionTabElement().click();

    browser.wait(protractor.ExpectedConditions.presenceOf(page.getHolderNameElement()), 3000);
    expect(page.getHolderName()).toEqual(creditHolderName);
  });

  for (let field of FIELD_VALIDATION_TEST_DATA) {
    it(`should result in ${field.state} checkout fields`, () => {
      enterCardData(page, field.cardNumber, field.cvv, field.cardExpiry);
      expect(page.getCardNumberClass()).toContain(field.classState);
      expect(page.getCvvClass()).toContain(field.classState);
      expect(page.getExpiryDateClass()).toContain(field.classState);
    });
  }

  function enterCardData(checkoutPage: AtlasCheckoutPage,
                         cardNumber: string,
                         cvv: string = CVV_SUCCESSFUL_TOKEN,
                         expiryDate: string = CARD_EXPIRY_VALID): void {
    checkoutPage.cardNumber(cardNumber);
    checkoutPage.expiryDate(expiryDate);
    checkoutPage.cvv(cvv);
  }

  function createElementOnMessageEvent(): Promise<any> {
    return Promise.resolve(browser.executeScript(addOnMessageListener));
  }

  function addOnMessageListener(): void {
    window.addEventListener("message", function (ev) {
      if (JSON.parse(ev.data).event === "TokenizationResult") {
        let div = document.getElementById("payment-token");
        if (div) {
          div.innerText = ev.data;
        } else {
          div = document.createElement("div");
          div.id = "payment-token";
          div.innerText = ev.data;
          document.body.appendChild(div);
        }
      }
    });
  }

  function skipUnsupportedBrowser(runTest: () => void,
                                  supportedBrowser: (browserName: string, browserVersion: string) => boolean): void {

    browser.getCapabilities().then((capabilities: any) => {
      let browserName = capabilities.get("browserName");
      let browserVersion = <string>capabilities.get("version");

      if (supportedBrowser(browserName, browserVersion)) {
        console.log("### running: " + browserName);
        runTest();
      } else {
        console.log("### skipping: " + browserName);
      }
    });
  }

  function supportedFirefox (browserName: string): boolean {
    return !((browserName.toLowerCase() === "firefox"));
  }

  function supportedIE (browserName: string, browserVersion: string): boolean {
    return !((browserName.toLowerCase() === "internet explorer" && browserVersion === "9"));
  }

});

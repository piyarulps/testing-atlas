declare var atlas: any;

const API_KEY = "aWRfMTAwMzU3NjY1MF9jdXN0b21lclByb2ZpbGU6Qi1xYTItMC01ODE4YzdkYy0wLTMwMmMwMjE0MmE1NWI5MzlhNz" +
    "Q4MWQ3NDZlZjI1Y2ZmOWRlZDRjY2FhMTJkYzljZTAyMTQxM2M5ZjEwN2FkNDM0NWU3Y2E4NjUyOGQ3M2RkNGUwOWVlM2M4YjRh";
const OPTIONS: any = {
  amount: 500,
  currency: "USD",
  companyName: "Heavy Metal Ltd.",
  environment: {
    url: "http://localhost:9876/",
    assetsUrl: "http://localhost:9876/"
  },
  holderName: "John Smith",
  preferredPaymentMethod: "cards"
};
const OPTIONS_WITH_3DS = JSON.parse(JSON.stringify(OPTIONS));
OPTIONS_WITH_3DS.accounts = {
  CC: 1234567890
};

const EFT_OPTIONS_WITH_BILLING_ADDRESS = JSON.parse(JSON.stringify(OPTIONS));
EFT_OPTIONS_WITH_BILLING_ADDRESS.preferredPaymentMethod = "directdebit";
EFT_OPTIONS_WITH_BILLING_ADDRESS.currency = "CAD";
EFT_OPTIONS_WITH_BILLING_ADDRESS.billingAddress = {
  city: "Varna",
  country: "CA",
  zip: "1000",
  street: "Vesko Marinov N1"
};

const CARD_NUMBER = "4111111111111111";
const CARD_EXPIRY = "1118";
const CVV_VALID = "123";
const CVV_THREE_DS_SUCCESS = "555";
const CVV_NOT_ENROLLED_CARD = "556";
const CVV_ERROR_INVALID_CITY = "905";
const CVV_ERROR_TRANSACTION_DECLINED = "901";

const ACCOUNT_NUMBER_SUCCESS = "800000000001";

const UUID_LENGTH = 36;

describe("Internal", () => {

  afterEach(() => {
    clearHtml();
  });

  it("should result with payment token and payment method when invoked without 3DS details", (done: DoneFn) => {
    atlas.checkout.setup(API_KEY, OPTIONS, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(errorResponse).toBeNull("errorResponse is not null");
      expect(tokenizationResult.token).toEqual(CARD_NUMBER);
      expect(tokenizationResult.paymentMethod).toEqual("Cards");
      done();
    });
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_VALID);
      clickPayNow();
    });
  }, 10000);

  it("should result with payment token and payment method on successful authorization", (done: DoneFn) => {
    atlas.checkout.setup(API_KEY, OPTIONS_WITH_3DS, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(errorResponse).toBeNull("errorResponse is not null");
      expect(tokenizationResult.token).toBe("d33tret4t");
      expect(tokenizationResult.paymentMethod).toEqual("Cards");
      done();
    });
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_THREE_DS_SUCCESS);
      clickPayNow();
    });
  }, 10000);

  it("should result with payment token and payment method when card is not enrolled", (done: DoneFn) => {
    atlas.checkout.setup(API_KEY, OPTIONS_WITH_3DS, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(errorResponse).toBeNull("errorResponse is not null");
      expect(tokenizationResult.token).toBe(CARD_NUMBER);
      expect(tokenizationResult.paymentMethod).toEqual("Cards");
      done();
    });
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_NOT_ENROLLED_CARD);
      clickPayNow();
    });
  }, 10000);

  it("should result with payment token and payment method when correct direct debit details used", (done: DoneFn) => {
    let transitNumber = "54236";
    let institutionId = "321";
    atlas.checkout.setup(API_KEY, EFT_OPTIONS_WITH_BILLING_ADDRESS,
      (instance: any, errorResponse: any, tokenizationResult: any) => {
        expect(errorResponse).toBeNull("errorResponse is not null");
        expect(tokenizationResult.token).toBe(transitNumber);
        expect(tokenizationResult.paymentMethod).toEqual("DirectDebit");
        done();
    });
    waitForDirectDebitToBePresent(() => {
      clickPayNow();
      enterEFTDetails(ACCOUNT_NUMBER_SUCCESS, transitNumber, institutionId);
      clickPayNow();
    });
  }, 10000);

  it("should result with error when error for invalid BillingAddress is return from CV", (done: DoneFn) => {
    atlas.checkout.setup(API_KEY, OPTIONS, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(tokenizationResult.token).toBeNull("paymentToken is not null");
      expect(errorResponse.code).toBe("9047");
      expect(errorResponse.detailedMessage).toBe("BillingAddress city should be valid city.");
      expect(errorResponse.message).toBe("There was an error (9047), please contact our support.");
      expect(errorResponse.correlationId.length).toEqual(UUID_LENGTH);
      done();
    });
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_ERROR_INVALID_CITY);
      clickPayNow();
    });
  }, 10000);

  it("should result with error when unhandled error is return from CV", (done: DoneFn) => {
    atlas.checkout.setup(API_KEY, OPTIONS, (instance: any, errorResponse: any, tokenizationResult: any) => {
      expect(tokenizationResult.token).toBeNull("paymentToken is not null");
      expect(errorResponse.code).toBe("5021");
      expect(errorResponse.detailedMessage).toBe("Your transaction request has been declined.");
      expect(errorResponse.message).toBe("There was an error (5021), please contact our support.");
      expect(errorResponse.correlationId.length).toEqual(UUID_LENGTH);
      done();
    });
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_ERROR_TRANSACTION_DECLINED);
      clickPayNow();
    });
  }, 10000);

  it("should invoke closeCallback with BeforePayment", (done: DoneFn) => {
    atlas.checkout.setup(API_KEY, OPTIONS, () => {}, (stage: any) => {
      expect(stage).toBe("BeforePayment");
      done();
    });
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_VALID);
      clickClose();
    });
  }, 10000);

  it("should invoke closeCallback with AfterPayment", (done: DoneFn) => {
    atlas.checkout.setup(API_KEY, OPTIONS, (instance: any) => {
      instance.showSuccessScreen();
      clickClose();
    }, (stage: any) => {
      expect(stage).toBe("AfterPayment");
      done();
    });
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_VALID);
      clickPayNow();
    });
  }, 10000);

  it("should invoke closeCallback with DuringPayment", (done: DoneFn) => {
    atlas.checkout.setup(API_KEY, OPTIONS, () => {
      clickClose();
    }, (stage: any) => {
      expect(stage).toBe("DuringPayment");
      done();
    });
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_VALID);
      clickPayNow();
    });
  }, 10000);

  it("should not close checkout after payment", (done: DoneFn) => {
    atlas.checkout.setup(API_KEY, OPTIONS, (instance: any) => {
      expect(instance.isOpen()).toBeTruthy("checkout is closed");
      done();
    });
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_VALID);
      clickPayNow();
    });
  }, 10000);

  it("should close checkout when close function is invoked", (done: DoneFn) => {
    let checkoutInstance: any;
    atlas.checkout.setup(API_KEY, OPTIONS, (instance: any) => {
      checkoutInstance = instance;
      instance.close();
    }, () => {
      expect(checkoutInstance.isOpen()).toBeFalsy("checkout is not closed");
      done();
    });
    waitForCardsToBePresent(() => {
      enterCardDetails(CVV_VALID);
      clickPayNow();
    });
  }, 10000);

  function waitForCardsToBePresent(callback: Function): void {
    waitForExpectedElement("cards-form-name", OPTIONS.holderName, callback);
  }

  function waitForDirectDebitToBePresent(callback: Function): void {
    waitForExpectedElement("street", EFT_OPTIONS_WITH_BILLING_ADDRESS.billingAddress.street, callback);
  }

  function waitForExpectedElement(elementId: string, expectedValue: string, callback: Function): void {
    let intervalHandler = setInterval(() => {
      if (isElementPresent(elementId, expectedValue)) {
        clearInterval(intervalHandler);
        callback();
      }
    }, 50);
  }

  function isElementPresent(elementId: string, expectedValue: string): boolean {
    let element = <HTMLInputElement>getElementById(elementId);
    if (!element) {
      return false;
    }
    return element.value === expectedValue;
  }

  function getElementById(id: string): HTMLElement {
    let checkoutIframe = <HTMLIFrameElement>document.getElementById("atlas-checkout");
    return checkoutIframe && checkoutIframe.contentDocument.getElementById(id);
  }

  function clickPayNow(): void {
    let paymentButton = getElementById("payment-button");
    paymentButton.click();
  }

  function clickClose(): void {
    let closeButton = getElementById("close-button");
    closeButton.click();
  }

  function enterCardDetails(cvv: string,
                            cardNumber: string = CARD_NUMBER,
                            cardExpiry: string = CARD_EXPIRY): void {
    enterInputValue("cards-form-card", cardNumber);
    enterInputValue("cards-form-cvv", cvv);
    enterInputValue("cards-form-date", cardExpiry);
  }

  function enterEFTDetails(accountNumber: string, transitNumber: string, institutionId: string): void {
    enterInputValue("account-number", accountNumber);
    enterInputValue("transit-number", transitNumber);
    enterInputValue("institution-id", institutionId);
  }

  function enterInputValue(inputElementId: string, value: string): void {
    let input = <HTMLInputElement>getElementById(inputElementId);
    input.focus();
    input.value = value;
    let event = <KeyboardEvent>document.createEvent("Event");
    event.initEvent("input", true, false);
    input.dispatchEvent(event);
  }

  function clearHtml(): void {
    /iPad|iPhone|iPod/.test(navigator.userAgent) ? document.documentElement.innerHTML = ""
      : document.body.innerHTML = "";
  }
});

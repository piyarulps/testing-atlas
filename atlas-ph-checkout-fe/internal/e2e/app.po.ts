import { browser, by, element, ElementArrayFinder, ElementFinder, promise } from "protractor";
import { waitToBeClickable } from "./e2e-util";

export class AtlasCheckoutPage {
  navigateTo(): promise.Promise<any> {
    let page = browser.get("/", 2000);
    browser.waitForAngular();
    return page;
  }

  getCompanyName(): ElementFinder {
    return element(by.id("company-name"));
  }

  getHolderNameElement(): ElementFinder {
    return element(by.id("cards-form-name"));
  }

  getHolderName(): promise.Promise<string> {
    return element(by.id("cards-form-name")).getAttribute("value");
  }

  getAccountType(): promise.Promise<string> {
    return element(by.css("[name~=account-type]")).getAttribute("value");
  }

  getCardHolderNamePlaceholderText(): promise.Promise<string> {
    return element(by.id("cards-form-name-container")).element(by.className("cards-form-input-label")).getText();
  }

  getAmount(): promise.Promise<string> {
    return element(by.id("payment-button-amount")).getText();
  }

  getCurrency(): promise.Promise<string> {
    return element(by.id("payment-button-currency")).getText();
  }

  getMerchantLogo(): promise.Promise<string> {
    return element(by.id("merchant-logo")).getCssValue("background-image");
  }

  getPaymentButtonLabel(): promise.Promise<string> {
    return element(by.id("payment-button-label")).getText();
  }

  getPaymentButtonBackgroundColor(): promise.Promise<string> {
    return element(by.id("payment-button")).getCssValue("background-color");
  }

  cardNumber(cardNumber: string): promise.Promise<void> {
    let elementFinder = element(by.id("cards-form-card"));
    waitToBeClickable(elementFinder);
    return elementFinder.sendKeys(cardNumber);
  }

  expiryDate(expiryDate: string): promise.Promise<void> {
    let elementFinder = element(by.id("cards-form-date"));
    waitToBeClickable(elementFinder);
    return elementFinder.sendKeys(expiryDate);
  }

  cvv(cvv: string): promise.Promise<void> {
    let elementFinder = element(by.id("cards-form-cvv"));
    waitToBeClickable(elementFinder);
    return elementFinder.sendKeys(cvv);
  }

  clickPayButton(): promise.Promise<void> {
    let elementFinder = element(by.id("payment-button"));
    waitToBeClickable(elementFinder);
    return elementFinder.click();
  }

  clickDirectDebitTab(): promise.Promise<void> {
    return element(by.id("direct-debit")).click();
  }

  clickCvvIcon(): promise.Promise<void> {
    return element(by.css(".cards-form-cvv-info-icon")).click();
  }

  clickCloseCvvTooltipButton(): promise.Promise<void> {
    return element(by.id("close-cvv-tooltip-button")).click();
  }

  clickCardsNumberLabelElement(): promise.Promise<void> {
    return element(by.css("[for~=cards-form-card]")).click();
  }

  clickCloseButton(): promise.Promise<void> {
    return element(by.id("close-button")).click();
  }

  clickDirectDebitAccountTypeElement(): promise.Promise<void> {
    return element(by.css("[name~=account-type]")).click();
  }

  clickDirectDebitAccountTypeFirstOption(): promise.Promise<void> {
    return element(by.css("[name~=account-type] ~ .items .item:nth-child(1), " +
      "[name~=account-type] option:nth-child(1)")).click();
  }

  getDirectDebitAccountTypeFirstOptionElement(): ElementFinder {
    return element(by.css("[name~=account-type] ~ .items .item:nth-child(1), " +
      "[name~=account-type] option:nth-child(1)"));
  }

  getPaymentSelectionElement(): ElementFinder {
    return element(by.tagName("payment-method-selection"));
  }

  getPaymentButton(): ElementFinder {
    return element(by.id("payment-button"));
  }

  getResultLabelElement(): ElementFinder {
    return element(by.id("payment-result-title"));
  }

  getResultPaymentNote(): ElementFinder {
    return element(by.id("payment-result")).element(by.className("payment-result-note"));
  }

  getResultPaymentInfoElement(): ElementFinder {
    return element(by.id("payment-result")).element(by.className("payment-result-details"))
      .element(by.className("detail-info"));
  }

  getModalElement(): ElementFinder {
    return element(by.id("modal"));
  }

  getPaymentResultDetailsText(): promise.Promise<string> {
    return element(by.id("payment-result")).element(by.className("payment-result-details")).getText()
      .then((text: string) => text.replace(/\s+/g, " ").trim());
  }

  getCardsCvvElement(): ElementFinder {
    return element(by.id("cards-form-cvv"));
  }

  getCardsFormElement(): ElementFinder {
    return element(by.id("cards-form"));
  }

  getCardsCardElement(): ElementFinder {
    return element(by.id("cards-form-card"));
  }

  getDirectDebitFormElement(): ElementFinder {
    return element(by.id("billing-address-form"));
  }

  getDirectDebitStreetElement(): ElementFinder {
    return element(by.id("street"));
  }

  getDirectDebitCountryElement(): ElementFinder {
    return element(by.id("country"));
  }

  getDirectDebitCityElement(): ElementFinder {
    return element(by.id("city"));
  }

  getDirectDebitZipElement(): ElementFinder {
    return element(by.id("zip"));
  }

  getDirectDebitNameElement(): ElementFinder {
    return element(by.id("account-holder-name"));
  }

  getDirectDebitAccountNumberElement(): ElementFinder {
    return element(by.id("account-number"));
  }

  getDirectDebitTransitNumberElement(): ElementFinder {
    return element(by.id("transit-number"));
  }

  getDirectDebitInstitutionIdElement(): ElementFinder {
    return element(by.id("institution-id"));
  }

  getDirectDebitRoutingNumberElement(): ElementFinder {
    return element(by.id("routing-number"));
  }

  getDirectDebitAccountTypeElement(): ElementFinder {
    return element(by.css("[name~=account-type]"));
  }

  accountNumber(accountNumber: string): promise.Promise<void> {
    let elementFinder = element(by.id("account-number"));
    waitToBeClickable(elementFinder);
    return elementFinder.sendKeys(accountNumber);
  }

  transitNumber(transitNumber: string): promise.Promise<void> {
    let elementFinder = element(by.id("transit-number"));
    waitToBeClickable(elementFinder);
    return elementFinder.sendKeys(transitNumber);
  }

  institutionId(institutionId: string): promise.Promise<void> {
    let elementFinder = element(by.id("institution-id"));
    waitToBeClickable(elementFinder);
    return elementFinder.sendKeys(institutionId);
  }

  routingNumber(routingNumber: string): promise.Promise<void> {
    let elementFinder = element(by.id("routing-number"));
    waitToBeClickable(elementFinder);
    return elementFinder.sendKeys(routingNumber);
  }

  getCardsCvvTooltipElement(): ElementFinder {
    return element(by.id("cvv-tooltip"));
  }

  getCardsCloseCvvTooltipButtonElement(): ElementFinder {
    return element(by.id("close-cvv-tooltip-button"));
  }

  getCardsDateElement(): ElementFinder {
    return element(by.id("cards-form-date"));
  }

  getPaymentToken(): ElementFinder {
    return element(by.id("payment-token"));
  }

  getCardsNameElement(): ElementFinder {
    return element(by.id("cards-form-name"));
  }

  getCardNumberClass(): promise.Promise<string> {
    return element(by.id("cards-form-card-container")).getAttribute("class");
  }

  getCvvClass(): promise.Promise<string> {
    return element(by.id("cards-form-cvv-container")).getAttribute("class");
  }

  getExpiryDateClass(): promise.Promise<string> {
    return element(by.id("cards-form-date-container")).getAttribute("class");
  }

  getPaymentMethodSelectionElement(): ElementFinder {
    return element(by.tagName("payment-method-selection"));
  }

  getDirectDebitSelectionTabElement(): ElementFinder {
    return element(by.className("payment-tab directdebit"));
  }

  getCardsSelectionTabElement(): ElementFinder {
    return element(by.className("payment-tab cards"));
  }

  getFirstSelectionTabElement(): ElementFinder {
    return element.all(by.className("payment-tab")).first();
  }

  getAllPaymentTabElements(): ElementArrayFinder {
    return element.all(by.className("payment-tab"));
  }

  getInkBarLeftPosition(): promise.Promise<string> {
    return element(by.id("ink-bar")).getCssValue("left");
  }
}

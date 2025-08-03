import {
  browser, by, element, ElementArrayFinder, ElementFinder, promise,
} from 'protractor';
import { getElementById, waitForPresence, waitToBeClickable } from './e2e-util';

/* eslint-disable no-alert, no-console */
export class PaysafeCheckoutPage {
  navigateTo = async (): promise.Promise<any> => {
    console.debug('Navigating to page.');
    const page: any = await browser.get('/', 5000);
    console.debug('Waiting for angular...');
    await browser.waitForAngularEnabled(false);
    console.debug('Angular has loaded.');
    return page;
  };

  getCompanyName = async (): Promise<ElementFinder> =>
    getElementById('company-name');

  getHolderNameElement = async (): Promise<ElementFinder> =>
    getElementById('cards-form-name');

  getHolderName = async (): promise.Promise<string> => {
    const elementFinder: ElementFinder = await this.getHolderNameElement();
    return elementFinder.getAttribute('value');
  };

  getAccountType = async (): promise.Promise<string> => {
    const elementFinder: ElementFinder = element(by.css('[name~=account-type]'));
    await waitToBeClickable(elementFinder);
    return elementFinder.getAttribute('value');
  };

  getCardHolderNamePlaceholderText = async (): promise.Promise<string> => {
    const inputLabelElement: ElementFinder = await element(by.css('#cards-form-name-container .form-input-label'));
    return inputLabelElement.getAttribute('textContent');
  };

  getOrderTotal = async (): promise.Promise<string> => {
    const elementFinder: ElementFinder = element.all(by.className('order-total')).first();
    await waitForPresence(elementFinder, 'Order total not present.');
    return elementFinder.getAttribute('textContent');
  };

  getOrderTotalElement = async (): Promise<ElementFinder> => {
    const elementFinder: ElementFinder = element.all(by.className('order-total')).first();
    await waitForPresence(elementFinder, 'Order total not present.');
    return elementFinder.all(by.tagName('span')).first();
  };

  getAmount = async (): promise.Promise<string> => {
    const elementFinder: ElementFinder = await getElementById('payment-button-amount');
    return elementFinder.getAttribute('textContent');
  };

  getCurrencyElement = async (): promise.Promise<string> => {
    const elementFinder: ElementFinder = await getElementById('payment-button-currency');
    return elementFinder.getAttribute('textContent');
  };

  getMerchantLogo = async (): promise.Promise<string> => {
    const elementFinder: ElementFinder = await getElementById('merchant-logo');
    return elementFinder.getCssValue('background-image');
  };

  getPaymentButtonLabel = async (): promise.Promise<string> => {
    const buttonLabel: ElementFinder = await getElementById('payment-button-label');
    return buttonLabel.getAttribute('textContent');
  };

  getPaymentButtonBackgroundColor = async (): promise.Promise<string> => {
    const button: ElementFinder = await this.getPaymentButton();
    return button.getCssValue('background-color');
  };

  cardNumber = async (cardNumber: string): promise.Promise<void> => {
    const elementFinder: ElementFinder = element(by.id('cards-form-card'));
    await waitToBeClickable(elementFinder);
    return elementFinder.sendKeys(cardNumber);
  };

  expiryDate = async (expiryDate: string): promise.Promise<void> => {
    const elementFinder: ElementFinder = element(by.id('cards-form-date'));
    await waitToBeClickable(elementFinder);
    return elementFinder.sendKeys(expiryDate);
  };

  cvv = async (cvv: string): promise.Promise<void> => {
    const elementFinder: ElementFinder = await this.getCardsCvvElement();
    return elementFinder.sendKeys(cvv);
  };

  clickPayButton = async (): promise.Promise<void> => {
    try {
      const elementFinder: ElementFinder = await this.getPaymentButton();
      return this.clickElement(elementFinder);
    } catch (e) {
      fail('Cound not click payment button.');
    }
  };

  clickDirectDebitTab = async (): promise.Promise<void> => {
    const elementFinder: ElementFinder = element(by.id('direct-debit'));
    return this.clickElement(elementFinder);
  };

  clickCvvIcon = async (): promise.Promise<void> => {
    const elementFinder: ElementFinder = element(by.css('.cards-form-cvv-info-icon'));
    return this.clickElement(elementFinder);
  };

  clickCloseCvvTooltipButton = async (button: ElementFinder): Promise<void> =>
    this.clickElement(button);

  clickCloseButton = async (): promise.Promise<void> => {
    const elementFinder: ElementFinder = element(by.id('close-button'));
    return this.clickElement(elementFinder);
  };

  clickDirectDebitAccountTypeElement = async (): promise.Promise<void> => {
    const elementFinder: ElementFinder = await this.getDirectDebitAccountTypeElement();
    return this.clickElement(elementFinder);
  };

  clickDirectDebitAccountTypeFirstOption = async (): promise.Promise<void> => {
    const elementFinder: ElementFinder = element(
      by.css('[name~=account-type] ~ .items .item:nth-child(1), [name~=account-type] option:nth-child(1)'),
    );
    return this.clickElement(elementFinder);
  };

  async clickEditCardButton(index = 0): promise.Promise<void> {
    const elementFinder: ElementFinder = element.all(by.className('actions-edit')).get(index);
    return this.clickElement(elementFinder);
  }

  clickConfirmEditCardButton = async (): promise.Promise<void> => {
    const elementFinder: ElementFinder = element(by.className('confirm-button'));
    return this.clickElement(elementFinder);
  };

  getConfirmEditCardButton = async (): Promise<ElementFinder> =>
    element(by.className('confirm-button'));

  clickCancelEditCardButton = async (): promise.Promise<void> => {
    const elementFinder: ElementFinder = element(by.className('cancel-button'));
    return this.clickElement(elementFinder);
  };

  getCancelEditCardButton = async (): Promise<ElementFinder> =>
    element(by.className('cancel-button'));

  clickDefaultCardCheckbox = async (): promise.Promise<void> => {
    const elementFinder: ElementFinder = element(by.css('#cards-form-card-default label'));
    return this.clickElement(elementFinder);
  };

  clickSaveCardCheckbox = async (): promise.Promise<void> => {
    const button: ElementFinder = element(by.id('cards-form-remember-me-container'));
    return this.clickElement(button);
  };

  getDirectDebitAccountTypeFirstOptionElement = async (): Promise<ElementFinder> => {
    const foundElement: ElementFinder = element(
      by.css('[name~=account-type] ~ .items .item:nth-child(1), [name~=account-type] option:nth-child(1)'),
    );
    await waitForPresence(foundElement, 'Direct Debit account type first option not present.');
    return foundElement;
  };

  getPaymentButton = async (): Promise<ElementFinder> => {
    console.debug('Searching for #payment-button');
    const foundElement: ElementFinder = element(by.id('payment-button'));
    await waitToBeClickable(foundElement);
    console.debug('Payment-button is clickable');
    return foundElement;
  };

  getResultLabelElement = async (): Promise<ElementFinder> =>
    getElementById('payment-result-title');

  getResultPaymentNote = async (): Promise<ElementFinder> => {
    const paymentResult: ElementFinder = await getElementById('payment-result');
    return paymentResult.element(by.className('payment-result-note'));
  };

  getResultPaymentInfoElement = async (): Promise<ElementFinder> => {
    const paymentResult: ElementFinder = await getElementById('payment-result');
    return paymentResult.element(by.className('payment-result-details')).element(by.className('detail-info'));
  };

  getModalElement = async (): Promise<ElementFinder> =>
    getElementById('modal');

  getPaymentResultDetailsText = async (): promise.Promise<string> => {
    const elementFinder: ElementFinder = element(by.id('payment-result')).element(
      by.className('payment-result-details'),
    );
    await waitForPresence(elementFinder, 'Payment result details text not present.');
    return elementFinder.getAttribute('textContent').then((text: string) =>
      text.replace(/\s+/g, ' ').trim());
  };

  getCardsCvvElement = async (): Promise<ElementFinder> =>
    getElementById('cards-form-cvv');

  getCardsFormElement = async (isPresent = true): Promise<ElementFinder> => {
    if (isPresent) {
      return getElementById('cards-form');
    }
    return element(by.id('cards-form'));
  };

  getCardsCardElement = async (): Promise<ElementFinder> =>
    getElementById('cards-form-card');

  getCardsRememberMeCheckboxElement = (): ElementFinder =>
    element(by.id('cards-form-remember-me-container'));

  getDirectDebitFormElement = async (isPresent = true): Promise<ElementFinder> => {
    if (isPresent) {
      return getElementById('billing-address-form');
    }
    return element(by.id('billing-address-form'));
  };

  getDirectDebitStreetElement = async (): Promise<ElementFinder> =>
    getElementById('street');

  getDirectDebitCountryElement = async (): Promise<ElementFinder> =>
    getElementById('country');

  getDirectDebitCityElement = async (): Promise<ElementFinder> =>
    getElementById('city');

  getDirectDebitZipElement = async (): Promise<ElementFinder> =>
    getElementById('zip');

  getDirectDebitNameElement = async (): Promise<ElementFinder> =>
    getElementById('account-holder-name');

  getDirectDebitCountryContainerElement = async (): Promise<ElementFinder> => {
    const elementFinder: ElementFinder = element.all(by.className('form-input-container')).first();
    await waitForPresence(elementFinder, 'Country not present.');
    return elementFinder;
  };

  getDirectDebitAccountNumberElement = async (isPresent = true): Promise<ElementFinder> => {
    if (isPresent) {
      return getElementById('account-number');
    }
    return element(by.id('account-number'));
  };

  getDirectDebitTransitNumberElement = async (isPresent = true): Promise<ElementFinder> => {
    if (isPresent) {
      return getElementById('transit-number');
    }
    return element(by.id('transit-number'));
  };

  getDirectDebitInstitutionIdElement = async (isPresent = true): Promise<ElementFinder> => {
    if (isPresent) {
      return getElementById('institution-id');
    }
    return element(by.id('institution-id'));
  };

  getDirectDebitRoutingNumberElement = async (): Promise<ElementFinder> =>
    getElementById('routing-number');

  getDirectDebitAccountTypeElement = async (): Promise<ElementFinder> => {
    const elementFinder: ElementFinder = element(by.css('[name~=account-type]'));
    await waitToBeClickable(elementFinder);
    return elementFinder;
  };

  accountNumber = async (accountNumber: string): Promise<void> => {
    const elementFinder: ElementFinder = element(by.id('account-number'));
    await waitToBeClickable(elementFinder);
    return elementFinder.sendKeys(accountNumber);
  };

  transitNumber = async (transitNumber: string): Promise<void> => {
    const elementFinder: ElementFinder = element(by.id('transit-number'));
    await waitToBeClickable(elementFinder);
    return elementFinder.sendKeys(transitNumber);
  };

  institutionId = async (institutionId: string): Promise<void> => {
    const elementFinder: ElementFinder = element(by.id('institution-id'));
    await waitToBeClickable(elementFinder);
    return elementFinder.sendKeys(institutionId);
  };

  routingNumber = async (routingNumber: string): Promise<void> => {
    const elementFinder: ElementFinder = element(by.id('routing-number'));
    await waitToBeClickable(elementFinder);
    return elementFinder.sendKeys(routingNumber);
  };

  getCardsCvvTooltipElement = (): ElementFinder =>
    element(by.id('cvv-tooltip'));

  getCardsCloseCvvTooltipButtonElement = (): ElementFinder =>
    element(by.id('close-cvv-tooltip-button'));

  getCardsDateElement = async (): Promise<ElementFinder> =>
    getElementById('cards-form-date');

  getPaymentToken = async (isPresent = true): Promise<ElementFinder> => {
    if (isPresent) {
      return getElementById('payment-token');
    }
    return element(by.id('payment-token'));
  };

  getCardsNameElement = async (): Promise<ElementFinder> =>
    getElementById('cards-form-name');

  getCardNumberClass = async (): promise.Promise<string> => {
    const elementFinder: ElementFinder = await getElementById('cards-form-card-container');
    return elementFinder.getAttribute('class');
  };

  getCvvClass = async (): promise.Promise<string> => {
    const elementFinder: ElementFinder = await getElementById('cards-form-cvv-container');
    return elementFinder.getAttribute('class');
  };

  getExpiryDateClass = async (): promise.Promise<string> => {
    const elementFinder: ElementFinder = await getElementById('cards-form-date-container');
    return elementFinder.getAttribute('class');
  };

  getPaymentMethodSelectionElement = async (): Promise<ElementFinder> => {
    const elementFinder: ElementFinder = element(by.tagName('payment-method-selection'));
    await waitForPresence(elementFinder, 'Payment method selection element not present');
    return elementFinder;
  };

  getDirectDebitSelectionTabElement = async (): Promise<ElementFinder> => {
    const elementFinder: ElementFinder = element(by.className('payment-tab directdebit'));
    await waitToBeClickable(elementFinder);
    return elementFinder;
  };

  getCardsSelectionTabElement = async (): Promise<ElementFinder> => {
    const elementFinder: ElementFinder = element(by.className('payment-tab cards'));
    await waitToBeClickable(elementFinder);
    return elementFinder;
  };

  getEditCardButtons = (): ElementArrayFinder =>
    element.all(by.className('actions-edit'));

  getDefaultCardMessage = async (): Promise<ElementFinder> =>
    getElementById('cards-form-card-default');

  getDefaultCardCheckbox = async (isPresent = true): Promise<ElementFinder> => {
    if (isPresent) {
      return getElementById('cards-form-default-card');
    }
    return element(by.id('cards-form-default-card'));
  };

  getDefaultCardLabel = async (): Promise<ElementFinder> =>
    element(by.className('default-card-label'));

  getFirstSelectionTabElement = async (): Promise<ElementFinder> => {
    const elementFinder: ElementFinder = element.all(by.className('payment-tab')).first();
    await waitForPresence(elementFinder, 'First selection tab element not present.');
    return elementFinder;
  };

  getAllPaymentTabElements = (): ElementArrayFinder =>
    element.all(by.className('payment-tab'));

  getInkBarLeftPosition = async (): promise.Promise<string> => {
    const elementFinder: ElementFinder = element(by.id('ink-bar'));
    await waitForPresence(elementFinder, 'Ink bar not present.');
    return elementFinder.getCssValue('left');
  };

  getCardPageTitleElement = async (): Promise<ElementFinder> => {
    const elementFinder: ElementFinder = element.all(by.className('info-title')).first();
    await waitForPresence(elementFinder, 'Info title not present.');
    return elementFinder;
  };

  getCardPageTitleElementByTabId = async (subelement: string): Promise<ElementFinder> => {
    const elementFinder: ElementFinder = element(by.css(`#${subelement} .info-title`));
    await waitForPresence(elementFinder, 'Info title not present.');
    return elementFinder;
  };

  getElementTextById = async (id: string): Promise<string> => {
    const elementFinder: ElementFinder = element(by.id(id));
    await waitForPresence(elementFinder, `Element with id: ${id} not present.`);
    return elementFinder.getAttribute('textContent');
  };

  clickElement = async (elementFinder: ElementFinder): Promise<void> => {
    try {
      const id = `${await elementFinder.getText()}  ${await elementFinder.getId()}`;
      console.debug(`Clicking element: ${id}`);
      await waitToBeClickable(elementFinder);
      await browser
        .actions()
        .mouseMove(elementFinder)
        .click()
        .perform();
      console.debug('Click action performed.');
    } catch (e) {
      console.debug(`Element not clickable. ${e}`);
    }
  };
}

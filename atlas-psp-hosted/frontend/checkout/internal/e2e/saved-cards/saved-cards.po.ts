import {
  browser, by, element, ElementArrayFinder, ElementFinder, promise,
} from 'protractor';
import { getElementById, waitForPresence, waitToBeClickable } from '../e2e-util';

export class SavedCardsPage {
  getCardDateInput = async (): Promise<ElementFinder> =>
    getElementById('cards-form-date');

  getDeletePageTitle = async (): Promise<ElementFinder> => {
    const elementFinder: ElementFinder = element(by.className('saved-card-delete-title'));
    await waitForPresence(elementFinder, 'Delete page title is not present');
    return elementFinder;
  };

  getCardCvvInput = async (): Promise<ElementFinder> =>
    getElementById('cards-form-cvv');

  getSavedCardListContainer = async (): Promise<ElementFinder> =>
    getElementById('saved-card-list');

  getDeleteCardDigitsContainer = async (): Promise<ElementFinder> =>
    getElementById('delete-card-digits');

  getCardsFormCardInput = async (): Promise<ElementFinder> =>
    getElementById('cards-form-card');

  getEndsWithContainer = async (): Promise<ElementFinder> =>
    getElementById('card-ends-with');

  getCardExpiresContainer = async (): Promise<ElementFinder> =>
    getElementById('card-expires');

  getModalElement = async (): Promise<ElementFinder> =>
    getElementById('modal');

  getEditCardButton = async (): Promise<ElementFinder> =>
    element.all(by.className('actions-edit')).first();

  getPaymentButton = async (): Promise<ElementFinder> => {
    const elementFinder: ElementFinder = element(by.id('payment-button'));
    waitToBeClickable(elementFinder);
    return elementFinder;
  };

  clickCvvIcon = async (): promise.Promise<void> => {
    const elementFinder: ElementFinder = element(by.css('.cards-form-cvv-info-icon'));
    await waitToBeClickable(elementFinder);
    return elementFinder.click();
  };

  clickCloseCvvTooltipButton = async (button: ElementFinder): promise.Promise<void> => {
    await waitToBeClickable(button);
    return button.click();
  };

  clickFirstCardEditButton = async (): promise.Promise<void> => {
    const firstCardEditButton: ElementFinder = element.all(by.css('.actions-edit')).first();
    await waitToBeClickable(firstCardEditButton);
    return firstCardEditButton.click();
  };

  clickFirstCardDeleteButton = async (): promise.Promise<void> => {
    const firstCardDeleteButton: ElementFinder = element.all(by.css('.actions-delete')).first();
    await waitToBeClickable(firstCardDeleteButton);
    return firstCardDeleteButton.click();
  };

  clickPayWithNewCardButton = async (): promise.Promise<void> => {
    const payWithNewCardButton: ElementFinder = await getElementById('add-new-card');
    await waitToBeClickable(payWithNewCardButton);
    return payWithNewCardButton.click();
  };

  selectFirstCardForPayment = async (): promise.Promise<void> => {
    const firstCardSelectButton: ElementFinder = element.all(by.css('.saved-card-details-grid')).first();
    await waitToBeClickable(firstCardSelectButton);
    return firstCardSelectButton.click();
  };

  selectLastCardForPayment = async (): promise.Promise<void> => {
    const lastCardSelectButton: ElementFinder = element.all(by.css('.saved-card-details-grid')).last();
    await waitToBeClickable(lastCardSelectButton);
    return lastCardSelectButton.click();
  };

  selectCardForPayment = async (index: number): promise.Promise<void> => {
    const elementArrayFinder: ElementArrayFinder = element.all(by.css('.saved-card-details-grid'));
    const card: ElementFinder = elementArrayFinder.get(index);
    await waitToBeClickable(card);
    return card.click();
  };

  getCardPageTitleElement = async (): promise.Promise<ElementFinder> => {
    const elementFinder: ElementFinder = element.all(by.className('info-title')).first();
    await waitForPresence(elementFinder, 'Card page title is not present');
    return elementFinder;
  };

  checkPaymentButtonDisabledState = async (): promise.Promise<string> => {
    const elementFinder: ElementFinder = element(by.id('payment-button'));
    await waitForPresence(elementFinder, 'Payment button is not present.');
    return elementFinder.getAttribute('disabled');
  };

  clickPayButton = async (): promise.Promise<void> => {
    const elementFinder: ElementFinder = element(by.id('payment-button'));
    await waitToBeClickable(elementFinder);
    browser
      .actions()
      .mouseMove(elementFinder)
      .perform();
    return browser
      .actions()
      .click()
      .perform();
  };

  getResultLabelElement = async (): Promise<ElementFinder> =>
    getElementById('payment-result-title');

  getResultPaymentInfoElement = async (): Promise<ElementFinder> => {
    const elementFinder: ElementFinder = element(by.id('payment-result'))
      .element(by.className('payment-result-container'))
      .element(by.className('payment-result-details'))
      .element(by.className('detail-info'));
    await waitForPresence(elementFinder, 'Payment result details info element is not present.');
    return elementFinder;
  };

  getPaymentResultDetailsText = async (): promise.Promise<string> => {
    const elementFinder: ElementFinder = element(by.id('payment-result')).element(
      by.className('payment-result-details'),
    );
    await waitForPresence(elementFinder, 'Payment result details element is not present.');
    return elementFinder.getText().then((text: string) =>
      text.replace(/\s+/g, ' ').trim());
  };

  getResultPaymentNote = async (): Promise<ElementFinder> => {
    const elementFinder: ElementFinder = element(by.id('payment-result')).element(by.className('payment-result-note'));
    await waitForPresence(elementFinder, 'Result payment note is not present.');
    return elementFinder;
  };

  getPaymentSelectionElement = async (): Promise<ElementFinder> => {
    const elementFinder: ElementFinder = element(by.tagName('payment-method-selection'));
    await waitForPresence(elementFinder, 'Payment method selection element is not present.');
    return elementFinder;
  };

  getPaymentToken = async (): Promise<ElementFinder> =>
    getElementById('payment-token');

  cvv = async (cvv: string): promise.Promise<void> => {
    const elementFinder: ElementFinder = element(by.id('cards-form-cvv'));
    await waitToBeClickable(elementFinder);
    return elementFinder.sendKeys(cvv);
  };

  name = async (name: string): promise.Promise<void> => {
    const elementFinder: ElementFinder = element(by.id('cards-form-name'));
    await waitToBeClickable(elementFinder);
    return elementFinder.sendKeys(name);
  };

  getCardsCvvTooltipElement = (): ElementFinder =>
    element(by.id('cvv-tooltip'));

  getCardsCloseCvvTooltipButtonElement = (): ElementFinder =>
    element(by.id('close-cvv-tooltip-button'));

  getHolderNameElement = (): ElementFinder =>
    element(by.id('cards-form-name'));
}

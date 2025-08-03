import {
  browser, by, element, ElementFinder, promise,
} from 'protractor';
import { getElementById, waitForPresence, waitToBeClickable } from '../e2e-util';

export class SavedCardDeletePage {
  firstDeleteButton: ElementFinder = element.all(by.css('.actions-delete')).first();

  secondDeleteButton: ElementFinder = element.all(by.css('.actions-delete')).get(1);

  thirdDeleteButton: ElementFinder = element.all(by.css('.actions-delete')).get(2);

  deleteButton: ElementFinder = element(by.css('.primary-button.confirm-button'));

  cancelButton: ElementFinder = element(by.css('.secondary-button'));

  clickDeleteConfirmationButton = async (): promise.Promise<void> => {
    await waitToBeClickable(this.deleteButton);
    return this.deleteButton.click();
  };

  clickCancelButton = async (): promise.Promise<void> => {
    await waitToBeClickable(this.cancelButton);
    return this.cancelButton.click();
  };

  clickFirstCardDeleteButton = async (): promise.Promise<void> => {
    await waitToBeClickable(this.firstDeleteButton);
    return this.firstDeleteButton.click();
  };

  clickSecondCardDeleteButton = async (): promise.Promise<void> => {
    await waitToBeClickable(this.secondDeleteButton);
    return this.secondDeleteButton.click();
  };

  clickThirdCardDeleteButton = async (): promise.Promise<void> => {
    await waitToBeClickable(this.thirdDeleteButton);
    return this.thirdDeleteButton.click();
  };

  countCards = (): promise.Promise<number> =>
    element.all(by.css('.form-input-container')).count();

  getResultLabelElement = async (): Promise<ElementFinder> =>
    getElementById('payment-result-title');

  waitForCardsPresent = async (cardNumber: number): promise.Promise<any> =>
    browser.wait(() =>
      this.countCards().then((numberOfCards: number) =>
        numberOfCards === cardNumber), 3000);

  getResultPaymentNote = async (): Promise<ElementFinder> => {
    const elementFinder: ElementFinder = element(by.id('payment-result')).element(by.className('payment-result-note'));
    await waitForPresence(elementFinder, 'Result payment note is not present.');
    return element(by.id('payment-result')).element(by.className('payment-result-note'));
  };

  getPaymentButton = async (): Promise<ElementFinder> =>
    getElementById('payment-button');
}

import { by, element, ElementFinder } from 'protractor';
import { getElementById, waitForPresence } from '../e2e-util';

export class PaypalPage {
  getPaypalPlaceholder = async (): Promise<ElementFinder> =>
    getElementById('paypal-button');

  getPaypalDiv = async (): Promise<ElementFinder> => {
    const elementFinder: ElementFinder = element(by.css('iframe[name^=xcomponent__ppbutton]'));
    await waitForPresence(elementFinder, 'PayPal button is not present.', true);
    return elementFinder;
  };
}

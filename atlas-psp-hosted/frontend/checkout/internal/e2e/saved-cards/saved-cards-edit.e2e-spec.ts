import { PaysafeCheckoutPage } from '../app.po';
import {
  browser, by, element, ElementFinder,
} from 'protractor';
import {
  expectStyleIsOutOfScreen,
  expectToContain,
  getEnvironmentPath,
  openCheckout,
  waitForAngular,
  waitForPresence,
} from '../e2e-util';

const firstCardExpiryDate = '02/2090';
const secondCardExpiryDate = '11/2099';
const expiryDateValid = '1294';
const expiryDateInvalid = '1201';
const expiryDateCommunicationError = '0293';
const expiryDateExpiredSession = '0292';

describe('[Е2Е TEST] SavedCardEditComponent.', () => {
  let configuration: any;
  let page: PaysafeCheckoutPage;

  beforeAll(async (done: DoneFn) => {
    await waitForAngular();
    done();
  });

  beforeEach(async (done: DoneFn) => {
    configuration = {
      event: 'Configuration',
      message: {
        apiKey: 'API KEY',
        options: {
          amount: '1000',
          currency: 'CAD',
          companyName: 'Overlanders shop',
          holderName: 'John Smith',
          environmentUrl: getEnvironmentPath(),
          preferredPaymentMethod: 'cards',
          singleUseProfileToken: 'SPasd123ksdf12',
          threeDS: { useThreeDSecureVersion2: false },
        },
      },
      replyEvent: 'reply-guid',
    };
    page = await openCheckout(configuration, true);
    await expectExpiryDateToBe(firstCardExpiryDate);
    done();
  });

  it('should update expiry date of saved card', async (done: DoneFn) => {
    await page.clickEditCardButton();
    await clearExpiryDate();
    await page.expiryDate(expiryDateValid);
    await page.clickConfirmEditCardButton();
    await expectExpiryDateToBe('12/2094');
    done();
  });

  it('should cancel to update saved card', async (done: DoneFn) => {
    await page.clickEditCardButton();
    await page.clickCancelEditCardButton();
    await expectExpiryDateToBe(firstCardExpiryDate);
    done();
  });

  it('should result in invalid expiry date field', async (done: DoneFn) => {
    await page.clickEditCardButton();
    await clearExpiryDate();
    await page.expiryDate(expiryDateInvalid);
    expect((await page.getCardsDateElement()).getAttribute('class')).toContain('ng-invalid');
    done();
  });

  it('should show failure screen for communication error', async (done: DoneFn) => {
    await page.clickEditCardButton();
    await clearExpiryDate();
    await page.expiryDate(expiryDateCommunicationError);
    await page.clickConfirmEditCardButton();

    const [resultLabel, resultNote, paymentButton, paymentSelectionElement] = await Promise.all([
      page.getResultLabelElement(),
      page.getResultPaymentNote(),
      page.getPaymentButton(),
      page.getPaymentMethodSelectionElement(),
    ]);

    const [paymentSelectionElementLeft] = await Promise.all([
      paymentSelectionElement.getCssValue('left'),
      expectToContain(resultLabel, 'Something Went Wrong'),
      expectToContain(resultNote, 'Connection problem detected. Please check your network connection and try again.'),
      expectToContain(paymentButton, 'TRY AGAIN'),
    ]);

    expect(paymentSelectionElementLeft).toBe('0px');
    done();
  });

  it('should show failure screen for expired session', async (done: DoneFn) => {
    await page.clickEditCardButton();
    await clearExpiryDate();
    await page.expiryDate(expiryDateExpiredSession);
    await page.clickConfirmEditCardButton();

    const [resultLabel, resultNote, paymentButton, paymentSelectionElement] = await Promise.all([
      page.getResultLabelElement(),
      page.getResultPaymentNote(),
      page.getPaymentButton(),
      page.getPaymentMethodSelectionElement(),
    ]);

    await Promise.all([
      expectToContain(resultLabel, 'Payment session expired'),
      expectToContain(resultNote, 'Please reopen the payment form and try again.'),
      expectToContain(paymentButton, 'CLOSE'),
      expectStyleIsOutOfScreen(paymentSelectionElement),
    ]);

    done();
  });

  it('should save card expiry and default card state on try again click from failure screen', async (done: DoneFn) => {
    await page.clickEditCardButton(3);

    const date: string = (await page.getCardsDateElement()).getAttribute('value');
    expect(date).toEqual('03 / 91');

    await clearExpiryDate();

    await page.clickDefaultCardCheckbox();
    await page.expiryDate(expiryDateCommunicationError);

    await page.clickConfirmEditCardButton();

    const [resultLabel, resultNote, paymentButton, paymentSelectionElement] = await Promise.all([
      page.getResultLabelElement(),
      page.getResultPaymentNote(),
      page.getPaymentButton(),
      page.getPaymentMethodSelectionElement(),
    ]);

    const [paymentSelectionElementLeft] = await Promise.all([
      paymentSelectionElement.getCssValue('left'),
      expectToContain(resultLabel, 'Something Went Wrong'),
      expectToContain(resultNote, 'Connection problem detected. Please check your network connection and try again.'),
      expectToContain(paymentButton, 'TRY AGAIN'),
    ]);

    expect(paymentSelectionElementLeft).toBe('0px');

    await page.clickPayButton();
    const newDate: string = (await page.getCardsDateElement()).getAttribute('value');
    expect(newDate).toEqual('02 / 93');
    expect((await page.getDefaultCardCheckbox()).isSelected()).toBeTruthy();
    done();
  });

  it('should set other card as default', async (done: DoneFn) => {
    await expectExpiryDateToBe(secondCardExpiryDate, 1);
    await page.clickEditCardButton(1);
    await page.clickDefaultCardCheckbox();
    await page.clickConfirmEditCardButton();
    await Promise.all([expectExpiryDateToBe(secondCardExpiryDate), expectExpiryDateToBe(firstCardExpiryDate, 1)]);
    done();
  });

  it('should not show order total value', async (done: DoneFn) => {
    await expectExpiryDateToBe(secondCardExpiryDate, 1);
    await page.clickEditCardButton(1);
    expect(await page.getOrderTotal()).toBeFalsy();
    done();
  });

  it('should have compact labels on open', async (done: DoneFn) => {
    await page.clickEditCardButton();

    expect(await page.getExpiryDateClass()).toContain('cards-form-compact-label');
    await clearExpiryDate();

    expect(await page.getExpiryDateClass()).not.toContain('cards-form-compact-label');
    await page.clickCancelEditCardButton();

    browser.sleep(400); // Wait for move animation to complete
    await page.clickEditCardButton();
    browser.sleep(400); // Wait for move animation to complete
    expect(await page.getExpiryDateClass()).toContain('cards-form-compact-label');
    done();
  });

  it('should set aria labels', async (done: DoneFn) => {
    await page.clickEditCardButton();
    const [expiryDate, defaultCard, cancelButton, confirmButton] = await Promise.all([
      page.getCardsDateElement(),
      page.getDefaultCardLabel(),
      page.getCancelEditCardButton(),
      page.getConfirmEditCardButton(),
    ]);

    const [
      expiryDateTabIndex,
      expiryDateAriaLabel,
      defaultCardTabIndex,
      defaultCardAriaLabel,
      cancelButtonTabIndex,
      cancelButtonAriaLabel,
      updateButtonTabIndex,
      updateButtonAriaLabel,
    ] = await Promise.all([
      expiryDate.getAttribute('tabindex'),
      expiryDate.getAttribute('aria-label'),
      defaultCard.getAttribute('tabindex'),
      defaultCard.getAttribute('aria-label'),
      cancelButton.getAttribute('tabindex'),
      cancelButton.getAttribute('aria-label'),
      confirmButton.getAttribute('tabindex'),
      confirmButton.getAttribute('aria-label'),
    ]);

    expect(expiryDateTabIndex).toEqual('4');
    expect(expiryDateAriaLabel).toEqual('Expiry');
    expect(defaultCardTabIndex).toEqual('5');
    expect(defaultCardAriaLabel).toEqual('This is your default card');
    expect(cancelButtonTabIndex).toEqual('6');
    expect(cancelButtonAriaLabel).toEqual('Cancel');
    expect(updateButtonTabIndex).toEqual('7');
    expect(updateButtonAriaLabel).toEqual('Update');
    done();
  });

  async function expectExpiryDateToBe(expectedExpiryDate: string, index = 0): Promise<void> {
    const elementFinder: ElementFinder = element.all(by.className('saved-cards-details')).get(index);
    await waitForPresence(elementFinder, 'Expiry date is not present.');
    return expectToContain(elementFinder, `Expires ${expectedExpiryDate}`);
  }

  async function clearExpiryDate(): Promise<void> {
    const elementFinder: ElementFinder = await page.getCardsDateElement();
    return elementFinder.clear();
  }
});

import { PaysafeCheckoutPage } from '../app.po';
import { SavedCardDeletePage } from './saved-card-delete.po';
import {
  expectStyleIsOutOfScreen,
  expectToContain,
  getEnvironmentPath,
  openCheckout,
  waitForAngular,
} from '../e2e-util';

describe('[Е2Е TEST] SavedCardDeleteComponent.', () => {
  let configuration: any;
  let checkoutPage: PaysafeCheckoutPage;
  let page: SavedCardDeletePage;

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
          billingAddress: {
            city: 'Pernik',
            zip: '23 00',
            street: 'Ivan Rilski',
            country: 'US',
          },
          singleUseProfileToken: 'SCXA2ey53uP5dNe5',
          threeDS: { useThreeDSecureVersion2: false },
        },
      },
      replyEvent: 'reply-guid',
    };
    checkoutPage = await openCheckout(configuration, true);
    page = new SavedCardDeletePage();
    done();
  });

  it('should delete card', async (done: DoneFn) => {
    await page.clickFirstCardDeleteButton();
    await page.clickDeleteConfirmationButton();
    await page.waitForCardsPresent(4);
    const numberOfCardsAfterDelete: number = await page.countCards();
    expect(numberOfCardsAfterDelete).toBe(4);
    done();
  });

  it('should cancel deleting card', async (done: DoneFn) => {
    await page.clickFirstCardDeleteButton();
    await page.clickCancelButton();
    await page.waitForCardsPresent(5);
    const numberOfCardsAfterCancel: number = await page.countCards();
    expect(numberOfCardsAfterCancel).toBe(5);
    done();
  });

  it('should show navigation when error occurs', async (done: DoneFn) => {
    await page.clickSecondCardDeleteButton();
    await page.clickDeleteConfirmationButton();

    const [resultLabel, resultNote, paymentMethodSelection] = await Promise.all([
      page.getResultLabelElement(),
      page.getResultPaymentNote(),
      checkoutPage.getPaymentMethodSelectionElement(),
    ]);

    const [paymentSelectionElementLeft] = await Promise.all([
      paymentMethodSelection.getCssValue('left'),
      expectToContain(resultLabel, 'Something Went Wrong'),
      expectToContain(resultNote, 'Connection problem detected. Please check your network connection and try again.'),
    ]);

    expect(paymentSelectionElementLeft).toBe('0px');
    done();
  });

  it('should navigate to error result page with close button when SUT expires', async (done: DoneFn) => {
    await page.clickThirdCardDeleteButton();
    await page.clickDeleteConfirmationButton();

    const [resultLabel, resultNote, paymentButton, paymentMethodSelection] = await Promise.all([
      page.getResultLabelElement(),
      page.getResultPaymentNote(),
      checkoutPage.getPaymentButton(),
      checkoutPage.getPaymentMethodSelectionElement(),
    ]);

    await Promise.all([
      expectToContain(resultLabel, 'Payment session expired'),
      expectToContain(resultNote, 'Please reopen the payment form and try again.'),
      expectToContain(paymentButton, 'CLOSE'),
      expectStyleIsOutOfScreen(paymentMethodSelection),
    ]);
    done();
  });

  it('should not show order total value', async (done: DoneFn) => {
    await page.clickThirdCardDeleteButton();
    expect(await checkoutPage.getOrderTotal()).toBeFalsy();
    done();
  });

  it('should set aria labels', async (done: DoneFn) => {
    await page.clickFirstCardDeleteButton();
    const [cancelButton, deleteButton] = await Promise.all([
      page.cancelButton,
      page.deleteButton,
    ]);

    const [
      cancelButtonTabIndex,
      cancelButtonAriaLabel,
      deleteButtonTabIndex,
      deleteButtonAriaLabel,
    ] = await Promise.all([
      cancelButton.getAttribute('tabindex'),
      cancelButton.getAttribute('aria-label'),
      deleteButton.getAttribute('tabindex'),
      deleteButton.getAttribute('aria-label'),
    ]);

    expect(cancelButtonTabIndex).toEqual('4');
    expect(cancelButtonAriaLabel).toEqual('Cancel');
    expect(deleteButtonTabIndex).toEqual('5');
    expect(deleteButtonAriaLabel).toEqual('Delete');
    done();
  });
});

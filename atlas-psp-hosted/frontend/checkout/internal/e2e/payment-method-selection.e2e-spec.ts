import { PaysafeCheckoutPage } from './app.po';
import {
  browser,
  ElementArrayFinder,
  ElementFinder,
  promise,
  protractor,
  ProtractorExpectedConditions,
} from 'protractor';
import {
  expectToContain, getEnvironmentPath, openCheckout, waitForAngular, waitForPresence,
} from './e2e-util';

describe('[Е2Е TEST] PaymentMethodSelectionComponent.', () => {
  let configuration: any;
  let page: PaysafeCheckoutPage;

  beforeAll(async (done: DoneFn) => {
    await waitForAngular();
    done();
  });

  beforeEach(() => {
    configuration = {
      event: 'Configuration',
      message: {
        apiKey: 'API KEY',
        options: {
          amount: '1000',
          currency: 'USD',
          companyName: 'Overlanders shop',
          holderName: 'John Smith',
          environmentUrl: getEnvironmentPath(),
          billingAddress: {
            country: 'CA',
            city: 'Pernik',
            zip: '2300',
            street: 'Ivan Rilski',
          },
          threeDS: { useThreeDSecureVersion2: false },
        },
      },
      replyEvent: 'reply-guid',
    };
  });

  it('should navigate to first payment method when preferred payment method is not provided', async (done: DoneFn) => {
    page = await openCheckout(configuration);

    const [directDebit] = await Promise.all([
      page.getDirectDebitFormElement(false),
      page.getPaymentMethodSelectionElement(),
      page.getCardsFormElement(),
    ]);

    expect(directDebit.isPresent()).toBeFalsy('Direct debit form is present');
    done();
  });

  it('should navigate to preferred payment method', async (done: DoneFn) => {
    configuration.message.options.preferredPaymentMethod = 'directdebit';
    page = await openCheckout(configuration);

    const [cards] = await Promise.all([
      page.getCardsFormElement(false),
      page.getDirectDebitFormElement(),
      page.getPaymentMethodSelectionElement(),
    ]);

    expect(cards.isPresent()).toBeFalsy('Cards form is present');
    done();
  });

  it('should navigate from cards to directdebit payment method', async (done: DoneFn) => {
    page = await openCheckout(configuration);

    const [inkBarLeftPositionBeforeNavigation, directdebitForm, directDebitSelectionTab] = await Promise.all([
      await page.getInkBarLeftPosition(),
      page.getDirectDebitFormElement(false),
      page.getDirectDebitSelectionTabElement(),
      page.getCardsFormElement(),
      page.getPaymentMethodSelectionElement(),
    ]);

    expect(directdebitForm.isPresent()).toBeFalsy('Direct debit form is present');

    await directDebitSelectionTab.click();

    const util: ProtractorExpectedConditions = protractor.ExpectedConditions;
    await Promise.all([
      waitForPresence(directdebitForm, 'Direct debit form is not present.'),
      browser.wait(util.stalenessOf(await page.getCardsFormElement(false)), 500, 'Cards form is present.'),
    ]);

    expect(inkBarLeftPositionBeforeNavigation).not.toEqual(await page.getInkBarLeftPosition());
    done();
  });

  it('should show the provided payment methods in correct order', async (done: DoneFn) => {
    configuration.message.options.displayPaymentMethods = ['interac', 'directdebit'];

    page = await openCheckout(configuration);

    const allPaymentTabElements: ElementArrayFinder = page.getAllPaymentTabElements();
    expect(await allPaymentTabElements.count()).toEqual(2);
    expect(await allPaymentTabElements.get(0).getAttribute('class')).toContain('payment-tab interac');
    expect(await allPaymentTabElements.get(1).getAttribute('class')).toContain('payment-tab directdebit');
    done();
  });

  it('should save payment method state when switching between payment methods', async (done: DoneFn) => {
    configuration.message.options.singleUseProfileToken = 'SCXA2ey53uP5dNe5';
    configuration.message.options.currency = 'CAD';

    page = await openCheckout(configuration);

    await page.clickEditCardButton();
    await expectToContain(await page.getCardPageTitleElement(), 'Edit Card Information');

    await selectionTabClick(await page.getDirectDebitSelectionTabElement());
    await page.clickPayButton();

    await selectionTabClick(await page.getCardsSelectionTabElement());
    await expectToContain(await page.getCardPageTitleElement(), 'Edit Card Information');
    await selectionTabClick(await page.getDirectDebitSelectionTabElement());
    await expectToContain(await page.getCardPageTitleElement(), 'Account Details');
    done();
  });

  it('should set aria labels', async (done: DoneFn) => {
    page = await openCheckout(configuration);

    const allPaymentTabElements: ElementArrayFinder = page.getAllPaymentTabElements();
    const [merchantName, cards, directdebit, interac, paypal, paysafecard] = await Promise.all([
      page.getCompanyName(),
      allPaymentTabElements.get(0),
      allPaymentTabElements.get(1),
      allPaymentTabElements.get(2),
      allPaymentTabElements.get(3),
      allPaymentTabElements.get(4),
    ]);

    const [
      merchantNameTabIndex,
      merchantNameAriaLabel,
      cardsTabIndex,
      cardsAriaLabel,
      cardsAriaPressed,
      directdebitTabIndex,
      directdebitAriaLabel,
      directdebitAriaPressed,
      interacTabIndex,
      interacAriaLabel,
      interacAriaPressed,
      paypalTabIndex,
      paypalAriaLabel,
      paypalAriaPressed,
      paysafecardTabIndex,
      paysafecardAriaLabel,
      paysafecardAriaPressed,
    ] = await Promise.all([
      merchantName.getAttribute('tabindex'),
      merchantName.getAttribute('aria-label'),
      cards.getAttribute('tabindex'),
      cards.getAttribute('aria-label'),
      cards.getAttribute('aria-pressed'),
      directdebit.getAttribute('tabindex'),
      directdebit.getAttribute('aria-label'),
      directdebit.getAttribute('aria-pressed'),
      interac.getAttribute('tabindex'),
      interac.getAttribute('aria-label'),
      interac.getAttribute('aria-pressed'),
      paypal.getAttribute('tabindex'),
      paypal.getAttribute('aria-label'),
      paypal.getAttribute('aria-pressed'),
      paysafecard.getAttribute('tabindex'),
      paysafecard.getAttribute('aria-label'),
      paysafecard.getAttribute('aria-pressed'),
    ]);

    expect(merchantNameTabIndex).toEqual('2');
    expect(merchantNameAriaLabel).toEqual('Overlanders shop');
    expect(cardsTabIndex).toEqual('3');
    expect(cardsAriaLabel).toEqual('cards');
    expect(cardsAriaPressed).toEqual('true');
    expect(directdebitTabIndex).toEqual('-1');
    expect(directdebitAriaLabel).toEqual('directdebit');
    expect(directdebitAriaPressed).toEqual('false');
    expect(interacTabIndex).toEqual('-1');
    expect(interacAriaLabel).toEqual('interac');
    expect(interacAriaPressed).toEqual('false');
    expect(paypalTabIndex).toEqual('-1');
    expect(paypalAriaLabel).toEqual('paysafecard');
    expect(paypalAriaPressed).toEqual('false');
    expect(paysafecardTabIndex).toEqual('-1');
    expect(paysafecardAriaLabel).toEqual('paypal');
    expect(paysafecardAriaPressed).toEqual('false');
    done();
  });

  function selectionTabClick(selectionTab: ElementFinder): promise.Promise<void> {
    return selectionTab.click();
  }
});

import { PaysafeCheckoutPage } from './app.po';
import {
  browser, ElementFinder, ExpectedConditions, Key, protractor,
} from 'protractor';
import {
  createElementOnMessageEvent,
  enterCardData,
  expectStyleIsOutOfScreen,
  expectToContain,
  getEnvironmentPath,
  getValidDate,
  openCheckout,
  simulateCommunication,
  waitForAngular,
  waitForPresence,
  waitToBeClickable,
} from './e2e-util';

const CARD_SUCCESSFUL = '4111111111111111';
const CARD_AUTHENTICATION_ERROR_9040 = '4111111111111129';
const CARD_EXPIRY_VALID: string = getValidDate();

const CVV_SUCCESSFUL_TOKEN = '111';
const CVV_SUCCESSFUL_3DS = '211';
const CVV_FAILED_AUTHORIZATION = '311';

const FIELD_VALIDATION_TEST_DATA: any = [
  {
    classState: 'cards-form-valid',
    cardNumber: CARD_SUCCESSFUL,
    cvv: CVV_SUCCESSFUL_TOKEN,
    cardExpiry: CARD_EXPIRY_VALID,
    state: 'valid',
  },
  {
    classState: 'cards-form-invalid',
    cardNumber: '41111',
    cvv: 'dd',
    cardExpiry: '0000',
    state: 'invalid',
  },
];

describe('[Е2Е TEST] CardsComponent.', () => {
  let page: PaysafeCheckoutPage;
  let configuration: any;

  const flowControlSuccess: any = {
    event: 'FlowControlSuccess',
  };

  const flowControlFailure: any = {
    event: 'FlowControlFailure',
  };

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
          currency: 'USD',
          companyName: 'Overlanders shop',
          holderName: 'John Smith',
          environmentUrl: getEnvironmentPath(),
          preferredPaymentMethod: 'cards',
          threeDS: { useThreeDSecureVersion2: false },
        },
      },
      replyEvent: 'reply-guid',
    };
    page = await openCheckout(configuration, true);
    done();
  });

  it("should show tooltip on 'cvv' icon click and remove it on tooltip close button click ", async (done: DoneFn) => {
    const cardCvvTooltipElement: ElementFinder = page.getCardsCvvTooltipElement();
    const cardCloseCvvTooltipButton: ElementFinder = page.getCardsCloseCvvTooltipButtonElement();
    expect(cardCvvTooltipElement.isPresent()).toBeFalsy();

    await Promise.all([
      page.clickCvvIcon(),
      waitForPresence(cardCvvTooltipElement, 'Card cvv tooltip is not present'),
      waitForPresence(cardCloseCvvTooltipButton, 'Card close cvv tooltip is not present'),
      page.clickCloseCvvTooltipButton(cardCloseCvvTooltipButton),
      browser.wait(ExpectedConditions.stalenessOf(cardCvvTooltipElement), 3000, 'Card cvv tooltip is not closed'),
    ]);

    done();
  });

  it('should correctly display app configuration', async (done: DoneFn) => {
    const [companyName, holderName, orderTotal, merchantLogo] = await Promise.all([
      page.getCompanyName(),
      page.getHolderName(),
      page.getOrderTotal(),
      page.getMerchantLogo(),
    ]);
    expect(holderName).toEqual(configuration.message.options.holderName);
    expect(orderTotal).toBe('Order Total: $10.00');
    expect(merchantLogo).toContain('paysafe-logo.svg');

    await expectToContain(companyName, configuration.message.options.companyName);
    done();
  });

  it('should set merchant logo', async (done: DoneFn) => {
    configuration.message.options.imageUrl = './assets/images/merchant-logo.png';
    await openCheckout(configuration);
    expect(await page.getMerchantLogo()).toContain('/assets/images/merchant-logo.png');
    done();
  });

  it('should show success page on correct card data and pay button click', async (done: DoneFn) => {
    await enterCardData(page, CARD_SUCCESSFUL);
    await page.clickPayButton();
    await simulateCommunication(flowControlSuccess);

    const [resultLabel, resultPaymentInfo, resultDetailsText] = await Promise.all([
      await page.getResultLabelElement(),
      page.getResultPaymentInfoElement(),
      page.getPaymentResultDetailsText(),
    ]);

    await Promise.all([
      expectToContain(resultLabel, 'Payment Successful'),
      expectToContain(resultPaymentInfo, '$10.00'),
    ]);

    expect(resultDetailsText).toEqual('$10.00 was charged to **** **** **** 1111');
    done();
  });

  it('should show success page on correct card data and enter button on input field', async (done: DoneFn) => {
    await enterCardData(page, CARD_SUCCESSFUL);
    await page.cardNumber(Key.RETURN);
    await simulateCommunication(flowControlSuccess);

    const [resultLabel, resultPaymentInfo, resultDetailsText] = await Promise.all([
      await page.getResultLabelElement(),
      page.getResultPaymentInfoElement(),
      page.getPaymentResultDetailsText(),
    ]);

    await Promise.all([
      expectToContain(resultLabel, 'Payment Successful'),
      expectToContain(resultPaymentInfo, '$10.00'),
    ]);

    expect(resultDetailsText).toEqual('$10.00 was charged to **** **** **** 1111');
    done();
  });

  it('should show localized amount on success page', async (done: DoneFn) => {
    configuration.message.options.amount = 123456789;
    configuration.message.options.locale = 'en_US';
    await openCheckout(configuration);
    await enterCardData(page, CARD_SUCCESSFUL);
    await page.clickPayButton();
    await simulateCommunication(flowControlSuccess);
    await expectToContain(await page.getResultPaymentInfoElement(), '$1,234,567.89');
    done();
  });

  it("should set 'pending' class to modal and disable selection of input fields after pay button click", async (done: DoneFn) => {
    await expectNotPending();

    await enterCardData(page, CARD_SUCCESSFUL);
    await page.clickPayButton();

    await expectPending();

    done();
  });

  it('should loose focus of clicked pay button', async (done: DoneFn) => {
    await enterCardData(page, CARD_SUCCESSFUL);

    const firstId: string = await browser.executeScript('return document.activeElement.id');
    const paymentButton: ElementFinder = await page.getPaymentButton();
    expect(await paymentButton.getAttribute('id')).not.toEqual(firstId);

    await page.clickPayButton();
    const secondId: string = await browser.executeScript('return document.activeElement.id');
    expect(await paymentButton.getAttribute('id')).not.toEqual(secondId);
    done();
  });

  it('should show failure page on correct card data and pay button click', async (done: DoneFn) => {
    await enterCardData(page, CARD_SUCCESSFUL);
    await page.clickPayButton();
    await simulateCommunication(flowControlFailure);
    await expectToContain(await page.getResultLabelElement(), 'Something Went Wrong');
    done();
  });

  it('should correctly use passed locale as a language', async (done: DoneFn) => {
    configuration.message.options.locale = 'fr_CA';
    await openCheckout(configuration);
    expect(await page.getCardHolderNamePlaceholderText()).toEqual('Nom sur la carte');
    await enterCardData(page, CARD_SUCCESSFUL);
    await page.clickPayButton();
    await simulateCommunication(flowControlSuccess);
    await expectToContain(await page.getResultLabelElement(), 'Paiement complété');
    done();
  });

  it('should remove modal window on close button click', async (done: DoneFn) => {
    const modalElement: ElementFinder = await page.getModalElement();
    await page.clickCloseButton();
    await browser.driver.wait(protractor.ExpectedConditions.invisibilityOf(modalElement), 1500);
    done();
  });

  it('should result with payment token on successful 3ds payment', async (done: DoneFn) => {
    await createElementOnMessageEvent();
    await enterCardData(page, CARD_SUCCESSFUL, CVV_SUCCESSFUL_3DS);

    await page.clickPayButton();

    const paymentTokenContainer: ElementFinder = await page.getPaymentToken();
    const data: string = await paymentTokenContainer.getText();
    const paymentResult: any = JSON.parse(data);
    expect(paymentResult.message).toEqual({
      error: null,
      token: 'XC8W5eCPd0YdOSGZ',
      paymentMethod: 'Cards',
      saveInstrument: null,
      setInstrumentAsDefault: null,
    });
    expect(paymentResult.event).toEqual('TokenizationResult');
    done();
  });

  it('should show failure screen for communication error', async (done: DoneFn) => {
    await enterCardData(page, CARD_SUCCESSFUL, CVV_FAILED_AUTHORIZATION);
    await page.clickPayButton();

    const [resultLabel, paymentNote, orderTotal] = await Promise.all([
      page.getResultLabelElement(),
      page.getResultPaymentNote(),
      page.getOrderTotal(),
    ]);

    expect(orderTotal).toBeFalsy();
    await Promise.all([
      expectToContain(resultLabel, 'Something Went Wrong'),
      expectToContain(paymentNote, 'Connection problem detected. Please check your network connection and try again.'),
    ]);

    done();
  });

  it('should show failure screen for 3DS error', async (done: DoneFn) => {
    await enterCardData(page, CARD_AUTHENTICATION_ERROR_9040, CVV_SUCCESSFUL_3DS);
    await page.clickPayButton();

    const [resultLabel, paymentNote, paymentMethodSelection] = await Promise.all([
      page.getResultLabelElement(),
      page.getResultPaymentNote(),
      page.getPaymentMethodSelectionElement(),
    ]);

    let secureText = '3D Secure authentication failed.';
    secureText += ' Please try again with the same card or another payment instrument.';
    await Promise.all([
      expectToContain(resultLabel, 'Something Went Wrong'),
      expectToContain(paymentNote, secureText),
      expectStyleIsOutOfScreen(paymentMethodSelection),
    ]);

    done();
  });

  it('should set button color', async (done: DoneFn) => {
    configuration.message.options.buttonColor = '#eeeeee';
    await openCheckout(configuration);
    expect(['rgba(238, 238, 238, 1)', 'rgb(238, 238, 238)']).toContain(await page.getPaymentButtonBackgroundColor());
    done();
  });

  it('should set button label', async (done: DoneFn) => {
    configuration.message.options.buttonLabel = 'New Button Label';
    await openCheckout(configuration);
    expect(await page.getPaymentButtonLabel()).toEqual('New Button Label');
    done();
  });

  it('should have independent holder name for direct-debit and credit', async (done: DoneFn) => {
    configuration.message.options.billingAddress = {
      city: 'Pernik',
      zip: '2300',
      street: 'Ivan Rilski',
      country: 'US',
    };
    await openCheckout(configuration, true);

    const TEST_HOLDER_NAME = 'DD BillingName';
    const creditHolderName: string = await page.getHolderName();

    const directDebitSelectionTab: ElementFinder = await page.getDirectDebitSelectionTabElement();
    await directDebitSelectionTab.click();

    await page.clickPayButton();

    const directDebitName: ElementFinder = await page.getDirectDebitNameElement();
    await directDebitName.sendKeys(TEST_HOLDER_NAME);

    const cardsSelectionTab: ElementFinder = await page.getCardsSelectionTabElement();
    await cardsSelectionTab.click();
    expect(await page.getHolderName()).toEqual(creditHolderName);
    expect(await page.getCardsRememberMeCheckboxElement().isPresent()).toBeFalsy();
    done();
  });

  FIELD_VALIDATION_TEST_DATA.forEach((field: any) => {
    it(`should result in ${field.state} checkout fields`, async (done: DoneFn) => {
      await enterCardData(page, field.cardNumber, field.cvv, field.cardExpiry);

      const [cardNumberClass, cvvClass, expiryDateClass] = await Promise.all([
        page.getCardNumberClass(),
        page.getCvvClass(),
        page.getExpiryDateClass(),
      ]);

      expect(cardNumberClass).toContain(field.classState);
      expect(cvvClass).toContain(field.classState);
      expect(expiryDateClass).toContain(field.classState);
      done();
    });
  });

  it('should show save card and set as default card checkbox.', async (done: DoneFn) => {
    configuration.message.options.showSaveCardCheckboxes = true;
    await openCheckout(configuration);

    const cardsSelectionTab: ElementFinder = await page.getCardsSelectionTabElement();
    await cardsSelectionTab.click();

    expect(await page.getCardsRememberMeCheckboxElement().isPresent()).toBeTruthy();
    done();
  });

  it('should set aria labels', async (done: DoneFn) => {
    const [cvv, card, cardName, cardDate, orderTotal, paymentButton] = await Promise.all([
      page.getCardsCvvElement(),
      page.getCardsCardElement(),
      page.getCardsNameElement(),
      page.getCardsDateElement(),
      page.getOrderTotalElement(),
      page.getPaymentButton(),
    ]);

    const [
      cardNameTabIndex,
      cardNameAriaLabel,
      cardTabIndex,
      cardAriaLabel,
      cardDateTabIndex,
      cardDateAriaLabel,
      cvvTabIndex,
      cvvAriaLabel,
      orderTotalTabIndex,
      orderTotalAriaLabel,
      paymentButtonTabIndex,
      paymentButtonlAriaLabel,
    ] = await Promise.all([
      cardName.getAttribute('tabindex'),
      cardName.getAttribute('aria-label'),
      card.getAttribute('tabindex'),
      card.getAttribute('aria-label'),
      cardDate.getAttribute('tabindex'),
      cardDate.getAttribute('aria-label'),
      cvv.getAttribute('tabindex'),
      cvv.getAttribute('aria-label'),
      orderTotal.getAttribute('tabindex'),
      orderTotal.getAttribute('aria-label'),
      paymentButton.getAttribute('tabindex'),
      paymentButton.getAttribute('aria-label'),
    ]);

    expect(cardNameTabIndex).toEqual('4');
    expect(cardNameAriaLabel).toEqual('Cardholder Name');
    expect(cardTabIndex).toEqual('5');
    expect(cardAriaLabel).toEqual('Card Number');
    expect(cardDateTabIndex).toEqual('6');
    expect(cardDateAriaLabel).toEqual('Expiry');
    expect(cvvTabIndex).toEqual('7');
    expect(cvvAriaLabel).toEqual('CVV');
    expect(orderTotalTabIndex).toEqual('32766');
    expect(orderTotalAriaLabel).toEqual('Order Total:$10.00');
    expect(paymentButtonTabIndex).toEqual('32767');
    expect(paymentButtonlAriaLabel).toEqual('Pay');
    done();
  });

  it('should return save card and set as default card checkbox values', async (done: DoneFn) => {
    configuration.message.options.showSaveCardCheckboxes = true;
    page = await openCheckout(configuration);
    await createElementOnMessageEvent();
    await enterCardData(page, CARD_SUCCESSFUL, CVV_SUCCESSFUL_3DS);
    await page.clickSaveCardCheckbox();

    await page.clickPayButton();

    const paymentTokenContainer: ElementFinder = await page.getPaymentToken();
    const data: string = await paymentTokenContainer.getText();
    const paymentResult: any = JSON.parse(data);
    expect(paymentResult.message).toEqual({
      error: null,
      token: 'XC8W5eCPd0YdOSGZ',
      paymentMethod: 'Cards',
      saveInstrument: true,
      setInstrumentAsDefault: false,
    });
    expect(paymentResult.event).toEqual('TokenizationResult');
    done();
  });

  it('should hide order total amount.', async (done: DoneFn) => {
    configuration.message.options.hideAmount = true;
    await openCheckout(configuration);
    expect(await page.getOrderTotal()).toBeFalsy();
    done();
  });

  it('should fail tokenization if threeDs fields validation fails', async (done: DoneFn) => {
    configuration.message.options.threeDS = {
      useThreeDSecureVersion2: true,
    };
    page = await openCheckout(configuration);
    await createElementOnMessageEvent();
    await enterCardData(page, CARD_SUCCESSFUL, '777');

    await page.clickPayButton();
    await simulateCommunication(flowControlFailure);

    const [label, paymentSelectionElement] = await Promise.all([
      page.getResultLabelElement(),
      page.getPaymentMethodSelectionElement(),
    ]);

    await Promise.all([
      expectToContain(label, 'Something Went Wrong'),
      expectStyleIsOutOfScreen(paymentSelectionElement),
    ]);

    done();
  });

  it('should format according to default locale en_US.', async (done: DoneFn) => {
    configuration.message.options.amount = 123456789;
    await openCheckout(configuration);
    const orderTotal: string = await page.getOrderTotal();
    expect(orderTotal).toBe('Order Total: $1,234,567.89');
    done();
  });

  it('should format amount with the en_US locale.', async (done: DoneFn) => {
    configuration.message.options.amount = 123456789;
    configuration.message.options.locale = 'en_US';
    await openCheckout(configuration);
    const orderTotal: string = await page.getOrderTotal();
    expect(orderTotal).toBe('Order Total: $1,234,567.89');
    done();
  });

  it('should format amount with the fr_CA locale.', async (done: DoneFn) => {
    configuration.message.options.amount = 123456789;
    configuration.message.options.locale = 'fr_CA';
    await openCheckout(configuration);
    const orderTotal: string = await page.getOrderTotal();
    expect(orderTotal).toBe('Total de votre commande: $1 234 567,89');
    done();
  });

  it('should result with payment token on successful when CVV is masked', async (done: DoneFn) => {
    configuration.message.options.maskCvv = true;
    await openCheckout(configuration);
    await createElementOnMessageEvent();
    await enterCardData(page, CARD_SUCCESSFUL, CVV_SUCCESSFUL_TOKEN);

    const cvvType: ElementFinder = await page.getCardsCvvElement();
    expect(await cvvType.getAttribute('type')).toEqual('password');

    await page.clickPayButton();

    const paymentTokenContainer: ElementFinder = await page.getPaymentToken();

    const data: string = await paymentTokenContainer.getText();
    const paymentResult: any = JSON.parse(data);
    expect(paymentResult.message).toEqual({
      error: null,
      token: 'SC8W8eCPd0ZdOSGZ',
      paymentMethod: 'Cards',
      saveInstrument: null,
      setInstrumentAsDefault: null,
    });
    expect(paymentResult.event).toEqual('TokenizationResult');

    done();
  });

  describe('[Е2Е TEST] SavedCardsComponent.', () => {
    beforeEach(() => {
      configuration.message.options.singleUseProfileToken = 'SPasd123ksdf12';
    });

    it('should show defaut card info when edit a default card.', async (done: DoneFn) => {
      configuration.message.options.showSaveCardCheckboxes = true;
      page = await openCheckout(configuration, true);

      await waitToBeClickable(page.getEditCardButtons().get(0));
      await page
        .getEditCardButtons()
        .get(0)
        .click();

      const defaultCardMessage: ElementFinder = await page.getDefaultCardMessage();
      expect((await page.getDefaultCardCheckbox(false)).isPresent()).toBeFalsy();
      expect(await defaultCardMessage.getText()).toBe('This is your default card');
      done();
    });

    it('should show save default card checkbox when edit non default card.', async (done: DoneFn) => {
      configuration.message.options.showSaveCardCheckboxes = true;
      page = await openCheckout(configuration, true);

      await waitToBeClickable(page.getEditCardButtons().get(1));
      await page
        .getEditCardButtons()
        .get(1)
        .click();

      await Promise.all([page.getDefaultCardMessage(), page.getDefaultCardCheckbox()]);

      done();
    });
  });

  async function expectNotPending(): Promise<void> {
    const [modalElement, cvv, card, cardName, cardDate] = await Promise.all([
      page.getModalElement(),
      page.getCardsCvvElement(),
      page.getCardsCardElement(),
      page.getCardsNameElement(),
      page.getCardsDateElement(),
    ]);

    const [
      modalElementClass,
      cvvReadOnly,
      cardReadOnly,
      cardNameReadOnly,
      cardDateReadOnly,
      cvvTabIndex,
      cardTabIndex,
      cardNameTabIndex,
      cardDateTabIndex,
    ] = await Promise.all([
      modalElement.getAttribute('class'),
      cvv.getAttribute('readOnly'),
      card.getAttribute('readOnly'),
      cardName.getAttribute('readOnly'),
      cardDate.getAttribute('readOnly'),
      cvv.getAttribute('tabIndex'),
      card.getAttribute('tabIndex'),
      cardName.getAttribute('tabIndex'),
      cardDate.getAttribute('tabIndex'),
    ]);

    expect(modalElementClass).not.toMatch('pending');
    expect(cvvReadOnly).not.toEqual('true');
    expect(cardReadOnly).not.toEqual('true');
    expect(cardNameReadOnly).not.toEqual('true');
    expect(cardDateReadOnly).not.toEqual('true');
    expect(cvvTabIndex).not.toEqual('-1');
    expect(cardTabIndex).not.toEqual('-1');
    expect(cardNameTabIndex).not.toEqual('-1');
    expect(cardDateTabIndex).not.toEqual('-1');
  }

  async function expectPending(): Promise<void> {
    const [modalElement, cvv, card, cardName, cardDate] = await Promise.all([
      page.getModalElement(),
      page.getCardsCvvElement(),
      page.getCardsCardElement(),
      page.getCardsNameElement(),
      page.getCardsDateElement(),
    ]);

    const [
      modalElementClass,
      cvvReadOnly,
      cardReadOnly,
      cardNameReadOnly,
      cardDateReadOnly,
      cvvTabIndex,
      cardTabIndex,
      cardNameTabIndex,
      cardDateTabIndex,
    ] = await Promise.all([
      modalElement.getAttribute('class'),
      cvv.getAttribute('readOnly'),
      card.getAttribute('readOnly'),
      cardName.getAttribute('readOnly'),
      cardDate.getAttribute('readOnly'),
      cvv.getAttribute('tabIndex'),
      card.getAttribute('tabIndex'),
      cardName.getAttribute('tabIndex'),
      cardDate.getAttribute('tabIndex'),
    ]);

    expect(modalElementClass).toMatch('pending');
    expect(cvvReadOnly).toEqual('true');
    expect(cardReadOnly).toEqual('true');
    expect(cardNameReadOnly).toEqual('true');
    expect(cardDateReadOnly).toEqual('true');
    expect(cvvTabIndex).toEqual('-1');
    expect(cardTabIndex).toEqual('-1');
    expect(cardNameTabIndex).toEqual('-1');
    expect(cardDateTabIndex).toEqual('-1');
  }
});

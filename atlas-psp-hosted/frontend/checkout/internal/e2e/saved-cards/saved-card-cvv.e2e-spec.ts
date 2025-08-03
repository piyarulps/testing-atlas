import { SavedCardsPage } from './saved-cards.po';
import {
  browser, ElementFinder, protractor, ProtractorExpectedConditions,
} from 'protractor';
import {
  createElementOnMessageEvent,
  expectStyleIsOutOfScreen,
  expectToContain,
  getEnvironmentPath,
  openCheckout,
  simulateCommunication,
  waitForAngular,
  waitForPresence,
} from '../e2e-util';

describe('[Е2Е TEST] SavedCardsComponent.', () => {
  let configuration: any;
  let page: SavedCardsPage;

  const CVV_SUCCESSFUL_TOKEN = '111';
  const CVV_EXPIRED_SUT_TOKEN = '333';
  const CVV_SAVED_CARD_SUCCESSFUL_3DS = '212';
  const CVV_FAILED_AUTHORIZATION = '311';
  const CVV_3DS_AUTH_FAILED = '911';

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
          currency: 'CAD',
          companyName: 'Overlanders shop',
          holderName: 'John Smith',
          environmentUrl: getEnvironmentPath(),
          preferredPaymentMethod: 'cards',
          billingAddress: {
            city: 'Pernik',
            zip: '2300',
            street: 'Ivan Rilski',
            country: 'US',
          },
          singleUseProfileToken: 'SCXA2ey53uP5dNe5',
          threeDS: { useThreeDSecureVersion2: false },
        },
      },
      replyEvent: 'reply-guid',
    };
    await openCheckout(configuration, true);
    page = new SavedCardsPage();
    await page.selectFirstCardForPayment();
    done();
  });

  it('should pay with existing card', async (done: DoneFn) => {
    await page.cvv(CVV_SUCCESSFUL_TOKEN);
    await page.clickPayButton();
    await simulateCommunication(flowControlSuccess);

    const [resultLabel, paymentInfo] = await Promise.all([
      page.getResultLabelElement(),
      page.getResultPaymentInfoElement(),
    ]);

    await Promise.all([expectToContain(resultLabel, 'Payment Successful'), expectToContain(paymentInfo, 'CAD 10.00')]);

    expect(await page.getPaymentResultDetailsText()).toEqual('CAD 10.00 was charged to **** **** **** 123');
    done();
  });

  it("should set 'pending' class to modal and disable selection of input fields after pay button click", async (done: DoneFn) => {
    const [modalElement, cardCvvInput] = await Promise.all([
      page.getModalElement(),
      page.getCardCvvInput(),
      page.cvv(CVV_SUCCESSFUL_TOKEN),
    ]);

    const [modalElementClass, cardCvvReadOnly, cardCvvTabIndex] = await Promise.all([
      modalElement.getAttribute('class'),
      cardCvvInput.getAttribute('readOnly'),
      cardCvvInput.getAttribute('tabIndex'),
    ]);

    expect(modalElementClass).not.toMatch('pending');
    expect(cardCvvReadOnly).not.toEqual('true');
    expect(cardCvvTabIndex).not.toEqual('-1');

    await page.clickPayButton();

    const [modalElementClassAfterClick, cardCvvReadOnlyAfterClick, cardCvvTabIndexAfterClick] = await Promise.all([
      modalElement.getAttribute('class'),
      cardCvvInput.getAttribute('readOnly'),
      cardCvvInput.getAttribute('tabIndex'),
    ]);

    expect(modalElementClassAfterClick).toMatch('pending');
    expect(cardCvvReadOnlyAfterClick).toEqual('true');
    expect(cardCvvTabIndexAfterClick).toEqual('-1');
    done();
  });

  it('should loose focus of clicked pay button', async (done: DoneFn) => {
    await page.cvv(CVV_SUCCESSFUL_TOKEN);

    const firstId: string = await browser.executeScript('return document.activeElement.id');
    const paymentButton: ElementFinder = await page.getPaymentButton();
    expect(await paymentButton.getAttribute('id')).not.toEqual(firstId);

    await page.clickPayButton();

    const secondId: string = await browser.executeScript('return document.activeElement.id');
    expect(await paymentButton.getAttribute('id')).not.toEqual(secondId);
    done();
  });

  it('should show failure page on correct card data and pay button click', async (done: DoneFn) => {
    await page.cvv(CVV_SUCCESSFUL_TOKEN);
    await page.clickPayButton();
    await simulateCommunication(flowControlFailure);
    await expectToContain(await page.getResultLabelElement(), 'Something Went Wrong');
    done();
  });

  it('should result with payment token on successful 3ds payment', async (done: DoneFn) => {
    await createElementOnMessageEvent();
    await page.cvv(CVV_SAVED_CARD_SUCCESSFUL_3DS);

    await page.clickPayButton();

    const paymentTokenContainer: ElementFinder = await page.getPaymentToken();
    await waitForPresence(paymentTokenContainer, 'Payment token container is not present.');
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
    await page.cvv(CVV_FAILED_AUTHORIZATION);
    await page.clickPayButton();

    const [resultLabel, resultNote] = await Promise.all([page.getResultLabelElement(), page.getResultPaymentNote()]);

    await Promise.all([
      expectToContain(resultLabel, 'Something Went Wrong'),
      expectToContain(resultNote, 'Connection problem detected. Please check your network connection and try again.'),
    ]);

    done();
  });

  it('should show failure screen for expired session', async (done: DoneFn) => {
    await page.cvv(CVV_EXPIRED_SUT_TOKEN);
    await page.clickPayButton();

    const [resultLabel, resultNote] = await Promise.all([page.getResultLabelElement(), page.getResultPaymentNote()]);

    await Promise.all([
      expectToContain(resultLabel, 'Payment session expired'),
      expectToContain(resultNote, 'Please reopen the payment form and try again.'),
    ]);

    done();
  });

  it('should show failure screen for 3DS error', async (done: DoneFn) => {
    await page.cvv(CVV_3DS_AUTH_FAILED);
    await page.clickPayButton();

    const [resultLabel, resultNote, paymentSelectionElement] = await Promise.all([
      page.getResultLabelElement(),
      page.getResultPaymentNote(),
      page.getPaymentSelectionElement(),
    ]);

    let secureText = '3D Secure authentication failed.';
    secureText += ' Please try again with the same card or another payment instrument.';

    await Promise.all([
      expectToContain(resultLabel, 'Something Went Wrong'),
      expectToContain(resultNote, secureText),
      expectStyleIsOutOfScreen(paymentSelectionElement),
    ]);

    done();
  });

  it("should show tooltip on 'cvv' icon click and remove it on tooltip close button click ", async (done: DoneFn) => {
    const cardCvvTooltipElement: ElementFinder = page.getCardsCvvTooltipElement();
    const cardCloseCvvTooltipButton: ElementFinder = page.getCardsCloseCvvTooltipButtonElement();

    expect(await cardCvvTooltipElement.isPresent()).toBeFalsy();

    const util: ProtractorExpectedConditions = protractor.ExpectedConditions;
    await Promise.all([
      page.clickCvvIcon(),
      waitForPresence(cardCvvTooltipElement, 'Card cvv tooltip is not present'),
      waitForPresence(cardCloseCvvTooltipButton, 'Card close cvv tooltip is not present'),
      page.clickCloseCvvTooltipButton(cardCloseCvvTooltipButton),
      browser.wait(util.stalenessOf(cardCvvTooltipElement), 3000, 'Card cvv tooltip is not closed.'),
    ]);

    done();
  });

  it('should set aria labels', async (done: DoneFn) => {
    const [editButton, cvv, payButton] = await Promise.all([
      page.getEditCardButton(),
      page.getCardCvvInput(),
      page.getPaymentButton(),
    ]);

    const [
      editButtonTabIndex,
      editButtonAriaLabel,
      cvvTabIndex,
      cvvAriaLabel,
      payButtonTabIndex,
      payButtonAriaLabel,
    ] = await Promise.all([
      editButton.getAttribute('tabindex'),
      editButton.getAttribute('aria-label'),
      cvv.getAttribute('tabindex'),
      cvv.getAttribute('aria-label'),
      payButton.getAttribute('tabindex'),
      payButton.getAttribute('aria-label'),
    ]);

    expect(editButtonTabIndex).toEqual('4');
    expect(editButtonAriaLabel).toEqual('Update');
    expect(cvvTabIndex).toEqual('6');
    expect(cvvAriaLabel).toEqual('CVV');
    expect(payButtonTabIndex).toEqual('32767');
    expect(payButtonAriaLabel).toEqual('Pay');
    done();
  });
});

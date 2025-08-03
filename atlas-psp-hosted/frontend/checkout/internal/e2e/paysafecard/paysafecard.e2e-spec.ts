import { ElementFinder } from 'protractor';
import { PaysafecardPage } from './paysafe.po';
import { PaysafeCheckoutPage } from '../app.po';
import {
  expectOneBrowserTab,
  expectStyleIsOutOfScreen,
  expectToContain,
  getEnvironmentPath,
  openCheckout,
  simulateCommunication,
  waitForAngular,
} from '../e2e-util';

describe('[Е2Е TEST] PaysafecardComponent.', () => {
  let configuration: any;
  let checkoutPage: PaysafeCheckoutPage;
  let paysafecardPage: PaysafecardPage;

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
          preferredPaymentMethod: 'paysafecard',
          paymentMethodDetails: {
            paysafecard: { consumerId: 'merchantclientid5HzDvoZSodKDJ7X7VQ' },
          },
          billingAddress: {
            city: 'Pernik',
            zip: '2300',
            street: 'Ivan Rilski',
            country: 'US',
          },
          threeDS: { useThreeDSecureVersion2: false },
        },
      },
      replyEvent: 'reply-guid',
    };
    checkoutPage = await openCheckout(configuration);
    paysafecardPage = new PaysafecardPage();
    done();
  });

  it('should make a payment', async (done: DoneFn) => {
    await paysafecardPage.getPaysafecardText();

    await checkoutPage.clickPayButton();
    await simulateCommunication(flowControlSuccess);

    const resultLabel: ElementFinder = await checkoutPage.getResultLabelElement();
    await Promise.all([expectToContain(resultLabel, 'Payment Successful'), expectOneBrowserTab()]);
    done();
  });

  it('should show failure screen', async (done: DoneFn) => {
    await paysafecardPage.getPaysafecardText();

    await checkoutPage.clickPayButton();
    await simulateCommunication(flowControlFailure);

    const [resultLabel, paymentMethodSelection] = await Promise.all([
      checkoutPage.getResultLabelElement(),
      checkoutPage.getPaymentMethodSelectionElement(),
    ]);
    await Promise.all([
      expectToContain(resultLabel, 'Something Went Wrong'),
      expectStyleIsOutOfScreen(paymentMethodSelection),
      expectOneBrowserTab(),
    ]);
    done();
  });
});

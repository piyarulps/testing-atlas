import { SavedCardsPage } from './saved-cards.po';
import {
  expectToContain,
  getEnvironmentPath,
  mockThreeDSecureUtilChallenge,
  mockThreeDSecureUtilStart,
  openCheckout,
  simulateCommunication,
  waitForAngular,
} from '../e2e-util';

describe('[Е2Е TEST] SavedCardsComponent with holder name.', () => {
  let configuration: any;
  let page: SavedCardsPage;

  const CVV_SUCCESSFUL_TOKEN = '111';
  const HOLDER_NAME = 'John Smith';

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
          accounts: {
            CC: 1010054910,
          },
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
          threeDS: { useThreeDSecureVersion2: true },
        },
      },
      replyEvent: 'reply-guid',
    };
    await openCheckout(configuration, true);
    await Promise.all([mockThreeDSecureUtilStart(), mockThreeDSecureUtilChallenge()]);
    page = new SavedCardsPage();
    done();
  });

  it('should collect holder name when paying with existing card without holder name and 3ds enabled', async (done: DoneFn) => {
    await page.selectCardForPayment(3);
    await page.cvv(CVV_SUCCESSFUL_TOKEN);
    await page.name(HOLDER_NAME);

    await page.clickPayButton();
    await simulateCommunication(flowControlSuccess);

    await expectPaymentResult();

    const detailsText: string = await page.getPaymentResultDetailsText();
    expect(detailsText).toEqual('CAD 10.00 was charged to **** **** **** 2135');
    done();
  });

  it('should collect holder name when paying with existing card with invalid holder name and 3ds enabled', async (done: DoneFn) => {
    await page.selectCardForPayment(0);
    await page.cvv(CVV_SUCCESSFUL_TOKEN);
    await page.name(HOLDER_NAME);

    await page.clickPayButton();
    await simulateCommunication(flowControlSuccess);

    await expectPaymentResult();
    const detailsText: string = await page.getPaymentResultDetailsText();
    expect(detailsText).toEqual('CAD 10.00 was charged to **** **** **** 123');
    done();
  });

  it('should not collect holder name when paying with existing card not supported for 3ds', async (done: DoneFn) => {
    await page.selectCardForPayment(2);
    await page.cvv(CVV_SUCCESSFUL_TOKEN);
    expect(page.getHolderNameElement().isPresent()).toBeFalsy();

    await page.clickPayButton();
    await simulateCommunication(flowControlSuccess);

    await expectPaymentResult();
    const detailsText: string = await page.getPaymentResultDetailsText();
    expect(detailsText).toEqual('CAD 10.00 was charged to **** **** **** 321');
    done();
  });

  it('should not collect holder name when paying with existing card with valid holder name and 3ds enabled', async (done: DoneFn) => {
    await page.selectCardForPayment(1);
    await page.cvv(CVV_SUCCESSFUL_TOKEN);
    expect(page.getHolderNameElement().isPresent()).toBeFalsy();

    await page.clickPayButton();
    await simulateCommunication(flowControlSuccess);

    await expectPaymentResult();
    const detailsText: string = await page.getPaymentResultDetailsText();
    expect(detailsText).toEqual('CAD 10.00 was charged to **** **** **** 4312');
    done();
  });

  it('should show failure page on correct card data and pay button click', async (done: DoneFn) => {
    await page.selectCardForPayment(3);
    await page.cvv(CVV_SUCCESSFUL_TOKEN);
    await page.name(HOLDER_NAME);

    await page.clickPayButton();

    await simulateCommunication(flowControlFailure);
    await expectToContain(await page.getResultLabelElement(), 'Something Went Wrong');
    done();
  });

  async function expectPaymentResult(): Promise<[void, void]> {
    const [resultLabel, paymentInfo] = await Promise.all([
      page.getResultLabelElement(),
      page.getResultPaymentInfoElement(),
    ]);

    return Promise.all([expectToContain(resultLabel, 'Payment Successful'), expectToContain(paymentInfo, 'CAD 10.00')]);
  }
});

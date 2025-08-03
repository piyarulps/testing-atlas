import { PaypalPage } from './paypal.po';
import { getEnvironmentPath, openCheckout, waitForAngular } from '../e2e-util';

describe('[Е2Е TEST] PaypalComponent.', () => {
  let configuration: any;
  let paypalPage: PaypalPage;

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
          currency: 'EUR',
          companyName: 'Overlanders shop',
          holderName: 'John Smith',
          environmentUrl: getEnvironmentPath(),
          preferredPaymentMethod: 'paypal',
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
    await openCheckout(configuration);
    paypalPage = new PaypalPage();
    done();
  });

  it('should render paypal button', async (done: DoneFn) => {
    await Promise.all([paypalPage.getPaypalPlaceholder(), paypalPage.getPaypalDiv()]);
    done();
  });
});

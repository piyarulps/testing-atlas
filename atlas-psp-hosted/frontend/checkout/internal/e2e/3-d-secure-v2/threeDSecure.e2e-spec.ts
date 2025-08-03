import { ElementFinder } from 'protractor';
import { PaysafeCheckoutPage } from '../app.po';
import {
  CHALLENGE_OPTIONS_ID,
  createElementOnMessageEvent,
  enterCardData,
  expectToContain,
  getEnvironmentPath,
  mockThreeDSecureUtilChallenge,
  mockThreeDSecureUtilStart,
  openCheckout,
  START_OPTIONS_ID,
  waitForAngular,
} from '../e2e-util';

describe('[Е2Е TEST] ThreeD Secure.', () => {
  const CVV = '411';
  const CARD_SUCCESSFUL = '4111111111111111';
  const environmentUrl: string = getEnvironmentPath();
  const expectedStartOptions: any = {
    apiKey: 'API KEY',
    options: {
      environment: environmentUrl.slice(0, environmentUrl.length - 1),
      accountId: 1010054910,
      card: {
        cardBin: CARD_SUCCESSFUL.slice(0, 6),
      },
    },
  };

  const expectedChallengeOptions: any = {
    apiKey: 'API KEY',
    options: {
      environment: environmentUrl.slice(0, environmentUrl.length - 1),
      sdkChallengePayload: 'sdkChallengePayload',
    },
  };

  const threeDSecureError: any = {
    code: '9501',
    detailedMessage: 'fail',
  };

  let page: PaysafeCheckoutPage;

  beforeAll(async (done: DoneFn) => {
    await waitForAngular();
    done();
  });

  beforeEach(async (done: DoneFn) => {
    const configuration: any = {
      event: 'Configuration',
      message: {
        apiKey: 'API KEY',
        options: {
          amount: '1000',
          currency: 'USD',
          companyName: 'Overlanders shop',
          accounts: {
            CC: 1010054910,
          },
          merchantUrl: 'merchant.com',
          holderName: 'John Smith',
          environmentUrl: getEnvironmentPath(),
          preferredPaymentMethod: 'cards',
          threeDS: { useThreeDSecureVersion2: true },
        },
      },
      replyEvent: 'reply-guid',
    };
    page = await openCheckout(configuration, true);
    done();
  });

  it('should go through full 3DS v2 flow with supported card and pay button click', (done: DoneFn) => {
    mock3DS()
      .then(async () => {
        await enterCardData(page, CARD_SUCCESSFUL, CVV);
        await page.clickPayButton();

        const [startOptions, challangeOptions, paymentToken] = await getResult(page);
        expect(startOptions).toEqual(JSON.stringify(expectedStartOptions));
        expect(challangeOptions).toEqual(JSON.stringify(expectedChallengeOptions));
        await expectToContain(paymentToken, 'SCKhgbHRqoH6RE2S');
        done();
      })
      .catch((error: any) => {
        fail(`Unexpected error occurred. ${error}`);
      });
  });

  it('should go through frictionless 3DS v2 flow with supported card and pay button click', (done: DoneFn) => {
    mock3DS()
      .then(async () => {
        await enterCardData(page, CARD_SUCCESSFUL);
        await page.clickPayButton();

        const [startOptions, challangeOptions, paymentToken] = await getResult(page);
        expect(startOptions).toEqual(JSON.stringify(expectedStartOptions));
        expect(challangeOptions).toEqual('');
        await expectToContain(paymentToken, 'SC8W8eCPd0ZdOSGZ');
        done();
      })
      .catch((error: any) => {
        fail(`Unexpected error occurred. ${error}`);
      });
  });

  it('should go through tokenization without 3DS with unsupported card brand and pay button click', (done: DoneFn) => {
    mock3DS()
      .then(async () => {
        await enterCardData(page, '6011284890322468');
        await page.clickPayButton();

        const [startOptions, challangeOptions, paymentToken] = await getResult(page);
        expect(startOptions).toEqual('');
        expect(challangeOptions).toEqual('');
        await expectToContain(paymentToken, 'SC8W8eCPd0ZdOSGZ');
        done();
      })
      .catch((error: any) => {
        fail(`Unexpected error occurred. ${error}`);
      });
  });

  it('should go through tokenization without challenge when tokenize returns paymentToken', (done: DoneFn) => {
    mock3DS()
      .then(async () => {
        await enterCardData(page, CARD_SUCCESSFUL);
        await page.clickPayButton();

        const [startOptions, challangeOptions, paymentToken] = await getResult(page);
        expect(startOptions).toEqual(JSON.stringify(expectedStartOptions));
        expect(challangeOptions).toEqual('');
        await expectToContain(paymentToken, 'SC8W8eCPd0ZdOSGZ');
        done();
      })
      .catch((error: any) => {
        fail(`Unexpected error occurred. ${error}`);
      });
  });

  it('should fail tokenization when threedsecure.start returns error', async (done: DoneFn) => {
    mock3DS(threeDSecureError)
      .then(async () => {
        await enterCardData(page, CARD_SUCCESSFUL, CVV);
        await page.clickPayButton();

        const [startOptions, challangeOptions] = await Promise.all([
          page.getElementTextById(START_OPTIONS_ID),
          page.getElementTextById(CHALLENGE_OPTIONS_ID),
          expectPaymentToken(page, done, {
            code: '9111',
            detailedMessage: 'Invalid merchant configuration setup.',
          }),
        ]);
        expect(startOptions).toEqual(JSON.stringify(threeDSecureError));
        expect(challangeOptions).toEqual('');
      })
      .catch((error: any) => {
        fail(`Unexpected error occurred. ${error}`);
      });
  });

  it('should fail tokenization when threedsecure.start returns loading error', async (done: DoneFn) => {
    const loadingError: any = {
      code: '9014',
      detailedMessage: 'error',
    };
    mock3DS(loadingError)
      .then(async () => {
        await enterCardData(page, CARD_SUCCESSFUL, CVV);
        await page.clickPayButton();

        const [startOptions, challangeOptions] = await Promise.all([
          page.getElementTextById(START_OPTIONS_ID),
          page.getElementTextById(CHALLENGE_OPTIONS_ID),
          expectPaymentToken(page, done, {
            code: '9110',
            detailedMessage: 'Unable to initiate ThreeDs SDK.',
          }),
        ]);

        expect(startOptions).toEqual(JSON.stringify(loadingError));
        expect(challangeOptions).toEqual('');
        done();
      })
      .catch((error: any) => {
        fail(`Unexpected error occurred. ${error}`);
      });
  });

  it('should fail tokenization when threedsecure.challenge returns error', async (done: DoneFn) => {
    mock3DS(null, threeDSecureError)
      .then(async () => {
        await enterCardData(page, CARD_SUCCESSFUL, CVV);
        await page.clickPayButton();

        const [startOptions, challangeOptions] = await Promise.all([
          page.getElementTextById(START_OPTIONS_ID),
          page.getElementTextById(CHALLENGE_OPTIONS_ID),
          expectPaymentToken(page, done, {
            code: '9114',
            detailedMessage: 'Unable to initiate ThreeDs SDK challenge.',
          }),
        ]);

        expect(startOptions).toEqual(JSON.stringify(expectedStartOptions));
        expect(challangeOptions).toEqual(JSON.stringify(threeDSecureError));
        done();
      })
      .catch((error: any) => {
        fail(`Unexpected error occurred. ${error}`);
      });
  });

  it('should fail tokenization when tokenize fails', (done: DoneFn) => {
    mock3DS()
      .then(async () => {
        await enterCardData(page, CARD_SUCCESSFUL, '131');
        await page.clickPayButton();

        const [startOptions, challangeOptions, paymentToken] = await Promise.all([
          page.getElementTextById(START_OPTIONS_ID),
          page.getElementTextById(CHALLENGE_OPTIONS_ID),
          page.getPaymentToken(false),
        ]);

        expect(startOptions).toEqual(JSON.stringify(expectedStartOptions));
        expect(challangeOptions).toEqual('');
        expect(paymentToken.isPresent()).toBeFalsy();
        done();
      })
      .catch((error: any) => {
        fail(`Unexpected error occurred. ${error}`);
      });
  });

  it('should fail tokenization when authenticate fails', (done: DoneFn) => {
    mock3DS()
      .then(async () => {
        await enterCardData(page, CARD_SUCCESSFUL, '511');
        await page.clickPayButton();

        const [startOptions, challangeOptions] = await Promise.all([
          page.getElementTextById(START_OPTIONS_ID),
          page.getElementTextById(CHALLENGE_OPTIONS_ID),
          expectPaymentToken(page, done, {
            code: '9013',
            detailedMessage: 'Invalid apiKey parameter.',
          }),
        ]);

        expect(startOptions).toEqual(JSON.stringify(expectedStartOptions));
        expect(challangeOptions).toEqual(JSON.stringify(expectedChallengeOptions));
        done();
      })
      .catch((error: any) => {
        fail(`Unexpected error occurred. ${error}`);
      });
  });

  async function mock3DS(startError?: any, challangeError?: any): Promise<any> {
    try {
      if (startError) {
        await mockThreeDSecureUtilStart(startError);
      } else {
        await mockThreeDSecureUtilStart();
      }
      if (challangeError) {
        await mockThreeDSecureUtilChallenge(challangeError);
      } else {
        await mockThreeDSecureUtilChallenge();
      }
      return createElementOnMessageEvent();
    } catch (error) {
      fail(`Unable to set up test: ${error}`);
      return false;
    }
  }
});

function getResult(page: PaysafeCheckoutPage): Promise<[string, string, ElementFinder]> {
  return Promise.all([
    page.getElementTextById(START_OPTIONS_ID),
    page.getElementTextById(CHALLENGE_OPTIONS_ID),
    page.getPaymentToken(),
  ]);
}

async function expectPaymentToken(page: PaysafeCheckoutPage, done: DoneFn, expectedError: any): Promise<void> {
  (await page.getPaymentToken())
    .getText()
    .then((text: string) => {
      const data: any = JSON.parse(text);
      const { error } = data.message;
      expect(error.code).toBe(expectedError.code);
      expect(error.detailedMessage).toBe(expectedError.detailedMessage);
      done();
    })
    .catch((ex: any) => {
      fail(`Unexpected error occurred. ${ex}`);
    });
}

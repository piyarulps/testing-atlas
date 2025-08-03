import { ElementFinder } from 'protractor';
import { SavedCardsPage } from './saved-cards.po';
import {
  expectToContain, getEnvironmentPath, openCheckout, waitForAngular,
} from '../e2e-util';

describe('[Е2Е TEST] SavedCardsComponent.', () => {
  let configuration: any;
  let page: SavedCardsPage;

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
    done();
  });

  it('should make payment button disabled', async (done: DoneFn) => {
    const disabled: string = await page.checkPaymentButtonDisabledState();
    expect(disabled).toBeTruthy();
    done();
  });

  it('should navigate to edit card page', async (done: DoneFn) => {
    await page.clickFirstCardEditButton();
    const [cardDate, cardsForm] = await Promise.all([page.getCardDateInput(), page.getCardsFormCardInput()]);

    const [cardDateValue, cardsFormValue] = await Promise.all([
      cardDate.getAttribute('value'),
      cardsForm.getAttribute('value'),
    ]);
    expect(cardDateValue).toBe('02 / 90');
    expect(cardsFormValue).toBe('**** **** **** 123');
    done();
  });

  it('should navigate to delete card page', async (done: DoneFn) => {
    await page.clickFirstCardDeleteButton();
    const [deleteCardDigitsContainer] = await Promise.all([
      page.getDeleteCardDigitsContainer(),
      page.getDeletePageTitle(),
    ]);

    await expectToContain(deleteCardDigitsContainer, '**** **** **** 123');
    done();
  });

  it('should pay with new card', async (done: DoneFn) => {
    await page.clickPayWithNewCardButton();
    const [cardPageTitle, cardsForm, cardDate, cardCvv] = await Promise.all([
      page.getCardPageTitleElement(),
      page.getCardsFormCardInput(),
      page.getCardDateInput(),
      page.getCardCvvInput(),
    ]);

    const [cardsFormValue, cardDateValue, cardCvvValue] = await Promise.all([
      cardsForm.getAttribute('value'),
      cardDate.getAttribute('value'),
      cardCvv.getAttribute('value'),
    ]);

    await expectToContain(cardPageTitle, 'Card Information');
    expect(cardsFormValue).toBe('');
    expect(cardDateValue).toBe('');
    expect(cardCvvValue).toBe('');
    done();
  });

  it('should pay with existing card', async (done: DoneFn) => {
    await page.selectFirstCardForPayment();

    const [cardPageTitle, endsWith, cardExpires] = await Promise.all([
      page.getCardPageTitleElement(),
      page.getEndsWithContainer(),
      page.getCardExpiresContainer(),
      page.getCardCvvInput(),
    ]);

    await Promise.all([
      expectToContain(cardPageTitle, 'Card Information'),
      expectToContain(endsWith, '123'),
      expectToContain(cardExpires, 'Expires 02/2090'),
    ]);

    done();
  });

  it('should prevent paying with expired card', async (done: DoneFn) => {
    await page.selectLastCardForPayment();
    await expectToContain(await page.getCardPageTitleElement(), 'Select Payment Card');
    done();
  });

  it('should create scroll area for saved card list', async (done: DoneFn) => {
    const savedCardListContainer: ElementFinder = await page.getSavedCardListContainer();
    const [size, scrollHeightString] = await Promise.all([
      savedCardListContainer.getSize(),
      savedCardListContainer.getAttribute('scrollHeight'),
    ]);

    expect(parseInt(scrollHeightString, 10)).toBeGreaterThan(size.height);
    done();
  });
});

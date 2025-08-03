import { ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { SavedCardsService } from 'internal/src/app/cards/saved-cards.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TestBed } from '@angular/core/testing';
import { CardExpiry, SavedCard } from 'internal/src/app/shared/models/saved-card';

describe('[UNIT TEST] SavedCardsService.', () => {
  let savedCardsService: SavedCardsService;
  let setupConfig: SetupConfigProvider;

  const savedCards: SavedCard[] = [
    {
      lastDigits: '4312',
      cardExpiry: { month: '11', year: '2025' },
      holderName: 'John',
      cardBin: '423456',
      paymentToken: 'SC0t42HQlmUjgwiP',
    },
    {
      lastDigits: '1233',
      cardExpiry: { month: '2', year: '2020' },
      holderName: 'Max',
      cardBin: '414114',
      paymentToken: 'SCXA2ey53uP5dNe5',
    },
    {
      lastDigits: '1112',
      cardExpiry: { month: '2', year: '2017' },
      holderName: 'Peter',
      cardBin: '414114',
      paymentToken: 'SCeg3CmWsigwkAwz',
    },
  ];

  beforeEach(() => {
    setupConfig = jasmine.createSpyObj('SetupConfigProvider', ['getClientInfo']);
    setupConfig.savedCards = savedCards;

    TestBed.configureTestingModule({
      providers: [
        SavedCardsService,
        ModalStateService,
        NavigationService,
        { provide: SetupConfigProvider, useValue: setupConfig },
      ],
    }).compileComponents();
    savedCardsService = TestBed.get(SavedCardsService);
    setupConfig = TestBed.get(SetupConfigProvider);
  });

  it('should add leading zero to card expiry', () => {
    savedCardsService.selectCard(1);
    expect(savedCardsService.selectedCard.getValue().cardExpiry.month).toBe('02');
  });

  it('should mark selected card', () => {
    savedCardsService.selectCard(1);

    expect(savedCardsService.selectedCard.getValue()).toEqual(setupConfig.savedCards[1]);
  });

  it('should delete card', () => {
    savedCardsService.selectCard(0);
    expect(setupConfig.savedCards.length).toBe(3);
    savedCardsService.deleteLocalCard();

    expect(setupConfig.savedCards.length).toBe(2);
  });

  it('should determine if saved card storage is empty', () => {
    savedCardsService.selectCard(0);
    expect(savedCardsService.savedCardsEmpty()).toBeFalsy();

    deleteAllCards();

    expect(savedCardsService.savedCardsEmpty()).toBeTruthy();
  });

  it('should update card expiry', () => {
    const cardExpiry: CardExpiry = {
      month: '12',
      year: '2030',
    };
    savedCardsService.selectCard(0);

    savedCardsService.updateCard(cardExpiry, false);

    const actualCardExpiry: CardExpiry = savedCardsService.selectedCard.getValue().cardExpiry;
    expect(actualCardExpiry.month).toEqual(cardExpiry.month);
    expect(actualCardExpiry.year).toEqual(cardExpiry.year);
  });

  it('should update card as default and correctly order the list of cards', () => {
    const expectedDefaultCard: SavedCard = setupConfig.savedCards[1];

    savedCardsService.selectCard(1);
    savedCardsService.updateCard(savedCardsService.selectedCard.getValue().cardExpiry, true);

    expect(setupConfig.savedCards[0]).toEqual(expectedDefaultCard);
    expect(setupConfig.savedCards[0].defaultCardIndicator).toBeTruthy();
    expect(setupConfig.savedCards[1].defaultCardIndicator).toBeFalsy();
    expect(setupConfig.savedCards[2].defaultCardIndicator).toBeFalsy();
  });

  const deleteAllCards: Function = (): void => {
    savedCards.forEach(() => {
      savedCardsService.deleteLocalCard();
      savedCardsService.selectCard(0);
    });
  };
});

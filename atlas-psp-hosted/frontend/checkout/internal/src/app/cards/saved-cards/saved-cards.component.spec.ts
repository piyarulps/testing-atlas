import { CardsModule } from 'internal/src/app/cards/cards.module';
import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { Route } from 'internal/src/app/routing/routing';
import { SavedCardsComponent } from 'internal/src/app/cards/saved-cards/saved-cards.component';
import { SavedCardsService } from 'internal/src/app/cards/saved-cards.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TRANSLATIONS } from 'internal/src/app/shared/translations';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';

import any = jasmine.any;
import createSpyObj = jasmine.createSpyObj;

describe('[UNIT TEST] SavedCardsComponent.', () => {
  let component: SavedCardsComponent;
  let fixture: ComponentFixture<SavedCardsComponent>;
  let modalStateService: jasmine.SpyObj<ModalStateService>;
  let savedCardsService: jasmine.SpyObj<SavedCardsService>;
  let navigationService: jasmine.SpyObj<NavigationService>;
  let setupConfig: jasmine.SpyObj<SetupConfigProvider>;
  let clickProcessingService: jasmine.SpyObj<ClickProcessingService>;

  const createComponent: Function = (): void => {
    fixture = TestBed.createComponent(SavedCardsComponent);
    component = fixture.componentInstance;
  };

  const createSpies: Function = (): void => {
    modalStateService = createSpyObj('ModalStateService', [
      'subscribeForCheckoutFormStateChanges',
      'setCheckoutFormState',
      'setModalState',
      'subscribeForModalStateContextChanges',
      'isPending',
      'isDisabled',
    ]);
    navigationService = createSpyObj('NavigationService', ['subscribeForNavigationEnd', 'navigate']);
    setupConfig = createSpyObj('SetupConfigProvider', ['getBillingAddress', 'getHolderName']);
    clickProcessingService = jasmine.createSpyObj('ClickProcessingService', ['onPayButtonClick', 'processClick']);
    setupConfig.translation = TRANSLATIONS.en_US;
    setupConfig.displayCurrency = 'HUF';
    setupConfig.displayAmount = '43.21';
    setupConfig.savedCards = [
      {
        lastDigits: '1233',
        cardExpiry: { month: '02', year: '2020', expired: false },
        holderName: 'Max',
        cardBin: '414114',
        paymentToken: 'SCXA2ey53uP5dNe5',
      },
      {
        lastDigits: '4321',
        cardExpiry: { month: '03', year: '2017', expired: true },
        holderName: 'Jane',
        cardBin: '234578',
        paymentToken: 'SPxnupqNbUvBQDvP',
      },
    ];
  };

  const createServices: Function = (): void => {
    savedCardsService = TestBed.get(SavedCardsService);
  };

  const configureTest: Function = (): void => {
    TestBed.configureTestingModule({
      imports: [CardsModule],
      providers: [
        { provide: ClickProcessingService, useValue: clickProcessingService },
        { provide: ModalStateService, useValue: modalStateService },
        { provide: NavigationService, useValue: navigationService },
        { provide: SetupConfigProvider, useValue: setupConfig },
      ],
    });
  };

  beforeEach(async(() => {
    createSpies();
    configureTest();
    createServices();
    createComponent();
  }));

  it('should initialize component with saved cards', async(() => {
    fixture.detectChanges();

    expect(component).toBeDefined();
    expect(modalStateService.setModalState).toHaveBeenCalledWith(ModalState.DISABLED);
    expect(navigationService.subscribeForNavigationEnd).toHaveBeenCalledWith(any(Function));
  }));

  it('should enable button when saved cards route is left', async(() => {
    navigationService.subscribeForNavigationEnd.and.callFake((callback: Function) => {
      callback();
    });
    fixture.detectChanges();

    fixture.whenStable().then(() => {
      expect((modalStateService as any).setModalState.calls.count()).toEqual(2);
      expect(modalStateService.setModalState).toHaveBeenCalledWith(ModalState.DEFAULT);
    });
  }));

  it('should disable button when saved card navigation ends', async(() => {
    navigationService.subscribeForNavigationEnd.and.callFake((callback: Function) => {
      callback(Route.SAVED_CARDS);
    });
    fixture.detectChanges();

    fixture.whenStable().then(() => {
      expect((modalStateService as any).setModalState.calls.count()).toEqual(2);
      expect(modalStateService.setModalState).toHaveBeenCalledWith(ModalState.DISABLED);
    });
  }));

  it('should initialize payment button', () => {
    fixture.detectChanges();
    const paymentButtonSelector = 'checkout-button-area #payment-button-label';
    const paymentButtonLabel: string = fixture.nativeElement.querySelector(paymentButtonSelector).innerHTML;
    expect(paymentButtonLabel).toBe(component.setupConfigProvider.translation.paymentButtonLabel);
  });

  it('should initialize order total', () => {
    fixture.detectChanges();
    const orderTotal: string = fixture.nativeElement.querySelector('checkout-button-area .order-total').innerText;
    const currency: string = component.setupConfigProvider.displayCurrency;
    const amount: string = component.setupConfigProvider.displayAmount;
    expect(orderTotal).toBe(`${component.setupConfigProvider.translation.orderTotal}: ${currency} ${amount}`);
  });

  it('should initialize button area with custom button label', () => {
    const newButtonLabel = 'Some new label';
    component.setupConfigProvider.buttonLabel = newButtonLabel;
    fixture.detectChanges();
    const paymentButtonSelector = 'checkout-button-area #payment-button-label';
    const paymentButtonLabel: string = fixture.nativeElement.querySelector(paymentButtonSelector).innerHTML;
    expect(paymentButtonLabel).toBe(newButtonLabel);

    const orderTotal: string = fixture.nativeElement.querySelector('checkout-button-area .order-total').innerText;
    const currency: string = component.setupConfigProvider.displayCurrency;
    const amount: string = component.setupConfigProvider.displayAmount;
    expect(orderTotal).toBe(`${component.setupConfigProvider.translation.orderTotal}: ${currency} ${amount}`);
  });

  it('should pay with new card', async(() => {
    fixture.detectChanges();

    component.addNewCard();

    expect(navigationService.navigate).toHaveBeenCalledWith(Route.SAVED_CARD_NEW_CARD);
  }));

  it('should edit card', async(() => {
    spyOn(savedCardsService, 'selectCard');
    fixture.detectChanges();

    component.editCard(0);

    expect(savedCardsService.selectCard).toHaveBeenCalledWith(0);
    expect(navigationService.navigate).toHaveBeenCalledWith(Route.SAVED_CARD_EDIT);
  }));

  it('should delete card', async(() => {
    spyOn(savedCardsService, 'selectCard');
    fixture.detectChanges();

    component.deleteCard(0);

    expect(savedCardsService.selectCard).toHaveBeenCalledWith(0);
    expect(navigationService.navigate).toHaveBeenCalledWith(Route.SAVED_CARD_DELETE);
  }));

  it('should select card for payment', async(() => {
    spyOn(savedCardsService, 'selectCard');
    fixture.detectChanges();

    component.selectCard(0);

    expect(savedCardsService.selectCard).toHaveBeenCalledWith(0);
    expect(navigationService.navigate).toHaveBeenCalledWith(Route.SAVED_CARD_CVV);
  }));

  it('should prevent selection when card is expired', async(() => {
    spyOn(savedCardsService, 'selectCard');
    fixture.detectChanges();

    component.selectCard(1);

    expect(savedCardsService.selectCard).not.toHaveBeenCalled();
    expect(navigationService.navigate).not.toHaveBeenCalled();
  }));

  it('should focus correct action on arrow right', () => {
    fixture.detectChanges();
    const savedCard = fixture.debugElement.nativeElement.querySelector('.saved-card-details-grid') as HTMLElement;
    savedCard.focus();

    component.onArrowRight();

    const updateCard = fixture.debugElement.nativeElement.querySelector('.actions-edit') as HTMLElement;
    expect(savedCard.getAttribute('tabindex')).toEqual('-1');
    expect(updateCard.getAttribute('tabindex')).toEqual('4');
    expect(fixture.debugElement.nativeElement.ownerDocument.activeElement).toEqual(updateCard);
  });

  it('should focus correct action on arrow left', () => {
    fixture.detectChanges();
    const savedCard = fixture.debugElement.nativeElement.querySelector('.saved-card-details-grid') as HTMLElement;
    savedCard.focus();

    component.onArrowLeft();

    const deleteCard = fixture.debugElement.nativeElement.querySelector('.actions-delete') as HTMLElement;
    expect(savedCard.getAttribute('tabindex')).toEqual('-1');
    expect(deleteCard.getAttribute('tabindex')).toEqual('4');
    expect(fixture.debugElement.nativeElement.ownerDocument.activeElement).toEqual(deleteCard);
  });
});

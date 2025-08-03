import { CardsModule } from 'internal/src/app/cards/cards.module';
import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { PaymentResultService } from 'internal/src/app/shared/services/payment-result.service';
import { Route } from 'internal/src/app/routing/routing';
import { SavedCard } from 'internal/src/app/shared/models/saved-card';
import { SavedCardDeleteComponent } from 'internal/src/app/cards/saved-card-delete/saved-card-delete.component';
import { SavedCardDeleteService } from 'internal/src/app/cards/saved-card-delete/saved-card-delete.service';
import { SavedCardsService } from 'internal/src/app/cards/saved-cards.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TRANSLATIONS } from 'internal/src/app/shared/translations';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { BehaviorSubject, of as observableOf, throwError as observableThrowError } from 'rxjs';
import { CheckoutFormState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { CommunicationError, ErrorType } from 'internal/src/app/shared/helpers/error-mapping.helper';
import { LogMessageEntity, LogType } from 'hosted-utils';

describe('[UNIT TEST] SavedCardDeleteComponent.', () => {
  let component: SavedCardDeleteComponent;
  let fixture: ComponentFixture<SavedCardDeleteComponent>;
  let savedCardsService: jasmine.SpyObj<SavedCardsService>;
  let clickProcessingService: jasmine.SpyObj<ClickProcessingService>;
  let navigationService: jasmine.SpyObj<NavigationService>;
  let setupConfig: jasmine.SpyObj<SetupConfigProvider>;
  let modalStateService: jasmine.SpyObj<ModalStateService>;
  let paymentResultService: jasmine.SpyObj<PaymentResultService>;
  let savedCardDeleteService: jasmine.SpyObj<SavedCardDeleteService>;
  let internalLoggerService: jasmine.SpyObj<InternalLoggerService>;
  let hostElement: any;
  let internalLoggerServiceLogSpy: jasmine.Spy;

  const card: SavedCard = {
    cardExpiry: { year: '2021', month: '05' },
    lastDigits: '3434',
    holderName: 'John Doe',
    cardBin: '423456',
    paymentToken: 'SC0t42HQlmUjgwiP',
  };

  const createSpies: Function = (): void => {
    savedCardsService = jasmine.createSpyObj('SavedCardsService', ['savedCardsEmpty']);
    savedCardsService.selectedCard = new BehaviorSubject<SavedCard>(card);
    savedCardDeleteService = jasmine.createSpyObj('SavedCardDeleteService', ['deleteCard']);

    clickProcessingService = jasmine.createSpyObj('ClickProcessingService', ['onPayButtonClick']);
    navigationService = jasmine.createSpyObj('NavigationService', ['navigate', 'navigateBack']);
    modalStateService = jasmine.createSpyObj('ModalStateService', [
      'isDisabled',
      'isPending',
      'setCheckoutFormState',
      'setModalState',
      'subscribeForModalStateContextChanges',
      'subscribeForCheckoutFormStateChanges',
    ]);
    paymentResultService = jasmine.createSpyObj('PaymentResultService', [
      'handleError',
      'isSessionExpiredError',
      'setFieldValidationClass',
    ]);
    modalStateService.paymentNote = '';
    setupConfig = jasmine.createSpyObj('SetupConfigProvider', ['getBillingAddress', 'getHolderName']);
    setupConfig.translation = TRANSLATIONS.en_US;
    setupConfig.savedCards = [card];
    internalLoggerService = jasmine.createSpyObj('InternalLoggerService', ['log']);
    internalLoggerServiceLogSpy = internalLoggerService.log;
  };

  const configureTest: Function = (): void => {
    TestBed.configureTestingModule({
      imports: [CardsModule],
      providers: [
        { provide: ClickProcessingService, useValue: clickProcessingService },
        { provide: NavigationService, useValue: navigationService },
        { provide: SetupConfigProvider, useValue: setupConfig },
        { provide: ModalStateService, useValue: modalStateService },
        { provide: SavedCardsService, useValue: savedCardsService },
        { provide: SavedCardDeleteService, useValue: savedCardDeleteService },
        { provide: InternalLoggerService, useValue: internalLoggerService },
        { provide: PaymentResultService, useValue: paymentResultService },
      ],
    });
  };

  const createComponent: Function = (): void => {
    fixture = TestBed.createComponent(SavedCardDeleteComponent);
    component = fixture.componentInstance;
    hostElement = fixture.nativeElement;
  };

  beforeEach(async(() => {
    createSpies();
    configureTest();
    createComponent();
  }));

  it('should initialize component and display card to be deleted', async(() => {
    fixture.detectChanges();

    fixture.whenStable().then(() => {
      expect(hostElement.querySelector('#delete-card-digits').innerHTML.trim()).toBe(
        `**** **** **** ${card.lastDigits}`,
      );
    });
  }));

  it('should navigate back when done with delete', async(() => {
    savedCardDeleteService.deleteCard.and.returnValue(observableOf(true));
    savedCardsService.savedCardsEmpty.and.returnValue(false);
    fixture.detectChanges();

    component.confirmDelete();

    fixture.whenStable().then(() => {
      expect(savedCardDeleteService.deleteCard).toHaveBeenCalled();
      expect(navigationService.navigateBack).toHaveBeenCalled();
    });
  }));

  it('should navigate to new card when done with last card delete', async(() => {
    savedCardDeleteService.deleteCard.and.returnValue(observableOf(true));
    savedCardsService.savedCardsEmpty.and.returnValue(true);
    fixture.detectChanges();

    component.confirmDelete();

    fixture.whenStable().then(() => {
      expect(savedCardDeleteService.deleteCard).toHaveBeenCalled();
      expect(navigationService.navigate).toHaveBeenCalledWith(Route.CARDS);
    });
  }));

  it('should move to failure screen when remote delete fails', async(() => {
    navigationService = TestBed.get(NavigationService);
    modalStateService = TestBed.get(ModalStateService);
    savedCardDeleteService.deleteCard.and.returnValue(observableThrowError({}));
    fixture.detectChanges();

    component.confirmDelete();

    fixture.whenStable().then(() => {
      expect(savedCardDeleteService.deleteCard).toHaveBeenCalled();
      expect(modalStateService.paymentNote).toBe(setupConfig.translation.connectionError);
      expect(modalStateService.setCheckoutFormState).toHaveBeenCalledWith(
        CheckoutFormState.FAILURE_RESULT_SAVED_CARDS_TRY_AGAIN,
      );
      expect(navigationService.navigate).toHaveBeenCalledWith(Route.PAYMENT_RESULT);
    });
  }));

  it('should call modalStateService.handleError when SUT expires', async(() => {
    modalStateService = TestBed.get(ModalStateService);
    const error: CommunicationError = {
      type: ErrorType.Display,
      message: 'Error message',
    };
    savedCardDeleteService.deleteCard.and.returnValue(observableThrowError(error));
    paymentResultService.isSessionExpiredError.and.returnValue(true);
    fixture.detectChanges();

    component.confirmDelete();

    fixture.whenStable().then(() => {
      expect(savedCardDeleteService.deleteCard).toHaveBeenCalled();
      expect(paymentResultService.handleError).toHaveBeenCalledWith(error);
      expect(navigationService.navigate).not.toHaveBeenCalled();
    });
  }));

  it('should navigate back when canceling delete', async(() => {
    fixture.detectChanges();

    component.cancelDelete();

    fixture.whenStable().then(() => {
      expect(navigationService.navigateBack).toHaveBeenCalled();
    });
  }));

  it('should log failed to delete saved card', async(() => {
    savedCardDeleteService.deleteCard.and.returnValue(observableThrowError({}));
    fixture.detectChanges();

    component.confirmDelete();

    expect(internalLoggerServiceLogSpy).toHaveBeenCalledWith(
      new LogMessageEntity(LogType.CONVERSION, 'Failed to delete saved card.'),
    );
  }));

  it('should log successful delete of saved card', async(() => {
    savedCardDeleteService.deleteCard.and.returnValue(observableOf(true));
    fixture.detectChanges();

    component.confirmDelete();

    expect(internalLoggerServiceLogSpy).toHaveBeenCalledWith(
      new LogMessageEntity(LogType.CONVERSION, 'Successful delete of saved card.'),
    );
  }));
});

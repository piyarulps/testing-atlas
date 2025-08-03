import { CardsModule } from 'internal/src/app/cards/cards.module';
import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { FormGroup } from '@angular/forms';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { PaymentResultService } from 'internal/src/app/shared/services/payment-result.service';
import { SavedCardEditComponent } from 'internal/src/app/cards/saved-card-edit/saved-card-edit.component';
import { SavedCardEditService } from 'internal/src/app/cards/saved-card-edit/saved-card-edit.service';
import { SavedCardsService } from 'internal/src/app/cards/saved-cards.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TRANSLATIONS } from 'internal/src/app/shared/translations';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { CardExpiry, SavedCard } from 'internal/src/app/shared/models/saved-card';
import { CheckoutFormState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { CommunicationError, ErrorType } from 'internal/src/app/shared/helpers/error-mapping.helper';
import { LogMessageEntity, LogType } from 'hosted-utils';

describe('[UNIT TEST] SavedCardEditComponent.', () => {
  let component: SavedCardEditComponent;
  let fixture: ComponentFixture<SavedCardEditComponent>;
  let modalStateService: jasmine.SpyObj<ModalStateService>;
  let paymentResultService: jasmine.SpyObj<PaymentResultService>;
  let setupConfig: jasmine.SpyObj<SetupConfigProvider>;
  let clickProcessingService: jasmine.SpyObj<ClickProcessingService>;
  let savedCardsService: jasmine.SpyObj<SavedCardsService>;
  let navigationService: jasmine.SpyObj<NavigationService>;
  let savedCardEditService: jasmine.SpyObj<SavedCardEditService>;
  let internalLoggerService: jasmine.SpyObj<InternalLoggerService>;
  let card: SavedCard;
  let subscribeForCurrentRouteNavigation: jasmine.Spy;
  let hostElement: any;
  let sendUpdateCardRequestSpy: jasmine.Spy;
  let savedCardsSubscribeSpy: jasmine.Spy;
  let internalLoggerServiceLogSpy: jasmine.Spy;

  const createSpies: Function = (): void => {
    modalStateService = jasmine.createSpyObj('ModalStateService', [
      'isDisabled',
      'isPending',
      'setCheckoutFormState',
      'setModalState',
      'subscribeForCheckoutFormStateChanges',
      'subscribeForModalStateChange',
      'subscribeForModalStateContextChanges',
    ]);
    paymentResultService = jasmine.createSpyObj('PaymentResultService', [
      'handleError',
      'isSessionExpiredError',
      'setFieldValidationClass',
    ]);
    setupConfig = jasmine.createSpyObj('SetupConfigProvider', ['getBillingAddress', 'getHolderName']);

    savedCardEditService = jasmine.createSpyObj('SavedCardEditService', ['sendUpdateCardRequest']);
    sendUpdateCardRequestSpy = savedCardEditService.sendUpdateCardRequest;
    clickProcessingService = jasmine.createSpyObj('ClickProcessingService', ['onPayButtonClick']);
    setupConfig.translation = TRANSLATIONS.en_US;
    navigationService = jasmine.createSpyObj('NavigationService', [
      'navigate',
      'navigateBack',
      'subscribeForCurrentRouteNavigation',
      'subscribeForNavigationEnd',
    ]);
    subscribeForCurrentRouteNavigation = navigationService.subscribeForCurrentRouteNavigation;
    savedCardsService = jasmine.createSpyObj('SavedCardsService', ['selectedCard']);
    savedCardsService.selectedCard = jasmine.createSpyObj('BehaviorSubject', ['subscribe', 'send']);
    savedCardsSubscribeSpy = savedCardsService.selectedCard.subscribe as jasmine.Spy;
    savedCardsSubscribeSpy.and.callFake((processCardData: Function) => {
      processCardData(card);
    });
    internalLoggerService = jasmine.createSpyObj('InternalLoggerService', ['log']);
    internalLoggerServiceLogSpy = internalLoggerService.log;
  };

  const configureTest: Function = (): void => {
    TestBed.configureTestingModule({
      imports: [CardsModule],
      providers: [
        { provide: SavedCardsService, useValue: savedCardsService },
        { provide: ClickProcessingService, useValue: clickProcessingService },
        { provide: SetupConfigProvider, useValue: setupConfig },
        { provide: ModalStateService, useValue: modalStateService },
        { provide: NavigationService, useValue: navigationService },
        { provide: SavedCardEditService, useValue: savedCardEditService },
        { provide: InternalLoggerService, useValue: internalLoggerService },
        { provide: PaymentResultService, useValue: paymentResultService },
      ],
    });
  };

  const createComponent: Function = (): void => {
    fixture = TestBed.createComponent(SavedCardEditComponent);
    component = fixture.componentInstance;
    hostElement = fixture.nativeElement;
    component.ngOnInit();
  };

  beforeEach(async(() => {
    card = {
      cardExpiry: { year: '2021', month: '05' },
      lastDigits: '3434',
      holderName: 'John Doe',
      paymentToken: 'ABC4AFQQBC5UR5H',
      cardBin: '411111',
    };
    createSpies();
    configureTest();
    createComponent();
  }));

  it('should initialize component with edit card', async(() => {
    fixture.detectChanges();

    expect(component).toBeDefined();
    fixture.whenStable().then(() => {
      expect(hostElement.querySelector('#cards-form-name').value).toBe(card.holderName);
      expect(hostElement.querySelector('#cards-form-card').value).toBe(`**** **** **** ${card.lastDigits}`);
      expect(hostElement.querySelector('#cards-form-date').value).toBe('05 / 21');
      expect(hostElement.querySelector('#cards-form-default-card').checked).toBe(false);
    });
  }));

  it('should initialize component with default card', async(() => {
    card.defaultCardIndicator = true;
    fixture.detectChanges();

    expect(component).toBeDefined();
    fixture.whenStable().then(() => {
      expect(hostElement.querySelector('#cards-form-name').value).toBe(card.holderName);
      expect(hostElement.querySelector('#cards-form-card').value).toBe(`**** **** **** ${card.lastDigits}`);
      expect(hostElement.querySelector('#cards-form-date').value).toBe('05 / 21');
      expect(hostElement.querySelector('.default-card-label').innerHTML).toBe(
        setupConfig.translation.defaultCardInformation,
      );
    });
  }));

  it('should reset form when navigation changes or different card is selected', async(() => {
    fixture.detectChanges();

    const editedCard: SavedCard = card;
    editedCard.cardExpiry.year = '201';
    component.cardForm.controls.defaultCard.setValue(true);
    component.card = editedCard;

    subscribeForCurrentRouteNavigation.calls.argsFor(0)[0]();

    expect(hostElement.querySelector('#cards-form-date').value).toBe('05 / 1');
    expect(paymentResultService.setFieldValidationClass).toHaveBeenCalledWith('date', false);
    expect(hostElement.querySelector('#cards-form-default-card').checked).toBe(false);
  }));

  it('should mark card expiry as invalid', () => {
    card.cardExpiry.year = '201';
    fixture.detectChanges();

    component.confirmUpdate();

    expect(paymentResultService.setFieldValidationClass).toHaveBeenCalledWith('date', false);
    expect(component.cardForm.controls.date.invalid).toBeTruthy();
  });

  it('should navigate back when fields are vaild and save button is clicked', () => {
    sendUpdateCardRequestSpy.and.callFake(
      (cardExpiry: CardExpiry, defaultCardIndicator: boolean, onError: Function, onSuccess: Function) => {
        expect(cardExpiry).toEqual(card.cardExpiry);
        expect(defaultCardIndicator).toBeFalsy();
        onSuccess();
      },
    );

    component.confirmUpdate();

    expect(navigationService.navigateBack).toHaveBeenCalled();
  });

  it('should set invalid class to expiryDate on communication error fields', () => {
    const communicationError: CommunicationError = {
      type: ErrorType.Fields,
      invalidFields: ['date'],
    };
    sendUpdateCardRequestSpy.and.callFake(
      (cardExpiry: CardExpiry, defaultCardIndicator: boolean, onError: Function) => {
        onError(communicationError);
      },
    );
    paymentResultService.isSessionExpiredError.and.returnValue(true);

    component.confirmUpdate();

    expect(paymentResultService.handleError).toHaveBeenCalledWith(
      communicationError,
      jasmine.any(FormGroup),
      CheckoutFormState.FAILURE_RESULT_SAVED_CARDS_TRY_AGAIN,
    );
  });

  it('should navigate back when cancel button is clicked', () => {
    component.cancelUpdate();

    expect(navigationService.navigateBack).toHaveBeenCalled();
  });

  it('should change payment note and form state and navigate to payment result on connection error display', () => {
    const conncetionError = 'Connection problem detected. Please check your network connection and try again.';
    sendUpdateCardRequestSpy.and.callFake(
      (cardExpiry: CardExpiry, defaultCardIndicator: boolean, onError: Function) => {
        onError({
          type: ErrorType.Display,
          message: conncetionError,
        });
      },
    );

    component.cardForm.controls.date.setValue('12 / 30');
    component.confirmUpdate();
    expect(paymentResultService.handleError).toHaveBeenCalled();

    const expectedCardExpiry: CardExpiry = {
      month: '12',
      year: '2030',
    };
    expect(component.card.cardExpiry).toEqual(expectedCardExpiry);
  });

  it('should save form values on connection error display', () => {
    const conncetionError = 'Connection problem detected. Please check your network connection and try again.';
    sendUpdateCardRequestSpy.and.callFake(
      (cardExpiry: CardExpiry, defaultCardIndicator: boolean, onError: Function) => {
        onError({
          type: ErrorType.Display,
          message: conncetionError,
        });
      },
    );

    component.cardForm.controls.date.setValue('12 / 30');
    component.cardForm.controls.defaultCard.setValue(true);

    component.confirmUpdate();
    const expectedCardExpiry: CardExpiry = {
      month: '12',
      year: '2030',
    };
    expect(component.card.cardExpiry).toEqual(expectedCardExpiry);
    expect(component.card.defaultCardIndicator).toEqual(true);
  });

  it('should log failed to update saved card', () => {
    sendUpdateCardRequestSpy.and.callFake(
      (cardExpiry: CardExpiry, defaultCardIndicator: boolean, onError: Function) => {
        onError({
          type: ErrorType.Display,
          message: 'error',
        });
      },
    );

    component.confirmUpdate();

    expect(internalLoggerServiceLogSpy).toHaveBeenCalledWith(
      new LogMessageEntity(LogType.CONVERSION, 'Failed to update saved card.'),
    );
  });

  it('should log successful update of saved card', () => {
    sendUpdateCardRequestSpy.and.callFake(
      (cardExpiry: CardExpiry, defaultCardIndicator: boolean, onError: Function, onSuccess: Function) => {
        onSuccess();
      },
    );

    component.confirmUpdate();

    expect(internalLoggerServiceLogSpy).toHaveBeenCalledWith(
      new LogMessageEntity(LogType.CONVERSION, 'Successful update of saved card.'),
    );
  });
});

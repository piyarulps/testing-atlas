import { BehaviorSubject } from 'rxjs';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { CardsModule } from 'internal/src/app/cards/cards.module';
import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { FormGroup } from '@angular/forms';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { PaymentResultService } from 'internal/src/app/shared/services/payment-result.service';
import { Route } from 'internal/src/app/routing/routing';
import { SavedCard } from 'internal/src/app/shared/models/saved-card';
import { SavedCardCvvComponent } from 'internal/src/app/cards/saved-card-cvv/saved-card-cvv.component';
import { SavedCardsService } from 'internal/src/app/cards/saved-cards.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TokenizationService } from 'internal/src/app/cards/tokenization.service';
import { TRANSLATIONS } from 'internal/src/app/shared/translations';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import {
  BillingAddress,
  CommunicationProvider,
  ShippingAddress,
} from 'internal/src/app/shared/providers/communication.provider';
import {
  CardValidation,
  generateGUID,
  HostedError,
  HostedErrorEntity,
  LogMessageEntity,
  LogType,
  PAYSAFE_CHECKOUT,
} from 'hosted-utils';
import { CommunicationError, ErrorType } from 'internal/src/app/shared/helpers/error-mapping.helper';
import { ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';

const COMMUNICATION_ERROR: HostedErrorEntity = HostedError.createInvalidThreeDSAccountIdError();

describe('[UNIT TEST] SavedCardCvvComponent.', () => {
  let component: SavedCardCvvComponent;
  let fixture: ComponentFixture<SavedCardCvvComponent>;
  let savedCardsService: jasmine.SpyObj<SavedCardsService>;
  let navigationService: jasmine.SpyObj<NavigationService>;
  let setupConfig: jasmine.SpyObj<SetupConfigProvider>;
  let clickProcessing: jasmine.SpyObj<ClickProcessingService>;
  let modalStateService: jasmine.SpyObj<ModalStateService>;
  let paymentResultService: jasmine.SpyObj<PaymentResultService>;
  let tokenizationService: jasmine.SpyObj<TokenizationService>;
  let communicationProvider: jasmine.SpyObj<CommunicationProvider>;
  let internalLoggerService: jasmine.SpyObj<InternalLoggerService>;
  let hostElement: any;
  let onPayButtonClick: jasmine.Spy;
  let tokenizationServiceTokenizeSpy: jasmine.Spy;
  let communicationProviderSendTokenizationResultSpy: jasmine.Spy;
  let modalStateServiceSetModalStateSpy: jasmine.Spy;
  let subscribeForCurrentRouteNavigation: jasmine.Spy;
  let internalLoggerServiceLogSpy: jasmine.Spy;
  let isCardBrandSupportedByMerchantSpy: jasmine.Spy;

  const billingAddress: BillingAddress = {
    street: 'Some interesting street',
    street2: 'Some interesting street',
    zip: '2000',
    city: 'Montreal',
    state: 'QB',
    country: 'CA',
  };
  const shippingAddress: ShippingAddress = {
    recipientName: 'Brian Robinson',
    street: '4th Floor',
    street2: 'Unit #34',
    city: 'San Jose',
    country: 'US',
    zip: '95131',
    state: 'CA',
  };
  let selectedCardSubscribeSpy: jasmine.Spy;
  let getCardBrandSpy: jasmine.Spy;

  const card: SavedCard = {
    cardExpiry: { year: '2021', month: '05' },
    lastDigits: '3434',
    holderName: 'John Doe',
    paymentToken: 'ABC4AFQQBC5UR5H',
    cardBin: '411111',
  };

  const createComponent: Function = (): void => {
    fixture = TestBed.createComponent(SavedCardCvvComponent);
    component = fixture.componentInstance;
    component.ngOnInit();
    hostElement = fixture.nativeElement;
  };

  const createSpies: Function = (): void => {
    navigationService = jasmine.createSpyObj('NavigationService', ['navigate', 'subscribeForCurrentRouteNavigation']);
    subscribeForCurrentRouteNavigation = navigationService.subscribeForCurrentRouteNavigation;
    tokenizationService = jasmine.createSpyObj('TokenizationService', ['tokenizeSavedCard']);
    tokenizationServiceTokenizeSpy = tokenizationService.tokenizeSavedCard;
    communicationProvider = jasmine.createSpyObj('CommunicationProvider', ['sendTokenizationResult']);
    communicationProviderSendTokenizationResultSpy = communicationProvider.sendTokenizationResult;
    setupConfig = jasmine.createSpyObj('SetupConfigProvider', [
      'getBillingAddress',
      'getShippingAddress',
      'getHolderName',
      'getClientInfo',
    ]);
    setupConfig.translation = TRANSLATIONS.en_US;
    setupConfig.displayCurrency = 'HUF';
    setupConfig.displayAmount = '43.21';
    setupConfig.singleUseProfileToken = 'validToken';
    setupConfig.threeDSecureV2Details = {
      merchantEnabled: true,
      brandsToDeviceFingerprint: ['VISA', 'MASTERCARD', 'MAESTRO'],
    };
    setupConfig.getHolderName.and.returnValue('Joe Black');
    setupConfig.getClientInfo.and.returnValue({
      correlationId: 'instanceId',
      version: 'test version',
      invocationId: generateGUID(),
      appName: PAYSAFE_CHECKOUT,
    });
    setupConfig.accounts = { CC: 123 };
    setupConfig.savedCards = [
      {
        lastDigits: '1233',
        cardExpiry: { month: '02', year: '2020' },
        holderName: 'Max',
        cardBin: '414114',
        paymentToken: 'SCXA2ey53uP5dNe5',
      },
    ];
    setupConfig.getBillingAddress.and.returnValue(billingAddress);
    setupConfig.getShippingAddress.and.returnValue(shippingAddress);
    clickProcessing = jasmine.createSpyObj('ClickProcessingService', ['onPayButtonClick']);
    onPayButtonClick = clickProcessing.onPayButtonClick;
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
    modalStateServiceSetModalStateSpy = modalStateService.setModalState;
    internalLoggerService = jasmine.createSpyObj('InternalLoggerService', ['log']);
    internalLoggerServiceLogSpy = internalLoggerService.log;
    isCardBrandSupportedByMerchantSpy = spyOn(CardValidation, 'isCardBrandSupportedByMerchant').and.returnValue(false);
  };

  const createSelectedCardSpy: Function = (): void => {
    const selectedCard: jasmine.SpyObj<BehaviorSubject<SavedCard>> = jasmine.createSpyObj('BehaviorSubject', [
      'subscribe',
    ]);
    selectedCardSubscribeSpy = selectedCard.subscribe;
    selectedCardSubscribeSpy.and.callFake((subscriber: (savedCard: SavedCard) => void) => {
      subscriber(copyCard());
    });
    savedCardsService = jasmine.createSpyObj('SavedCardsService', ['']);
    savedCardsService.selectedCard = selectedCard;
    getCardBrandSpy = spyOn(CardValidation, 'getCardBrandValidationPatternByCardValue');
  };

  const configureTest: Function = (): void => {
    TestBed.configureTestingModule({
      imports: [CardsModule, BrowserAnimationsModule],
      providers: [
        { provide: NavigationService, useValue: navigationService },
        { provide: SetupConfigProvider, useValue: setupConfig },
        { provide: ClickProcessingService, useValue: clickProcessing },
        { provide: ModalStateService, useValue: modalStateService },
        { provide: CommunicationProvider, useValue: communicationProvider },
        { provide: TokenizationService, useValue: tokenizationService },
        { provide: SavedCardsService, useValue: savedCardsService },
        { provide: PaymentResultService, useValue: paymentResultService },
        { provide: InternalLoggerService, useValue: internalLoggerService },
      ],
    });
  };

  beforeEach(async(() => {
    createSpies();
    createSelectedCardSpy();
    configureTest();
    createComponent();
  }));

  it('should create component and display selected card data', () => {
    fixture.detectChanges();

    expect(hostElement.querySelector('#card-ends-with').innerHTML.trim()).toBe(
      `Ends with - <strong>${card.lastDigits}</strong>`,
    );
    expect(hostElement.querySelector('#card-expires').innerHTML.trim()).toBe(
      `Expires ${card.cardExpiry.month}/${card.cardExpiry.year}`,
    );
  });

  it('should navigate to edit page when edit button is clicked', () => {
    fixture.detectChanges();
    hostElement.querySelector('.actions-edit').focus();

    component.editCard();

    expect(navigationService.navigate).toHaveBeenCalledWith(Route.SAVED_CARD_CVV_EDIT);
  });

  it('should mark cvv as invalid', () => {
    fixture.detectChanges();

    onPayButtonClick.calls.argsFor(0)[0]();

    expect(modalStateService.setModalState).toHaveBeenCalledWith(ModalState.SHAKE);
    expect(component.form.controls.cvv.invalid).toBeTruthy();
    expect(paymentResultService.setFieldValidationClass).toHaveBeenCalledWith('cvv', false);
  });

  ['', 'A'].forEach((invalidHolderName) => {
    it('should mark holder name as invalid', async(() => {
      enableCollectingHolderName();

      fixture.detectChanges();
      setControl('name', invalidHolderName);

      onPayButtonClick.calls.argsFor(0)[0]();

      expect(modalStateService.setModalState).toHaveBeenCalledWith(ModalState.SHAKE);
      expect(component.form.controls.cvv.invalid).toBeTruthy();
      expect(component.form.controls.name.invalid).toBeTruthy();
      expect(paymentResultService.setFieldValidationClass).toHaveBeenCalledWith('cvv', false);
      expect(paymentResultService.setFieldValidationClass).toHaveBeenCalledWith('name', false);
    }));
  });

  it('should not request holder name when card brand is not supported for 3DS', () => {
    enableCollectingHolderName();
    isCardBrandSupportedByMerchantSpy.and.returnValue(false);

    fixture.detectChanges();
    expect(component.form.controls.name).toBeUndefined();
  });

  it('should not request holder name when holder name is present and valid', () => {
    enableCollectingHolderName('John Doe');

    fixture.detectChanges();
    expect(component.form.controls.name).toBeUndefined();
  });

  it('should request holder name when holder name is present and invalid', () => {
    const invalidHolderName = 'A';
    enableCollectingHolderName(invalidHolderName);

    fixture.detectChanges();
    expect(component.form.controls.name.value).toEqual(invalidHolderName);
  });

  it('should mark cvv as valid', () => {
    fixture.detectChanges();
    setControl('cvv', '123');
    onPayButtonClick.calls.argsFor(0)[0]();
    expect(modalStateService.setModalState).toHaveBeenCalledWith(ModalState.PENDING);
    expect(component.form.controls.cvv.valid).toBeTruthy();
    expect(paymentResultService.setFieldValidationClass).toHaveBeenCalledWith('cvv', true);
  });

  it('should mark cvv as valid', () => {
    enableCollectingHolderName();

    fixture.detectChanges();

    setControl('cvv', '123');
    setControl('name', 'John Doe');

    onPayButtonClick.calls.argsFor(0)[0]();

    expect(modalStateService.setModalState).toHaveBeenCalledWith(ModalState.PENDING);
    expect(component.form.controls.cvv.valid).toBeTruthy();
    expect(component.form.controls.name.valid).toBeTruthy();
    expect(paymentResultService.setFieldValidationClass).toHaveBeenCalledWith('cvv', true);
    expect(paymentResultService.setFieldValidationClass).toHaveBeenCalledWith('name', true);
  });

  it('should invoke tokenization on payment button click', () => {
    invokeOnPayButtonClickCallback();
    expect(tokenizationServiceTokenizeSpy).toHaveBeenCalled();
  });

  it('should change payment note and form state and navigate to payment result on communication error display', () => {
    expect(component.modalStateService.paymentNote).toBe(undefined);
    invokeOnPayButtonClickCallback();
    invokeTokenizeErrorCallback(ErrorType.Display);

    expect(paymentResultService.handleError).toHaveBeenCalledWith(
      {
        type: ErrorType.Display,
        message: 'Communication Error',
        error: COMMUNICATION_ERROR,
      },
      jasmine.any(FormGroup),
    );
  });

  it('should invoke communication provider on communication error callback', () => {
    invokeOnPayButtonClickCallback();
    expect(communicationProviderSendTokenizationResultSpy).not.toHaveBeenCalled();

    paymentResultService.isSessionExpiredError.and.returnValue(true);

    invokeTokenizeErrorCallback(ErrorType.Callback);

    expect(communicationProviderSendTokenizationResultSpy).toHaveBeenCalledWith(
      COMMUNICATION_ERROR,
      null,
      null,
      null,
      null,
    );
  });
  it('should update set invalid class to field on communication error fields', () => {
    invokeOnPayButtonClickCallback();
    expect(paymentResultService.setFieldValidationClass).toHaveBeenCalledWith('cvv', true);
    expect(modalStateServiceSetModalStateSpy).toHaveBeenCalledWith(ModalState.PENDING);

    invokeTokenizeErrorCallback(ErrorType.Fields);

    expect(paymentResultService.handleError).toHaveBeenCalledWith(
      {
        type: ErrorType.Fields,
        message: 'Communication Error',
        error: COMMUNICATION_ERROR,
        invalidFields: ['cvv'],
      },
      jasmine.any(FormGroup),
    );
  });

  it('should update invalid class to holder name field on communication error fields', () => {
    enableCollectingHolderName();
    fixture.detectChanges();

    setControl('name', 'John Field Error');
    invokeOnPayButtonClickCallback();

    expect(paymentResultService.setFieldValidationClass).not.toHaveBeenCalledWith('name', false);
    expect(modalStateServiceSetModalStateSpy).toHaveBeenCalledWith(ModalState.PENDING);

    invokeTokenizeErrorCallback(ErrorType.Fields, ['name']);

    expect(paymentResultService.handleError).toHaveBeenCalledWith(
      {
        type: ErrorType.Fields,
        message: 'Communication Error',
        error: COMMUNICATION_ERROR,
        invalidFields: ['name'],
      },
      jasmine.any(FormGroup),
    );
  });

  it('should not reset field validation state on shake after field backend error', () => {
    setControl('cvv', '311');
    fixture.detectChanges();
    invokeOnPayButtonClickCallback();
    expect(modalStateServiceSetModalStateSpy).toHaveBeenCalledWith(ModalState.PENDING);
    invokeTokenizeErrorCallback(ErrorType.Fields);

    expect(paymentResultService.handleError).toHaveBeenCalledWith(
      {
        type: ErrorType.Fields,
        message: 'Communication Error',
        error: COMMUNICATION_ERROR,
        invalidFields: ['cvv'],
      },
      jasmine.any(FormGroup),
    );
  });

  it('should not reset holder name field validation state on shake after field backend error', () => {
    enableCollectingHolderName();
    fixture.detectChanges();

    setControl('name', 'John Doe');
    setControl('cvv', '311');

    expect(paymentResultService.setFieldValidationClass).toHaveBeenCalledWith('name', true);
    invokeOnPayButtonClickCallback();
    expect(modalStateServiceSetModalStateSpy).toHaveBeenCalledWith(ModalState.PENDING);
    invokeTokenizeErrorCallback(ErrorType.Fields, ['name']);

    expect(paymentResultService.handleError).toHaveBeenCalledWith(
      {
        type: ErrorType.Fields,
        message: 'Communication Error',
        error: COMMUNICATION_ERROR,
        invalidFields: ['name'],
      },
      jasmine.any(FormGroup),
    );
  });

  it('should initialize payment button', () => {
    fixture.detectChanges();
    const paymentButtonSelector = 'checkout-button-area #payment-button-label';
    const paymentButtonLabel: string = hostElement.querySelector(paymentButtonSelector).innerHTML;
    expect(paymentButtonLabel).toBe(component.setupConfigProvider.translation.paymentButtonLabel);
  });

  it('should initialize order total', () => {
    fixture.detectChanges();
    const orderTotal: string = hostElement.querySelector('checkout-button-area .order-total').innerText;
    const currency: string = component.setupConfigProvider.displayCurrency;
    const amount: string = component.setupConfigProvider.displayAmount;
    expect(orderTotal).toBe(`${component.setupConfigProvider.translation.orderTotal}: ${currency} ${amount}`);
  });

  it('should initialize button area with custom button label', () => {
    const newButtonLabel = 'Some new label';
    component.setupConfigProvider.buttonLabel = newButtonLabel;
    fixture.detectChanges();
    const paymentButtonSelector = 'checkout-button-area #payment-button-label';
    const paymentButtonLabel: string = hostElement.querySelector(paymentButtonSelector).innerHTML;
    expect(paymentButtonLabel).toBe(newButtonLabel);

    const orderTotal: string = hostElement.querySelector('checkout-button-area .order-total').innerText;
    const currency: string = component.setupConfigProvider.displayCurrency;
    const amount: string = component.setupConfigProvider.displayAmount;
    expect(orderTotal).toBe(`${component.setupConfigProvider.translation.orderTotal}: ${currency} ${amount}`);
  });

  it('should subscribe for changes in the selected card', (done: DoneFn) => {
    selectedCardSubscribeSpy.and.callFake((subscriber: (savedCard: SavedCard) => void) => {
      subscriber(copyCard());
      expect(component.card).toEqual(card);
      expect(getCardBrandSpy).toHaveBeenCalledWith(card.cardBin);
      expect(component.cvvMask).toEqual([/\d/, /\d/, /\d/, /\d/]);
      done();
    });
    fixture.detectChanges();
  });

  it('should reset the cvv input when paying with saved card', () => {
    setControl('cvv', '12345');

    onPayButtonClick.calls.argsFor(0)[0]();

    expect(component.form.controls.cvv.valid).toBeFalsy();
    expect(paymentResultService.setFieldValidationClass).toHaveBeenCalledWith('cvv', false);

    subscribeForCurrentRouteNavigation.calls.argsFor(0)[0]();

    expect(component.form.controls.cvv.value).toBe('');
    expect(paymentResultService.setFieldValidationClass).toHaveBeenCalledWith('cvv', true);
    expect(hostElement.querySelector('#cards-form-cvv-container').classList).not.toContain('cards-form-compact-label');
  });

  it('should enable tooltip animation when icon is clicked', () => {
    fixture.detectChanges();
    expect(component.showTooltip).toBeFalsy();
    expect(component.disableTooltipAnimation).toBeFalsy();

    component.showTheTooltip();

    expect(component.showTooltip).toBeTruthy();
    expect(component.disableTooltipAnimation).toBeFalsy();
  });

  it('should reset the tooltip when navigation occurs', () => {
    fixture.detectChanges();
    expect(component.showTooltip).toBeFalsy();
    expect(component.disableTooltipAnimation).toBeFalsy();

    subscribeForCurrentRouteNavigation.calls.argsFor(0)[0]();

    expect(component.showTooltip).toBeFalsy();
    expect(component.disableTooltipAnimation).toBeTruthy();
  });

  it('should reset the name input when paying with saved card', () => {
    enableCollectingHolderName();
    fixture.detectChanges();

    setControl('name', '');

    onPayButtonClick.calls.argsFor(0)[0]();

    expect(component.form.controls.name.valid).toBeFalsy();
    expect(paymentResultService.setFieldValidationClass).toHaveBeenCalledWith('name', false);

    subscribeForCurrentRouteNavigation.calls.argsFor(0)[0]();

    expect(component.form.controls.name.value).toBe('');
    expect(paymentResultService.setFieldValidationClass).toHaveBeenCalledWith('name', true);
    expect(hostElement.querySelector('#cards-form-name-container').classList).not.toContain('cards-form-compact-label');
  });

  it('should log failed to receive payment token for saved card', () => {
    invokeOnPayButtonClickCallback();

    invokeTokenizeErrorCallback(ErrorType.Display);

    expect(internalLoggerServiceLogSpy).toHaveBeenCalledWith(
      new LogMessageEntity(LogType.CONVERSION, 'Failed to receive payment token for saved card.'),
    );
  });

  it('should log successful receiving of payment token for saved card', () => {
    invokeOnPayButtonClickCallback();

    invokeTokenizeSuccessCallback();

    expect(internalLoggerServiceLogSpy).toHaveBeenCalledWith(
      new LogMessageEntity(LogType.CONVERSION, 'Successful receiving of payment token for saved card.'),
    );
  });

  it('should call tokenize with billing and shipping address', () => {
    invokeOnPayButtonClickCallback();

    invokeTokenizeSuccessCallback();

    expect(tokenizationServiceTokenizeSpy.calls.argsFor(0)[4]).toBe(billingAddress);
    expect(tokenizationServiceTokenizeSpy.calls.argsFor(0)[5]).toBe(shippingAddress);
  });

  function invokeOnPayButtonClickCallback(): void {
    setControl('cvv', '311');
    const onPayButtonClickCallback: Function = onPayButtonClick.calls.argsFor(0)[0];
    onPayButtonClickCallback();
  }

  function invokeTokenizeErrorCallback(type: ErrorType, invalidFields: string[] = ['cvv']): void {
    const errorCallback: (
      communicationError: CommunicationError
    ) => void = tokenizationServiceTokenizeSpy.calls.argsFor(0)[6];
    const error: CommunicationError = {
      type,
      message: 'Communication Error',
      error: COMMUNICATION_ERROR,
      ...(type === ErrorType.Fields && { invalidFields }),
    };
    errorCallback(error);
  }

  function invokeTokenizeSuccessCallback(): void {
    const successCallback: (token: string) => void = tokenizationServiceTokenizeSpy.calls.argsFor(0)[7];
    successCallback('paymentToken');
  }

  function setControl(control: string, value: string): void {
    component.form.controls[control].setValue(value);
    component.form.controls[control].markAsDirty();
    component.form.controls[control].updateValueAndValidity();
  }

  function copyCard(): SavedCard {
    return JSON.parse(JSON.stringify(card));
  }

  function enableCollectingHolderName(holderName?: string): void {
    const config: SetupConfigProvider = TestBed.get(SetupConfigProvider);
    config.threeDS = { useThreeDSecureVersion2: true };
    isCardBrandSupportedByMerchantSpy.and.returnValue(true);
    selectedCardSubscribeSpy.and.callFake((subscriber: (savedCard: SavedCard) => void) => {
      const savedCardWithoutHolder: SavedCard = copyCard();
      savedCardWithoutHolder.holderName = holderName;
      subscriber(savedCardWithoutHolder);
    });
  }
});

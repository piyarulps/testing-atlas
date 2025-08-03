import { AccountDetailsComponent } from 'internal/src/app/direct-debit/account-details-component';
import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { CommonComponentsModule } from 'internal/src/app/shared/components/common.components.module';
import { CommonDirectivesModule } from 'internal/src/app/shared/directives/common.directives.module';
import { CommonModule } from '@angular/common';
import { CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';
import { DirectivesModule } from 'internal/src/app/directives/directives.module';
import { ErrorType } from 'internal/src/app/shared/helpers/error-mapping.helper';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TokenizationService } from 'internal/src/app/direct-debit/tokenization.service';
import { TRANSLATIONS } from 'internal/src/app/shared/translations';
import { ValidationService } from 'internal/src/app/direct-debit/validation.service';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { LogMessageEntity, LogType } from 'hosted-utils';
import { ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';

describe('[UNIT TEST] AccountDetailsComponent.', () => {
  const HOLDER_NAME = 'Joe Black';

  let fixture: ComponentFixture<AccountDetailsComponent>;
  let component: AccountDetailsComponent;
  let validationService: any;

  let clickProcessingServiceOnPayButtonClickSpy: jasmine.Spy;
  let accountDetailsTokenizeSpy: jasmine.Spy;
  let modalStateServiceSetModalStateSpy: jasmine.Spy;
  let validationServiceHandleInvalidFieldsStateChangeSpy: jasmine.Spy;
  let internalLoggerServiceLogSpy: jasmine.Spy;
  let communicationProviderSendTokenizationResultSpy: jasmine.Spy;
  let navigationService: NavigationService;

  beforeEach(async(() => {
    const clickProcessingService: jasmine.SpyObj<ClickProcessingService> = jasmine.createSpyObj(
      'ClickProcessingService',
      ['onPayButtonClick', 'processClick'],
    );
    clickProcessingServiceOnPayButtonClickSpy = clickProcessingService.onPayButtonClick;
    const tokenizationService: jasmine.SpyObj<TokenizationService> = jasmine.createSpyObj('TokenizationService', [
      'tokenizeAch',
    ]);
    const communicationProvider: jasmine.SpyObj<CommunicationProvider> = jasmine.createSpyObj('CommunicationProvider', [
      'sendTokenizationResult',
    ]);
    communicationProviderSendTokenizationResultSpy = communicationProvider.sendTokenizationResult;
    const logger: jasmine.SpyObj<InternalLoggerService> = jasmine.createSpyObj('InternalLoggerService', ['log']);
    internalLoggerServiceLogSpy = logger.log;
    const modalStateService: jasmine.SpyObj<ModalStateService> = jasmine.createSpyObj('ModalStateService', [
      'subscribeForCheckoutFormStateChanges',
      'subscribeForModalStateContextChanges',
      'setModalState',
    ]);
    modalStateServiceSetModalStateSpy = modalStateService.setModalState;
    const setupConfigProvider: jasmine.SpyObj<SetupConfigProvider> = jasmine.createSpyObj('SetupConfigProvider', [
      'getHolderName',
    ]);
    setupConfigProvider.translation = TRANSLATIONS.en_US;
    setupConfigProvider.displayCurrency = 'HUF';
    setupConfigProvider.displayAmount = '43.21';
    setupConfigProvider.getHolderName.and.returnValue(HOLDER_NAME);
    navigationService = jasmine.createSpyObj('NavigationService', ['subscribeForCurrentRouteNavigation', 'navigate']);
    validationService = jasmine.createSpyObj('ValidationService', ['areFieldsValid', 'handleInvalidFieldsStateChange']);
    validationService.areFieldsValid.and.returnValue(true);
    validationServiceHandleInvalidFieldsStateChangeSpy = validationService.handleInvalidFieldsStateChange;

    TestBed.configureTestingModule({
      declarations: [AccountDetailsComponent],
      imports: [CommonComponentsModule, CommonDirectivesModule, CommonModule, DirectivesModule],
      providers: [
        { provide: ClickProcessingService, useValue: clickProcessingService },
        { provide: ModalStateService, useValue: modalStateService },
        { provide: CommunicationProvider, useValue: communicationProvider },
        { provide: InternalLoggerService, useValue: logger },
        { provide: SetupConfigProvider, useValue: setupConfigProvider },
        { provide: NavigationService, useValue: navigationService },
        { provide: ValidationService, useValue: validationService },
        { provide: TokenizationService, useValue: tokenizationService },
      ],
    })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(AccountDetailsComponent);
        component = fixture.componentInstance;
        accountDetailsTokenizeSpy = spyOn(component, 'tokenize').and.stub();
        component.ngOnInit();
      });
  }));

  it('should show success details if fields are valid and pay button click', () => {
    component.accountNumber = '511201';

    invokeOnPayButtonClickCallback();

    expect(component.modalStateService.paymentResultSuccessDetails).toContain(
      "You've successfully authorized Direct Debit transactions for "
        + '        <span class="detail-info">HUF 43.21</span>'
        + '        from your account ending <span class="instrument">**1201</span>',
    );
  });

  it('should setModalState to pending and invoke tokenize on pay button click and checkoutFormState: active', () => {
    component.accountNumber = '511201';

    invokeOnPayButtonClickCallback();

    expect(modalStateServiceSetModalStateSpy).toHaveBeenCalledWith(ModalState.PENDING);
    expect(accountDetailsTokenizeSpy).toHaveBeenCalled();
  });

  it('should setModalState to shake and not invoke tokenize on pay button click when fields are invalid', () => {
    validationService.areFieldsValid.and.returnValue(false);

    invokeOnPayButtonClickCallback();

    expect(modalStateServiceSetModalStateSpy).toHaveBeenCalledWith(ModalState.SHAKE);
    expect(accountDetailsTokenizeSpy).not.toHaveBeenCalled();
  });

  it('should invoke handling of invalid fields state change when invalid fields error is return from BE', () => {
    const INVALID_FIELDS: string[] = ['street', 'zip'];
    accountDetailsTokenizeSpy.and.callFake(() => {
      component.onTokenizationError({
        type: ErrorType.Fields,
        message: 'Invalid fields',
        invalidFields: INVALID_FIELDS,
      });
    });

    invokeOnPayButtonClickCallback();

    expect(modalStateServiceSetModalStateSpy).toHaveBeenCalledWith(ModalState.PENDING);
    expect(validationServiceHandleInvalidFieldsStateChangeSpy).toHaveBeenCalledWith(INVALID_FIELDS);
  });

  it('should send tokenization result to sdk on successfully received payment token from BE', () => {
    const PAYMENT_METHOD = 'DirectDebit';
    const PAYMENT_TOKEN = '123';
    accountDetailsTokenizeSpy.and.callFake(() => {
      component.onTokenizationSuccess(PAYMENT_TOKEN);
    });

    invokeOnPayButtonClickCallback();

    expect(internalLoggerServiceLogSpy).toHaveBeenCalledWith(
      new LogMessageEntity(LogType.CONVERSION, 'Successful receiving of payment token.'),
    );
    expect(communicationProviderSendTokenizationResultSpy).toHaveBeenCalledWith(
      null,
      PAYMENT_TOKEN,
      PAYMENT_METHOD,
      null,
      null,
    );
  });

  function invokeOnPayButtonClickCallback(): void {
    const onPayButtonClickCallback: Function = clickProcessingServiceOnPayButtonClickSpy.calls.argsFor(0)[0];
    onPayButtonClickCallback();
  }
});

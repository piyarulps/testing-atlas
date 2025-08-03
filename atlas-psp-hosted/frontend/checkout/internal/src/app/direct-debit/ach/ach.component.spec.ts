import { AchComponent } from 'internal/src/app/direct-debit/ach/ach.component';
import { By } from '@angular/platform-browser';
import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { CommonComponentsModule } from 'internal/src/app/shared/components/common.components.module';
import { CommonDirectivesModule } from 'internal/src/app/shared/directives/common.directives.module';
import { CommonModule } from '@angular/common';
import { CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';
import { DirectivesModule } from 'internal/src/app/directives/directives.module';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TokenizationService } from 'internal/src/app/direct-debit/tokenization.service';
import { Translation } from 'internal/src/app/shared/translations';
import { ValidationService } from 'internal/src/app/direct-debit/validation.service';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

describe('[UNIT TEST] AchComponent - Direct Debit.', () => {
  let fixture: ComponentFixture<AchComponent>;
  let component: AchComponent;
  let modalStateServiceInstance: jasmine.SpyObj<ModalStateService>;
  let tokenizationServiceTokenizeAchSpy: jasmine.Spy;

  beforeEach(async(() => {
    const clickProcessingService: jasmine.SpyObj<ClickProcessingService> = jasmine.createSpyObj(
      'ClickProcessingService',
      ['onPayButtonClick', 'processClick'],
    );
    const tokenizationService: jasmine.SpyObj<TokenizationService> = jasmine.createSpyObj('TokenizationService', [
      'tokenizeAch',
    ]);
    tokenizationServiceTokenizeAchSpy = tokenizationService.tokenizeAch;
    const communicationProvider: jasmine.SpyObj<CommunicationProvider> = jasmine.createSpyObj('CommunicationProvider', [
      'sendTokenizationResult',
    ]);
    const logger: jasmine.SpyObj<InternalLoggerService> = jasmine.createSpyObj('InternalLoggerService', ['log']);
    const modalStateService: jasmine.SpyObj<ModalStateService> = jasmine.createSpyObj('ModalStateService', [
      'subscribeForCheckoutFormStateChanges',
      'subscribeForModalStateContextChanges',
      'setModalState',
      'isPending',
      'isDisabled',
      'isMobile',
    ]);
    const setupConfigProvider: jasmine.SpyObj<SetupConfigProvider> = jasmine.createSpyObj('SetupConfigProvider', [
      'getHolderName',
    ]);
    setupConfigProvider.translation = { directDebitAccountTypeSavings: 'SAVINGS' } as Translation;
    const navigationService: jasmine.SpyObj<NavigationService> = jasmine.createSpyObj('NavigationService', [
      'subscribeForCurrentRouteNavigation',
    ]);
    const validationService: jasmine.SpyObj<ValidationService> = jasmine.createSpyObj('ValidationService', [
      'areFieldsValid',
    ]);

    TestBed.configureTestingModule({
      declarations: [AchComponent],
      imports: [CommonComponentsModule, CommonDirectivesModule, CommonModule, DirectivesModule],
      providers: [
        { provide: ClickProcessingService, useValue: clickProcessingService },
        { provide: ModalStateService, useValue: modalStateService },
        { provide: CommunicationProvider, useValue: communicationProvider },
        { provide: InternalLoggerService, useValue: logger },
        { provide: SetupConfigProvider, useValue: setupConfigProvider },
        { provide: NavigationService, useValue: navigationService },
        { provide: ValidationService, useValue: validationService },
      ],
    })
      .overrideComponent(AchComponent, {
        set: {
          providers: [{ provide: TokenizationService, useValue: tokenizationService }],
        },
      })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(AchComponent);
        component = fixture.componentInstance;
        component.ngOnInit();
        component.ngAfterViewChecked();

        modalStateServiceInstance = TestBed.get(ModalStateService);
      });
  }));

  it('should set correct formElementId after component view checked', () => {
    expect(component.formElementId).toEqual('ach-form');
  });

  it('should invoke ach account tokenization with correct params', () => {
    const ACCOUNT_NUMBER = '12345';
    const ROUTING_NUMBER = '123456789';
    const ACCOUNT_TYPE = 'SAVINGS';
    const ACCOUNT_HOLDER_NAME = 'Joe Black';
    component.accountNumber = ACCOUNT_NUMBER;
    component.routingNumber = ROUTING_NUMBER;
    component.accountType = ACCOUNT_TYPE;
    component.accountHolderName = ACCOUNT_HOLDER_NAME;

    component.tokenize();
    expect(tokenizationServiceTokenizeAchSpy).toHaveBeenCalledWith(
      ACCOUNT_NUMBER,
      ROUTING_NUMBER,
      ACCOUNT_TYPE,
      ACCOUNT_HOLDER_NAME,
      jasmine.any(Function),
      jasmine.any(Function),
    );
  });

  [
    { isPending: true, routerAnimationActive: false },
    { isPending: false, routerAnimationActive: true },
    { isPending: true, routerAnimationActive: true },
  ].forEach((state) => {
    it(
      `all fields should be readonly when isPending = ${state.isPending} `
        + `and routerAnimationActive = ${state.routerAnimationActive}`,
      () => {
        modalStateServiceInstance.isMobile.and.returnValue(false);
        fixture.detectChanges();
        const accountHolderName: HTMLInputElement = fixture.debugElement.query(By.css('#account-holder-name'))
          .nativeElement;
        const accountNumber: HTMLInputElement = fixture.debugElement.query(By.css('#account-number')).nativeElement;
        const routingNumber: HTMLInputElement = fixture.debugElement.query(By.css('#routing-number')).nativeElement;
        expect(accountHolderName.readOnly).toBe(false);
        expect(accountNumber.readOnly).toBe(false);
        expect(routingNumber.readOnly).toBe(false);

        modalStateServiceInstance.isPending.and.returnValue(state.isPending);
        modalStateServiceInstance.isRouterAnimationActive = state.routerAnimationActive;
        fixture.detectChanges();

        expect(accountHolderName.readOnly).toBe(true);
        expect(accountNumber.readOnly).toBe(true);
        expect(routingNumber.readOnly).toBe(true);
      },
    );
  });
});

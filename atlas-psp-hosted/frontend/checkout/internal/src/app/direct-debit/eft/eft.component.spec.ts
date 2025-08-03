import { By } from '@angular/platform-browser';
import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { CommonComponentsModule } from 'internal/src/app/shared/components/common.components.module';
import { CommonDirectivesModule } from 'internal/src/app/shared/directives/common.directives.module';
import { CommonModule } from '@angular/common';
import { CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';
import { DirectivesModule } from 'internal/src/app/directives/directives.module';
import { EftComponent } from 'internal/src/app/direct-debit/eft/eft.component';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TokenizationService } from 'internal/src/app/direct-debit/tokenization.service';
import { ValidationService } from 'internal/src/app/direct-debit/validation.service';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

describe('[UNIT TEST] EftComponent - Direct debit.', () => {
  let fixture: ComponentFixture<EftComponent>;
  let component: EftComponent;
  let modalStateServiceInstance: jasmine.SpyObj<ModalStateService>;
  let tokenizationServiceTokenizeEftSpy: jasmine.Spy;

  beforeEach(async(() => {
    const clickProcessingService: jasmine.SpyObj<ClickProcessingService> = jasmine.createSpyObj(
      'ClickProcessingService',
      ['onPayButtonClick', 'processClick'],
    );
    const tokenizationService: jasmine.SpyObj<TokenizationService> = jasmine.createSpyObj('TokenizationService', [
      'tokenizeEft',
    ]);
    tokenizationServiceTokenizeEftSpy = tokenizationService.tokenizeEft;
    const communicationProvider: jasmine.SpyObj<CommunicationProvider> = jasmine.createSpyObj('CommunicationProvider', [
      'sendTokenizationResult',
    ]);
    const logger: jasmine.SpyObj<InternalLoggerService> = jasmine.createSpyObj('InternalLoggerService', ['log']);
    const modalStateService: jasmine.SpyObj<ModalStateService> = jasmine.createSpyObj('ModalStateService', [
      'setModalState',
      'isPending',
      'isDisabled',
      'subscribeForCheckoutFormStateChanges',
      'subscribeForModalStateContextChanges',
    ]);
    const setupConfigProvider: jasmine.SpyObj<SetupConfigProvider> = jasmine.createSpyObj('SetupConfigProvider', [
      'getHolderName',
    ]);
    setupConfigProvider.translation = { paymentButtonLabel: 'Pay' } as any;
    const navigationService: jasmine.SpyObj<NavigationService> = jasmine.createSpyObj('NavigationService', [
      'subscribeForCurrentRouteNavigation',
    ]);
    const validationService: jasmine.SpyObj<ValidationService> = jasmine.createSpyObj('ValidationService', [
      'areFieldsValid',
    ]);

    TestBed.configureTestingModule({
      declarations: [EftComponent],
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
      .overrideComponent(EftComponent, {
        set: {
          providers: [{ provide: TokenizationService, useValue: tokenizationService }],
        },
      })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(EftComponent);
        component = fixture.componentInstance;
        component.ngOnInit();
        component.ngAfterViewChecked();

        modalStateServiceInstance = TestBed.get(ModalStateService);
      });
  }));

  it('should set correct formElementId after component view checked', () => {
    expect(component.formElementId).toEqual('eft-form');
  });

  it('should invoke eft account tokenization with correct params', () => {
    const ACCOUNT_NUMBER = '12345';
    const TRANSIT_NUMBER = '33333';
    const INSTITUTION_ID = '111';
    const ACCOUNT_HOLDER_NAME = 'Joe Black';
    component.accountNumber = ACCOUNT_NUMBER;
    component.transitNumber = TRANSIT_NUMBER;
    component.institutionId = INSTITUTION_ID;
    component.accountHolderName = ACCOUNT_HOLDER_NAME;

    component.tokenize();

    expect(tokenizationServiceTokenizeEftSpy).toHaveBeenCalledWith(
      ACCOUNT_NUMBER,
      TRANSIT_NUMBER,
      INSTITUTION_ID,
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
        const accountHolderName: HTMLInputElement = fixture.debugElement.query(By.css('#account-holder-name'))
          .nativeElement;
        const accountNumber: HTMLInputElement = fixture.debugElement.query(By.css('#account-number')).nativeElement;
        const transitNumber: HTMLInputElement = fixture.debugElement.query(By.css('#transit-number')).nativeElement;
        const institutionId: HTMLInputElement = fixture.debugElement.query(By.css('#institution-id')).nativeElement;
        expect(accountHolderName.readOnly).toBe(false);
        expect(accountNumber.readOnly).toBe(false);
        expect(transitNumber.readOnly).toBe(false);
        expect(institutionId.readOnly).toBe(false);

        modalStateServiceInstance.isPending.and.returnValue(state.isPending);
        modalStateServiceInstance.isRouterAnimationActive = state.routerAnimationActive;
        fixture.detectChanges();

        expect(accountHolderName.readOnly).toBe(true);
        expect(accountNumber.readOnly).toBe(true);
        expect(transitNumber.readOnly).toBe(true);
        expect(institutionId.readOnly).toBe(true);
      },
    );
  });
});

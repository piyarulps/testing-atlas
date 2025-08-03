import { AppComponent } from 'internal/src/app/app.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';

describe('[UNIT TEST] AppComponent.', () => {
  let component: AppComponent;
  let fixture: ComponentFixture<AppComponent>;

  let modalStateService: ModalStateService;
  let navigationServiceNavigateSpy: jasmine.Spy;
  let setupProviderConfigReceived: jasmine.Spy;

  beforeEach(async(() => {
    const navigationService: jasmine.SpyObj<NavigationService> = jasmine.createSpyObj('NavigationService', [
      'navigate',
    ]);
    navigationServiceNavigateSpy = navigationService.navigate;
    modalStateService = jasmine.createSpyObj('ModalStateService', ['dummy']);
    const communication: jasmine.SpyObj<CommunicationProvider> = jasmine.createSpyObj('CommunicationProvider', [
      'onConfiguration',
      'sendClose',
    ]);

    const setupProvider: jasmine.SpyObj<SetupConfigProvider> = jasmine.createSpyObj('SetupConfigProvider', [
      'subscribeForConfigurationReceived',
    ]);

    setupProviderConfigReceived = setupProvider.subscribeForConfigurationReceived;
    setupProviderConfigReceived.and.callFake((callback: Function) => {
      callback();
    });

    TestBed.configureTestingModule({
      declarations: [AppComponent],
      providers: [
        { provide: CommunicationProvider, useValue: communication },
        { provide: NavigationService, useValue: navigationService },
        { provide: ModalStateService, useValue: modalStateService },
        { provide: SetupConfigProvider, useValue: setupProvider },
      ],
      imports: [BrowserAnimationsModule],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AppComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should set correct fields on configuration received', () => {
    expect(modalStateService.modalState).toBeUndefined();

    expect(component.modalStateService.modalState).toEqual(ModalState.DEFAULT);
    expect(component.modalStateService.overlayState).toEqual('shown');
  });

  it("triggerHandler should navigate to '/' the transition is from 'shown' to 'hidden'", () => {
    const event: any = { fromState: 'shown', toState: 'hidden' };
    navigationServiceNavigateSpy.and.returnValue({
      then: (): void => {
        expect(navigationServiceNavigateSpy).toHaveBeenCalledWith('/');
      },
    });

    component.triggerHandler(event);
  });
});

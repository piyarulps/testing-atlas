import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { TestBed } from '@angular/core/testing';
import { TRANSLATIONS } from 'internal/src/app/shared/translations';
import { ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';

describe('[UNIT TEST] ModalStateService.', () => {
  let modalStateService: ModalStateService;
  let navigationService: NavigationService;
  let setupConfigProvider: SetupConfigProvider;

  beforeEach(() => {
    navigationService = jasmine.createSpyObj('NavigationService', ['navigate']);

    setupConfigProvider = jasmine.createSpyObj('SetupConfigProvider', ['dummy']);
    setupConfigProvider.translation = TRANSLATIONS.en_US;

    TestBed.configureTestingModule({
      providers: [
        ModalStateService,
        { provide: NavigationService, useValue: navigationService },
        { provide: SetupConfigProvider, useValue: setupConfigProvider },
      ],
    });

    modalStateService = TestBed.get(ModalStateService);
  });

  it('onModalClose should set correct overlayState', () => {
    spyOn(modalStateService, 'setModalState').and.stub();
    modalStateService.overlayState = 'shown';

    modalStateService.closeModal();

    expect(modalStateService.setModalState).toHaveBeenCalledWith(ModalState.HIDDEN);
    expect(modalStateService.overlayState).toEqual('hidden');
  });
});

import { CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';
import { InputField } from 'hosted-utils';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { OVERLAY_ANIMATION } from 'internal/src/app/animations/animations';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { Component, destroyPlatform } from '@angular/core';
import { ModalState, ModalStateService } from 'internal/src/app/shared/services/modal-state.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  animations: [OVERLAY_ANIMATION],
})
export class AppComponent {
  constructor(
    public modalStateService: ModalStateService,
    private communication: CommunicationProvider,
    private navigationService: NavigationService,
    private setupConfigProvider: SetupConfigProvider,
  ) {
    this.setupConfigProvider.subscribeForConfigurationReceived(() => {
      this.modalStateService.modalState = ModalState.DEFAULT;
      modalStateService.overlayState = 'shown';
    });
  }

  triggerHandler(e: any): void {
    if (e.fromState === 'shown' && e.toState === 'hidden') {
      this.navigationService.currentPaymentMethodComponent = '';
      this.navigationService.navigate('/').then(() => {
        this.communication.sendClose();
        if (InputField.isMicrosoftBrowser()) {
          destroyPlatform();
        } else {
          window.location.reload(false);
        }
      });
    }
  }
}

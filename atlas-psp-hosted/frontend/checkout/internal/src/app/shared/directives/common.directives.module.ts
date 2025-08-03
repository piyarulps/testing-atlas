import { ButtonStyleDirective } from 'internal/src/app/shared/directives/button-styles.directive';
import { CommonModule } from '@angular/common';
import { ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { NgModule } from '@angular/core';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';

@NgModule({
  imports: [CommonModule],
  exports: [ButtonStyleDirective],
  declarations: [ButtonStyleDirective],
  providers: [SetupConfigProvider, ModalStateService],
})
export class CommonDirectivesModule {}

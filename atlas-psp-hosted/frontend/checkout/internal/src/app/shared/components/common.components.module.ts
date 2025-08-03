import { CheckoutButtonAreaComponent } from 'internal/src/app/shared/components/checkout-button-area/checkout-button-area.component';
import { CommonDirectivesModule } from 'internal/src/app/shared/directives/common.directives.module';
import { CommonModule } from '@angular/common';
import { ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { NgModule } from '@angular/core';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';

@NgModule({
  imports: [CommonModule, CommonDirectivesModule],
  exports: [CheckoutButtonAreaComponent],
  declarations: [CheckoutButtonAreaComponent],
  providers: [SetupConfigProvider, ModalStateService],
})
export class CommonComponentsModule {}

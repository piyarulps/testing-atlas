import { CommonComponentsModule } from 'internal/src/app/shared/components/common.components.module';
import { CommonDirectivesModule } from 'internal/src/app/shared/directives/common.directives.module';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { PaymentMethodSelectionComponent } from 'internal/src/app/payment-method-selection/payment-method-selection.component';
import { PaymentResultComponent } from 'internal/src/app/payment-result/payment-result.component';
import { ThreatmetrixComponent } from 'internal/src/app/threatmetrix/threatmetrix.component';

@NgModule({
  imports: [CommonComponentsModule, CommonDirectivesModule, CommonModule],
  declarations: [PaymentResultComponent, PaymentMethodSelectionComponent, ThreatmetrixComponent],
  providers: [],
  exports: [PaymentResultComponent, PaymentMethodSelectionComponent, ThreatmetrixComponent],
})
export class ModalModule {}

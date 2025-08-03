import { ApmApiService } from 'internal/src/app/shared/apm/apm-api.service';
import { ApmInvocationIdService } from 'internal/src/app/shared/apm/apm-invocation-id.service';
import { ApmRequestService } from 'internal/src/app/shared/apm/apm-request.service';
import { ApmResponseService } from 'internal/src/app/shared/apm/apm-response.service';
import { CheckoutDetailsService } from 'internal/src/app/shared/services/checkout-details.service';
import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { CommonComponentsModule } from 'internal/src/app/shared/components/common.components.module';
import { CommonDirectivesModule } from 'internal/src/app/shared/directives/common.directives.module';
import { CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { NgModule } from '@angular/core';
import { PaymentResultService } from 'internal/src/app/shared/services/payment-result.service';
import { PaysafecardComponent } from 'internal/src/app/paysafecard/paysafecard.component';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';

@NgModule({
  imports: [CommonComponentsModule, CommonDirectivesModule],
  exports: [PaysafecardComponent],
  declarations: [PaysafecardComponent],
  providers: [
    SetupConfigProvider,
    CommunicationProvider,
    ModalStateService,
    PaymentResultService,
    ClickProcessingService,
    NavigationService,
    InternalLoggerService,
    CheckoutDetailsService,
    ApmResponseService,
    ApmInvocationIdService,
    ApmApiService,
    ApmRequestService,
  ],
})
export class PaysafecardModule {}

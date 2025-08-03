import { ApmApiService } from 'internal/src/app/shared/apm/apm-api.service';
import { ApmInvocationIdService } from 'internal/src/app/shared/apm/apm-invocation-id.service';
import { ApmRequestService } from 'internal/src/app/shared/apm/apm-request.service';
import { ApmResponseService } from 'internal/src/app/shared/apm/apm-response.service';
import { CheckoutDetailsService } from 'internal/src/app/shared/services/checkout-details.service';
import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { CommonComponentsModule } from 'internal/src/app/shared/components/common.components.module';
import { CommonDirectivesModule } from 'internal/src/app/shared/directives/common.directives.module';
import { CommonModule } from '@angular/common';
import { CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';
import { InternalLoggerService } from 'internal/src/app/shared/services/internal-logger.service';
import { ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { PaymentResultService } from 'internal/src/app/shared/services/payment-result.service';
import { PaypalComponent } from 'internal/src/app/paypal/paypal.component';
import { PaypalService } from 'internal/src/app/paypal/paypal.component.service';
import { ScriptLoader } from 'internal/src/app/paypal/script-loader';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { APP_INITIALIZER, NgModule } from '@angular/core';

export function subscribePaymentMethodConfig(scriptLoader: ScriptLoader): () => Promise<any> {
  return (): Promise<any> =>
    scriptLoader.subscribePaymentMethodConfig();
}

@NgModule({
  imports: [CommonComponentsModule, CommonDirectivesModule, CommonModule],
  exports: [PaypalComponent],
  declarations: [PaypalComponent],
  providers: [
    PaypalService,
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
    ScriptLoader,
    {
      provide: APP_INITIALIZER,
      useFactory: subscribePaymentMethodConfig,
      deps: [ScriptLoader],
      multi: true,
    },
  ],
})
export class PaypalModule {}

import { ApmResponseService } from 'internal/src/app/shared/apm/apm-response.service';
import { AppComponent } from 'internal/src/app/app.component';
import { AppRoutingModule } from 'internal/src/app/routing/app-routing.module';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { BrowserModule } from '@angular/platform-browser';
import { CardsModule } from 'internal/src/app/cards/cards.module';
import { CheckoutDetailsService } from 'internal/src/app/shared/services/checkout-details.service';
import { ClickProcessingService } from 'internal/src/app/shared/services/click-processing.service';
import { CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';
import { DirectDebitModule } from 'internal/src/app/direct-debit/direct-debit.module';
import { FormsModule } from '@angular/forms';
import { GlobalErrorHandler } from 'internal/src/app/global.error-handler';
import { InteracModule } from 'internal/src/app/interac/interac.module';
import { ModalComponent } from 'internal/src/app/modal/modal.component';
import { ModalModule } from 'internal/src/app/modal/modal.module';
import { ModalStateService } from 'internal/src/app/shared/services/modal-state.service';
import { NavigationService } from 'internal/src/app/routing/services/navigation.service';
import { PaymentMethodNavigationService } from 'internal/src/app/routing/services/payment-method-navigation.service';
import { PaymentResultService } from 'internal/src/app/shared/services/payment-result.service';
import { PaypalModule } from 'internal/src/app/paypal/paypal.module';
import { PaysafecardModule } from 'internal/src/app/paysafecard/paysafecard.module';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { ErrorHandler, NgModule } from '@angular/core';

@NgModule({
  declarations: [AppComponent, ModalComponent],
  imports: [
    BrowserModule,
    FormsModule,
    CardsModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    DirectDebitModule,
    PaysafecardModule,
    PaypalModule,
    InteracModule,
    ModalModule,
  ],
  providers: [
    CommunicationProvider,
    SetupConfigProvider,
    NavigationService,
    ClickProcessingService,
    ModalStateService,
    PaymentResultService,
    CheckoutDetailsService,
    ApmResponseService,
    PaymentMethodNavigationService,
    {
      provide: ErrorHandler,
      useClass: GlobalErrorHandler,
    },
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

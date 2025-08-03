import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { ErrorHandler, NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { AddressService } from './services/address.service';
import { ApiErrorHandlerService } from './services/api-error-handler.service';
import { ApiService } from './services/api.service';
import { CheckoutErrorHandler } from './services/checkout-error-handler.service';
import { CommunicationProvider } from './services/communication.provider';
import { ConfigService } from './services/config.service';
import { CustomerSavedDetailsService } from './services/customer-saved-details.service';
import { EventService } from './services/event.service';
import { NetworkCheckerService } from './services/network-checker.service';
import { PaymentFailureService } from './services/payment-failure.service';
import { PaymentHandleService } from './services/payment-handle.service';
import { PaymentMethodsService } from './services/payment-methods.service';
import { PopUpHandlerService } from './services/popup-handler.service';
import { RedirectionHandlerService } from './services/redirection-handler.service';
import { SetupConfigProvider } from './services/setup-config.provider';
import { ThreatMatrixService } from './services/threat-matrix.service';
import { UtilService } from './services/util.service';
import { WhitelabellingService } from './services/whitelabelling.service';
import { NgxMaskDirective, NgxMaskPipe, provideNgxMask } from 'ngx-mask';

@NgModule({
  declarations: [AppComponent],
  imports: [
    CommonModule,
    HttpClientModule,
    AppRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    NgxMaskDirective,
    NgxMaskPipe
  ],
  providers: [
    { provide: ErrorHandler, useClass: CheckoutErrorHandler },
    ApiService,
    UtilService,
    PaymentMethodsService,
    PaymentHandleService,
    AddressService,
    SetupConfigProvider,
    CustomerSavedDetailsService,
    ConfigService,
    RedirectionHandlerService,
    CommunicationProvider,
    EventService,
    PopUpHandlerService,
    ApiErrorHandlerService,
    PaymentFailureService,
    NetworkCheckerService,
    ThreatMatrixService,
    WhitelabellingService,
    provideNgxMask()
  ]
})
export class AppModule {}

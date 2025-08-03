import { HttpClientModule } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { TranslationLoaderService } from './../../services/translation-loader.service';

import { SharedModule } from '../shared/shared.module';
import { AlertComponent } from './components/alert/alert.component';
import { ContainerComponent } from './components/container/container.component';
import { CreditDebitComponent } from './components/credit-debit-cards/credit-debit-cards.component';
import { DirectDebitComponent } from './components/direct-debit/direct-debit.component';
import { PaymentDetailsComponent } from './components/payment-details/payment-details.component';
import { DesktopAppComponent } from './desktop-app.component';

import { DesktopAppRoutingModule } from './desktop-app-routing.module';

@NgModule({
  declarations: [
    DesktopAppComponent,
    AlertComponent,
    ContainerComponent,
    PaymentDetailsComponent,
    CreditDebitComponent,
    DirectDebitComponent
  ],
  imports: [
    HttpClientModule,
    DesktopAppRoutingModule,
    SharedModule,
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useClass: TranslationLoaderService
      }
    })
  ],
  providers: []
})
export class DesktopAppModule {}

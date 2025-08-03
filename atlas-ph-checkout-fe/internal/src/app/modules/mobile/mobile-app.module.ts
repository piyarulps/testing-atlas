import { NgModule } from '@angular/core';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { SharedModule } from '../shared/shared.module';
import { TranslationLoaderService } from './../../services/translation-loader.service';
import { HeaderComponent } from './components/header/header.component';
import { MobileCreditDebitComponent } from './components/mobile-credit-debit-cards/mobile-credit-debit-cards.component';
import { MobileDirectDebitComponent } from './components/mobile-direct-debit/mobile-direct-debit.component';
import { PaymentTypesHolderComponent } from './components/payment-types-holder/payment-types-holder.component';
import { ResponseComponent } from './components/response/response.component';
import { MobileAppRoutingModule } from './mobile-app-routing.module';
import { MobileAppComponent } from './mobile-app.component';

@NgModule({
  declarations: [
    HeaderComponent,
    MobileAppComponent,
    PaymentTypesHolderComponent,
    ResponseComponent,
    MobileCreditDebitComponent,
    MobileDirectDebitComponent
  ],
  imports: [
    MobileAppRoutingModule,
    SharedModule,
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useClass: TranslationLoaderService
      }
    })
  ]
})
export class MobileAppModule {}

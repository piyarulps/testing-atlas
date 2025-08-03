import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslationLoaderService } from './../../services/translation-loader.service';

import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { AddNewCreditDebitCardComponent } from './components/add-new-credit-debit-card/add-new-credit-debit-card.component';
import { AddressContainerComponent } from './components/address-container/address-container.component';
import { AddressFormComponent } from './components/address-container/address-form/address-form.component';
import { AddressListingComponent } from './components/address-container/address-listing/address-listing.component';
import { AmountComponent } from './components/amount/amount.component';
import { CasinoCardComponent } from './components/casinocard/casinocard.component';
import { CustomPaymentMethodComponent } from './components/custom-payment-method/custom-payment-method.component';
import { DeleteCardComponent } from './components/delete-card/delete-card.component';
import { DirectDebitDeleteAccountComponent } from './components/direct-debit-delete-account/direct-debit-delete-account.component';
import { DirectDebitEditAccountComponent } from './components/direct-debit-edit-account/direct-debit-edit-account.component';
import { DirectDebitNewAccountComponent } from './components/direct-debit-new-account/direct-debit-new-account.component';
import { DirectDebitSavedAccountComponent } from './components/direct-debit-saved-account/direct-debit-saved-account.component';
import { EditCardDetailsComponent } from './components/edit-card-details/edit-card-details.component';
import { ExpiryDateComponent } from './components/expiry-date/expiry-date.component';
import { FooterComponent } from './components/footer/footer.component';
import { InstantACHComponent } from './components/instantach/instantach.component';
import { InteracComponent } from './components/interac/interac.component';
import { LoaderComponent } from './components/loader/loader.component';
import { MessageBarComponent } from './components/message-bar/message-bar.component';
import { NetellerComponent } from './components/neteller/neteller.component';
import { NetworkCheckerComponent } from './components/network-checker/network-checker.component';
import { PaymentFailureComponent } from './components/payment-failure/payment-failure.component';
import { PaymentProgressComponent } from './components/payment-progress/payment-progress.component';
import { PaymentSuccessComponent } from './components/payment-success/payment-success.component';
import { PaypalComponent } from './components/paypal/paypal.component';
import { PaysafeCardComponent } from './components/paysafecard/paysafecard.component';
import { PaysafeCashComponent } from './components/paysafecash/paysafecash.component';
import { SalvageAlertComponent } from './components/salvage-alert/salvage-alert.component';
import { SectionLoaderComponent } from './components/section-loader/section-loader.component';
import { SightlineComponent } from './components/sightline/sightline.component';
import { SkrillComponent } from './components/skrill/skrill.component';
import { TimerComponent } from './components/timer/timer.component';
import { TooltipComponent } from './components/tooltip/tooltip.component';
import { TooltipDirective } from './components/tooltip/tooltip.directive';
import { UsedDebitCreditCardComponent } from './components/used-debit-credit-card/used-debit-credit-card.component';
import { VipPreferredComponent } from './components/vippreferred/vippreferred.component';
import { WindowIdleCheckerComponent } from './components/window-idle-checker/window-idle-checker.component';
import { NgxMaskDirective, NgxMaskPipe, provideNgxMask } from 'ngx-mask';
import { CustomPipeDirective } from './pipes/custom-pipe.derective';

const components = [
  AddressFormComponent,
  AddressListingComponent,
  AddressContainerComponent,
  AddNewCreditDebitCardComponent,
  ExpiryDateComponent,
  AmountComponent,
  EditCardDetailsComponent,
  FooterComponent,
  UsedDebitCreditCardComponent,
  DeleteCardComponent,
  VipPreferredComponent,
  SectionLoaderComponent,
  SkrillComponent,
  InteracComponent,
  NetellerComponent,
  CasinoCardComponent,
  PaysafeCardComponent,
  PaysafeCashComponent,
  PaypalComponent,
  PaymentFailureComponent,
  PaymentSuccessComponent,
  TooltipComponent,
  TooltipDirective,
  MessageBarComponent,
  LoaderComponent,
  SalvageAlertComponent,
  SightlineComponent,
  NetworkCheckerComponent,
  WindowIdleCheckerComponent,
  TimerComponent,
  PaymentProgressComponent,
  InstantACHComponent,
  DirectDebitSavedAccountComponent,
  DirectDebitNewAccountComponent,
  DirectDebitDeleteAccountComponent,
  DirectDebitEditAccountComponent,
  CustomPaymentMethodComponent,
  CustomPipeDirective
];

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgxMaskDirective,
    NgxMaskPipe,
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useClass: TranslationLoaderService
      }
    })
  ],
  exports: [
    ...components,
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NgxMaskDirective,
    NgxMaskPipe
  ],
  declarations: [...components],
  providers: [provideNgxMask()]
})
export class SharedModule {}

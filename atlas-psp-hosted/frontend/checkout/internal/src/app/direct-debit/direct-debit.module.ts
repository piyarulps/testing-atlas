import { AccountDetailsComponent } from 'internal/src/app/direct-debit/account-details-component';
import { AchComponent } from 'internal/src/app/direct-debit/ach/ach.component';
import { BillingAddressComponent } from 'internal/src/app/direct-debit/billing-address/billing-address.component';
import { BillingAddressProvider } from 'internal/src/app/direct-debit/billing-address.provider';
import { CommonComponentsModule } from 'internal/src/app/shared/components/common.components.module';
import { CommonDirectivesModule } from 'internal/src/app/shared/directives/common.directives.module';
import { CommonModule } from '@angular/common';
import { CommunicationProvider } from 'internal/src/app/shared/providers/communication.provider';
import { DirectivesModule } from 'internal/src/app/directives/directives.module';
import { EftComponent } from 'internal/src/app/direct-debit/eft/eft.component';
import { ErrorHandlerService } from 'internal/src/app/direct-debit/error-handler.service';
import { NgModule } from '@angular/core';
import { SetupConfigProvider } from 'internal/src/app/shared/providers/setup-config.provider';
import { ValidationService } from 'internal/src/app/direct-debit/validation.service';

@NgModule({
  imports: [CommonModule, DirectivesModule, CommonComponentsModule, CommonDirectivesModule],
  exports: [BillingAddressComponent, EftComponent, AchComponent, AccountDetailsComponent],
  declarations: [BillingAddressComponent, EftComponent, AchComponent, AccountDetailsComponent],
  providers: [
    SetupConfigProvider,
    CommunicationProvider,
    BillingAddressProvider,
    ErrorHandlerService,
    ValidationService,
  ],
})
export class DirectDebitModule {}

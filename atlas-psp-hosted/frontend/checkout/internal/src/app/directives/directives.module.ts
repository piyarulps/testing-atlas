import { CheckoutInputValidationDirective } from 'internal/src/app/directives/validation-input.directive';
import { MaskExpiryDateDirective } from 'internal/src/app/directives/mask-expiry-date.directive';
import { NgModule } from '@angular/core';

const DIRECTIVES: any[] = [CheckoutInputValidationDirective, MaskExpiryDateDirective];

@NgModule({
  declarations: DIRECTIVES,
  exports: DIRECTIVES,
})
export class DirectivesModule {}

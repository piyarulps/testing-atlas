import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { PaymentFailureComponent } from '../shared/components/payment-failure/payment-failure.component';
import { PaymentSuccessComponent } from '../shared/components/payment-success/payment-success.component';
import { MobileAppComponent } from './mobile-app.component';

const routes: Routes = [
  { path: '', component: MobileAppComponent },
  { path: 'failure', component: PaymentFailureComponent },
  { path: 'success', component: PaymentSuccessComponent },
  { path: 'expired', component: PaymentFailureComponent }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class MobileAppRoutingModule {}

export const routedComponents = [MobileAppComponent];

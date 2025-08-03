import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { PaymentFailureComponent } from '../shared/components/payment-failure/payment-failure.component';
import { PaymentSuccessComponent } from '../shared/components/payment-success/payment-success.component';
import { ContainerComponent } from './components/container/container.component';
import { PaymentDetailsComponent } from './components/payment-details/payment-details.component';

import { DesktopAppComponent } from './desktop-app.component';

const routes: Routes = [
  {
    path: '',
    component: DesktopAppComponent,
    children: [
      {
        path: '',
        component: ContainerComponent,
        children: [
          {
            path: '',
            component: PaymentDetailsComponent
          },
          {
            path: 'success',
            component: PaymentSuccessComponent
          },
          {
            path: 'failure',
            component: PaymentFailureComponent
          },
          {
            path: 'expired',
            component: PaymentFailureComponent
          }
        ]
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DesktopAppRoutingModule {}

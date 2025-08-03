import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { AppComponent } from './app.component';

const routes: Routes = [
  {
    path: '',
    component: AppComponent,
    children: [
      {
        path: 'mobile',
        loadChildren: () =>
          import('./modules/mobile/mobile-app.module').then(
            (m) => m.MobileAppModule
          )
      },
      {
        path: 'desktop',
        loadChildren: () =>
          import('./modules/desktop/desktop-app.module').then(
            (m) => m.DesktopAppModule
          )
      }
    ]
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}

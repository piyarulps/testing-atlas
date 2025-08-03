import { CustomRouteReuseStrategy } from 'internal/src/app/routing/custom-route-reuse-strategy';
import { NgModule } from '@angular/core';
import { ROUTES } from 'internal/src/app/routing/app-routing';
import { RouteReuseStrategy, RouterModule } from '@angular/router';

@NgModule({
  imports: [RouterModule.forRoot(ROUTES, { useHash: true })],
  providers: [{ provide: RouteReuseStrategy, useClass: CustomRouteReuseStrategy }],
  exports: [RouterModule],
})
export class AppRoutingModule {}

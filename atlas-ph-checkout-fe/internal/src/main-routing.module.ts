import { RouterModule } from '@angular/router';
import { routes } from './main-routes';

export const MainRoutingModule = RouterModule.forRoot(routes, {
  useHash: true
});

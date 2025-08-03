import { Routes } from '@angular/router';

export const SKINS: { [key: string]: string } = {
  DEFAULT: 'default'
};

export const routes: Routes = [
  {
    path: '',
    data: {
      skin: SKINS.DEFAULT
    },
    loadChildren: () => import('./app/app.module').then((m) => m.AppModule)
  }
];

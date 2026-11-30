import { Routes } from '@angular/router';

export const TRENDS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./trends').then((m) => m.Trends),
  },
];

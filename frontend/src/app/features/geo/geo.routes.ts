import { Routes } from '@angular/router';

export const GEO_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./geo').then((m) => m.Geo),
  },
];

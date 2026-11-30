import { Routes } from '@angular/router';
import { publicOnlyGuard } from '@core/auth/guards/public-only.guard';

export const AUTH_ROUTES: Routes = [
  {
    path: 'login',
    canActivate: [publicOnlyGuard],
    loadComponent: () => import('./login/login').then((m) => m.Login),
  },
  {
    path: 'register',
    canActivate: [publicOnlyGuard],
    loadComponent: () => import('./register/register').then((m) => m.Register),
  },
];

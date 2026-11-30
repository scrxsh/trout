import { Routes } from '@angular/router';
import { authGuard } from './core/auth/guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'inicio',
    pathMatch: 'full',
  },
  {
    path: '',
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: '',
    canActivateChild: [authGuard],
    loadComponent: () => import('./layout/layout').then((m) => m.Layout),
    children: [
      {
        path: 'inicio',
        loadChildren: () => import('./features/home/home.routes').then((m) => m.HOME_ROUTES),
      },
      {
        path: 'dashboard',
        loadChildren: () =>
          import('./features/dashboard/dashboard.routes').then((m) => m.DASHBOARD_ROUTES),
      },
      {
        path: 'geo',
        loadChildren: () => import('./features/geo/geo.routes').then((m) => m.GEO_ROUTES),
      },
      {
        path: 'alertas',
        loadChildren: () => import('./features/alerts/alerts.routes').then((m) => m.ALERTS_ROUTES),
      },
      {
        path: 'noticias',
        loadChildren: () => import('./features/feed/feed.routes').then((m) => m.FEED_ROUTES),
      },
      {
        path: 'social',
        loadChildren: () => import('./features/social/social.routes').then((m) => m.SOCIAL_ROUTES),
      },
      {
        path: 'tendencias',
        loadChildren: () => import('./features/trends/trends.routes').then((m) => m.TRENDS_ROUTES),
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'inicio',
  },
];

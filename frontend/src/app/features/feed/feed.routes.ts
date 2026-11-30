import { Routes } from '@angular/router';

export const FEED_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./feed').then((m) => m.Feed),
  },
  {
    path: ':id',
    loadComponent: () => import('./ui/news-detail/news-detail').then((m) => m.NewsDetail),
  },
];

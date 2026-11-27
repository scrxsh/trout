import { Routes } from '@angular/router';

import { Login } from './features/auth/login/login';
import { Register } from './features/auth/register/register';
import { loginGuard } from './core/auth/guards/login-guard';
import { loginPublicGuard } from './core/auth/guards/login-guard-public';
import { Layout } from './layout/layout';

import { Home } from './features/home/home';
import { Dashboard } from './features/dashboard/dashboard';
import { GeoSurveillance } from './features/geo-surveillance/geo-surveillance';
import { Trends } from './features/trends/trends';
import { Events } from './features/events/events';
import { Feed } from './features/feed/feed';
import { Social } from './features/social/social';

export const routes: Routes = [
    {
        path: 'login',
        component: Login,
        canActivate: [loginPublicGuard]
    },
    {
        path: 'register',
        component: Register,
        canActivate: [loginPublicGuard]
    },
    {
        path: '',
        redirectTo: 'inicio',
        pathMatch: 'full',
    },
    {
        path: '',
        component: Layout,
        canActivateChild: [loginGuard],
        children: [
            {
              path: 'inicio',
              component: Home
            },
            {
                path: 'dashboard',
                component: Dashboard
            },
            {
                path: 'geo',
                component: GeoSurveillance
            },
            {
                path: 'alertas',
                component: Events
            },
            {
                path: 'noticias',
                component: Feed
            },
            {
                path: 'social',
                component: Social
            },
            {
                path: 'tendencias',
                component: Trends
            }
        ]
    }
];



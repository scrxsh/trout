import { mergeApplicationConfig, ApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';
import { API_BASE_URL } from './core/config/api.tokens';

const serverApiBaseUrl =
  typeof process !== 'undefined' ? process.env['API_BASE_URL']?.trim() : undefined;

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(withRoutes(serverRoutes)),
    ...(serverApiBaseUrl ? [{ provide: API_BASE_URL, useValue: serverApiBaseUrl }] : []),
  ]
};

export const config = mergeApplicationConfig(appConfig, serverConfig);

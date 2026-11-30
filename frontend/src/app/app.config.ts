import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideAppInitializer, inject, LOCALE_ID} from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { provideHttpClient, withInterceptors } from "@angular/common/http";
import { provideClientHydration, withHttpTransferCacheOptions, withEventReplay } from '@angular/platform-browser';

//Importacion de los interceptores de peticiones
import { authInterceptor } from './core/auth/interceptors/auth.interceptor';
import { ThemeService } from './core/theme/services/theme.service';
import { API_BASE_URL } from './core/config/api.tokens';
import { environment } from '../environments/environment';

import localeEs from '@angular/common/locales/es';
import { registerLocaleData } from '@angular/common';

registerLocaleData (localeEs)

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: LOCALE_ID, useValue: 'es' },
    { provide: API_BASE_URL, useValue: environment.apiUrl },
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),

    provideClientHydration(withHttpTransferCacheOptions({includePostRequests: false}), withEventReplay()),
    // http y clonacion de peticiones en el login
    provideHttpClient(withInterceptors([authInterceptor])),

    provideAppInitializer(() => {
      inject(ThemeService).initialize();
    })
  ]
};

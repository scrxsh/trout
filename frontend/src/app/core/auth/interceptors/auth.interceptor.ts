import { isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { API_BASE_URL, normalizeApiBaseUrl } from '../../config/api.tokens';
import { AuthService } from '../services/auth.service';

function isApiUrl(requestUrl: string, normalizedBaseUrl: string): boolean {
  return (
    requestUrl === normalizedBaseUrl ||
    requestUrl.startsWith(`${normalizedBaseUrl}/`) ||
    requestUrl.startsWith(`${normalizedBaseUrl}?`)
  );
}

// Interceptor de seguridad para comunicarse con el backend de Trout
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const apiBaseUrl = normalizeApiBaseUrl(inject(API_BASE_URL));
  const platformId = inject(PLATFORM_ID);

  const isApiRequest = isApiUrl(req.url, apiBaseUrl);
  const token = authService.getToken();

  // Solo adjuntar el Bearer token a peticiones dirigidas a nuestra API
  const requestToSend =
    isApiRequest && token
      ? req.clone({
          setHeaders: {
            Authorization: `Bearer ${token}`,
          },
        })
      : req;

  return next(requestToSend).pipe(
    catchError((error: unknown) => {
      const loginEndpoint = `${apiBaseUrl}/auth/login`;
      const isLoginRequest =
        req.url === loginEndpoint || req.url.startsWith(`${loginEndpoint}?`);

      if (
        error instanceof HttpErrorResponse &&
        error.status === 401 &&
        isApiRequest &&
        !isLoginRequest &&
        isPlatformBrowser(platformId)
      ) {
        authService.logout();
      }
      return throwError(() => error);
    }),
  );
};

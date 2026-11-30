import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable, PLATFORM_ID, REQUEST, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { Observable, tap } from 'rxjs';
import { injectApiEndpoint } from '../../config/api.tokens';
import { readCookieValue } from '../../utils/cookie.utils';
import { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse } from '../models/auth.model';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly cookieService = inject(CookieService);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly request = inject(REQUEST, { optional: true });
  private readonly apiUrl = injectApiEndpoint('auth');
  private readonly tokenKey = 'jwt_token';

  // Estado de la sesión en toda la app (compatible con navegador y SSR)
  readonly isAuthenticated = signal<boolean>(this.hasToken());

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap((res) => {
        if (res.jwt) {
          this.cookieService.set(this.tokenKey, res.jwt, 7, '/');
          this.isAuthenticated.set(true);
        }
      }),
    );
  }

  register(payload: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.apiUrl}/register`, payload);
  }

  getToken(): string {
    if (isPlatformBrowser(this.platformId)) {
      return this.cookieService.get(this.tokenKey);
    }
    return readCookieValue(this.request?.headers.get('cookie'), this.tokenKey);
  }

  private hasToken(): boolean {
    return this.getToken().length > 0;
  }

  logout(): void {
    this.cookieService.delete(this.tokenKey, '/');
    this.isAuthenticated.set(false);
    this.router.navigate(['/login']);
  }
}

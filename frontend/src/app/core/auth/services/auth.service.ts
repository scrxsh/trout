import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { inject, Injectable, PLATFORM_ID, REQUEST, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CookieService } from 'ngx-cookie-service';
import { Observable, tap } from 'rxjs';
import { injectApiEndpoint } from '../../config/api.tokens';
import { readCookieValue } from '../../utils/cookie.utils';
import {
  AuthenticatedUser,
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
} from '../models/auth.model';

const PROFILES_STORAGE_KEY = 'trout-user-profiles';
const LAST_EMAIL_STORAGE_KEY = 'trout-auth-email';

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
  readonly currentUser = signal<AuthenticatedUser | null>(this.resolveCurrentUser());

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap((res) => {
        if (res.jwt) {
          const email = credentials.email.trim();
          this.cookieService.set(this.tokenKey, res.jwt, 7, '/');
          this.saveFallbackEmail(email);
          this.isAuthenticated.set(true);
          this.currentUser.set(this.resolveCurrentUser(res.jwt, email));
        }
      }),
    );
  }

  register(payload: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.apiUrl}/register`, payload).pipe(
      tap((res) => {
        if (res.numOfErrors === 0 && payload.email) {
          const fullName = [payload.nombre, payload.apellido]
            .map((part) => part.trim())
            .filter(Boolean)
            .join(' ');
          if (fullName) {
            this.saveProfileName(payload.email, fullName);
          }
        }
      }),
    );
  }

  getToken(): string {
    if (isPlatformBrowser(this.platformId)) {
      return this.cookieService.get(this.tokenKey);
    }
    return readCookieValue(this.request?.headers.get('cookie'), this.tokenKey);
  }

  updateDisplayName(name: string): void {
    const trimmed = name.trim();
    const current = this.currentUser();
    if (!trimmed || !current) {
      return;
    }
    this.saveProfileName(current.email, trimmed);
    this.currentUser.set({
      ...current,
      name: trimmed,
      initials: this.computeInitials(trimmed, current.email),
    });
  }

  private hasToken(): boolean {
    return this.getToken().length > 0;
  }

  logout(): void {
    this.cookieService.delete(this.tokenKey, '/');
    this.clearFallbackEmail();
    this.isAuthenticated.set(false);
    this.currentUser.set(null);
    this.router.navigate(['/login']);
  }

  private resolveCurrentUser(
    tokenOverride?: string,
    emailOverride?: string,
  ): AuthenticatedUser | null {
    const token = tokenOverride ?? this.getToken();
    if (!token) {
      return null;
    }

    const claims = this.decodeJwtPayload(token);
    const claimEmail = typeof claims?.['email'] === 'string' ? claims['email'].trim() : '';
    const email = claimEmail || emailOverride || this.loadFallbackEmail() || 'usuario@trout.local';

    const claimNameRaw = claims?.['nombre'] ?? claims?.['name'];
    const claimName = typeof claimNameRaw === 'string' ? claimNameRaw.trim() : '';
    const savedName = this.loadProfileName(email);
    const name = claimName || savedName || this.deriveNameFromEmail(email);

    const roleRaw = claims?.['role'];
    const role = typeof roleRaw === 'string' && roleRaw.trim() ? roleRaw.trim() : 'CITIZEN';

    const subRaw = claims?.['sub'];
    const id = typeof subRaw === 'string' && subRaw.trim() ? subRaw.trim() : null;

    const expRaw = claims?.['exp'];
    let expiresAt: string | null = null;
    if (typeof expRaw === 'number' && Number.isFinite(expRaw)) {
      try {
        expiresAt = new Date(expRaw * 1000).toLocaleDateString('es-CO', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        });
      } catch {
        expiresAt = null;
      }
    }

    return {
      id,
      name,
      email,
      role,
      expiresAt,
      initials: this.computeInitials(name, email),
    };
  }

  private decodeJwtPayload(token: string): Record<string, unknown> | null {
    const parts = token.split('.');
    if (parts.length !== 3 || !parts[1]) {
      return null;
    }
    try {
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');

      let jsonText: string;
      if (typeof atob === 'function') {
        const binary = atob(padded);
        const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
        jsonText = new TextDecoder().decode(bytes);
      } else {
        return null;
      }

      const parsed: unknown = JSON.parse(jsonText);
      return typeof parsed === 'object' && parsed !== null
        ? (parsed as Record<string, unknown>)
        : null;
    } catch {
      return null;
    }
  }

  private deriveNameFromEmail(email: string): string {
    if (!email || email === 'usuario@trout.local') {
      return 'Usuario Trout';
    }
    const localPart = email.split('@')[0] ?? '';
    const words = localPart
      .split(/[._-]+/)
      .map((word) => word.trim())
      .filter(Boolean)
      .slice(0, 3);
    if (words.length === 0) {
      return 'Usuario Trout';
    }
    return words
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  }

  private computeInitials(name: string, email: string): string {
    const words = name
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase();
    }
    if (words.length === 1 && words[0].length >= 2) {
      return words[0].slice(0, 2).toUpperCase();
    }
    const local = email.split('@')[0] ?? 'UT';
    return local.slice(0, 2).toUpperCase() || 'UT';
  }

  private loadProfileName(email: string): string | null {
    if (!isPlatformBrowser(this.platformId) || !email) {
      return null;
    }
    try {
      const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw) as Record<string, unknown>;
      const stored = parsed[email.toLowerCase()];
      return typeof stored === 'string' && stored.trim() ? stored.trim() : null;
    } catch {
      return null;
    }
  }

  private saveProfileName(email: string, name: string): void {
    if (!isPlatformBrowser(this.platformId) || !email) {
      return;
    }
    try {
      const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
      const current = raw ? (JSON.parse(raw) as Record<string, string>) : {};
      current[email.toLowerCase()] = name;
      localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(current));
    } catch {
      // Ignore storage quota errors.
    }
  }

  private loadFallbackEmail(): string | null {
    if (!isPlatformBrowser(this.platformId)) {
      return null;
    }
    try {
      const value = localStorage.getItem(LAST_EMAIL_STORAGE_KEY);
      return value && value.trim() ? value.trim() : null;
    } catch {
      return null;
    }
  }

  private saveFallbackEmail(email: string): void {
    if (!isPlatformBrowser(this.platformId) || !email) {
      return;
    }
    try {
      localStorage.setItem(LAST_EMAIL_STORAGE_KEY, email);
    } catch {
      // Ignore storage quota errors.
    }
  }

  private clearFallbackEmail(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    try {
      localStorage.removeItem(LAST_EMAIL_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
  }
}

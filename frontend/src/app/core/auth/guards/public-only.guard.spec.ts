import { PLATFORM_ID, REQUEST } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, RouterStateSnapshot, UrlTree } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { publicOnlyGuard } from './public-only.guard';

describe('publicOnlyGuard', () => {
  const route = {} as ActivatedRouteSnapshot;
  const state = {} as RouterStateSnapshot;

  it('allows activation when unauthenticated', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { isAuthenticated: () => false } },
      ],
    });

    const result = TestBed.runInInjectionContext(() => publicOnlyGuard(route, state));
    expect(result).toBe(true);
  });

  it('redirects to /inicio when authenticated in browser', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: AuthService, useValue: { isAuthenticated: () => true } },
      ],
    });

    const result = TestBed.runInInjectionContext(() => publicOnlyGuard(route, state));
    expect(result).toBeInstanceOf(UrlTree);
    expect((result as UrlTree).toString()).toBe('/inicio');
  });

  it('redirects to /inicio in SSR when REQUEST carries jwt_token cookie', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: PLATFORM_ID, useValue: 'server' },
        {
          provide: REQUEST,
          useValue: new Request('http://localhost/login', {
            headers: { cookie: 'jwt_token=ssr.jwt.token' },
          }),
        },
      ],
    });

    const result = TestBed.runInInjectionContext(() => publicOnlyGuard(route, state));
    expect(result).toBeInstanceOf(UrlTree);
    expect((result as UrlTree).toString()).toBe('/inicio');
  });

  it('allows activation in SSR prerender when REQUEST is absent', () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: PLATFORM_ID, useValue: 'server' },
        { provide: REQUEST, useValue: null },
      ],
    });

    const result = TestBed.runInInjectionContext(() => publicOnlyGuard(route, state));
    expect(result).toBe(true);
  });
});

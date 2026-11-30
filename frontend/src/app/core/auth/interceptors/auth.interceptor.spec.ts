import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { API_BASE_URL } from '../../config/api.tokens';
import { AuthService } from '../services/auth.service';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpTesting: HttpTestingController;
  let authServiceMock: {
    getToken: ReturnType<typeof vi.fn>;
    logout: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    authServiceMock = {
      getToken: vi.fn().mockReturnValue('fake-jwt-token'),
      logout: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        { provide: API_BASE_URL, useValue: 'http://api.trout.test/api/v1' },
        { provide: AuthService, useValue: authServiceMock },
        { provide: PLATFORM_ID, useValue: 'browser' },
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    http = TestBed.inject(HttpClient);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('attaches Authorization header for requests matching API_BASE_URL', () => {
    http.get('http://api.trout.test/api/v1/alertas/all').subscribe();

    const req = httpTesting.expectOne('http://api.trout.test/api/v1/alertas/all');
    expect(req.request.headers.get('Authorization')).toBe('Bearer fake-jwt-token');
    req.flush([]);
  });

  it('does not attach Authorization header to external URLs', () => {
    http.get('https://external.example.com/public').subscribe();

    const req = httpTesting.expectOne('https://external.example.com/public');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
  });

  it('does not attach Authorization header to prefix-spoofed external URLs', () => {
    http.get('http://api.trout.test/api/v1.evil.com/leak').subscribe();

    const req = httpTesting.expectOne('http://api.trout.test/api/v1.evil.com/leak');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({});
  });

  it('logs out on 401 responses from protected API endpoints', () => {
    let status = 0;
    http.get('http://api.trout.test/api/v1/feed/all').subscribe({
      error: (err) => {
        status = err.status;
      },
    });

    const req = httpTesting.expectOne('http://api.trout.test/api/v1/feed/all');
    req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });

    expect(status).toBe(401);
    expect(authServiceMock.logout).toHaveBeenCalledTimes(1);
  });

  it('does not call logout on 401 from the login endpoint itself', () => {
    let status = 0;
    http.post('http://api.trout.test/api/v1/auth/login', {}).subscribe({
      error: (err) => {
        status = err.status;
      },
    });

    const req = httpTesting.expectOne('http://api.trout.test/api/v1/auth/login');
    req.flush('Invalid credentials', { status: 401, statusText: 'Unauthorized' });

    expect(status).toBe(401);
    expect(authServiceMock.logout).not.toHaveBeenCalled();
  });

  it('does not call logout on 401 from external URLs', () => {
    http.get('https://external.example.com/private').subscribe({ error: () => {} });

    const req = httpTesting.expectOne('https://external.example.com/private');
    req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });

    expect(authServiceMock.logout).not.toHaveBeenCalled();
  });
});

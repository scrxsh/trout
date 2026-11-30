import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { PLATFORM_ID, REQUEST } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { API_BASE_URL } from '../../config/api.tokens';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: API_BASE_URL, useValue: 'http://api.trout.test/api/v1/' },
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(AuthService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('posts login credentials to API_BASE_URL/auth/login', () => {
    service.login({ email: 'user@trout.test', password: 'secret' }).subscribe();

    const req = httpTesting.expectOne('http://api.trout.test/api/v1/auth/login');
    expect(req.request.method).toBe('POST');
    req.flush({ jwt: 'token-123' });

    expect(service.isAuthenticated()).toBe(true);
  });

  it('posts registration payload to API_BASE_URL/auth/register', () => {
    let responseMsg = '';
    service
      .register({
        nombre: 'Carolina',
        apellido: 'Martínez',
        email: 'c.martinez@trout.org',
        password: 'Password1',
        phoneNumber: '3001234567',
      })
      .subscribe((res) => {
        responseMsg = res.msj;
      });

    const req = httpTesting.expectOne('http://api.trout.test/api/v1/auth/register');
    expect(req.request.method).toBe('POST');
    expect(req.request.body.email).toBe('c.martinez@trout.org');
    req.flush({ numOfErrors: 0, msj: 'Exitoso!!!' });

    expect(responseMsg).toBe('Exitoso!!!');
  });

  it('reads jwt_token from SSR REQUEST cookie header', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: PLATFORM_ID, useValue: 'server' },
        {
          provide: REQUEST,
          useValue: new Request('http://localhost/inicio', {
            headers: { cookie: 'health-theme=dark; jwt_token=ssr-token-456' },
          }),
        },
      ],
    });

    const ssrService = TestBed.inject(AuthService);
    expect(ssrService.getToken()).toBe('ssr-token-456');
    expect(ssrService.isAuthenticated()).toBe(true);
  });
});

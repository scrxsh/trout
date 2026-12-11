import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { API_BASE_URL } from '@core/config/api.tokens';
import { Login } from './login';

describe('Login', () => {
  let component: Login;
  let fixture: ComponentFixture<Login>;
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        { provide: API_BASE_URL, useValue: 'http://api.trout.test/api/v1' },
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Login);
    component = fixture.componentInstance;
    httpTesting = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should create split-screen with exactly two grid children and toggle password visibility', () => {
    expect(component).toBeTruthy();
    const el: HTMLElement = fixture.nativeElement;
    const grid = el.querySelector('.grid.md\\:grid-cols-12');
    expect(grid).not.toBeNull();
    expect(grid?.children.length).toBe(2);

    const pwdInput = el.querySelector<HTMLInputElement>('#password')!;
    expect(pwdInput.type).toBe('password');

    component.togglePassword();
    fixture.detectChanges();
    expect(pwdInput.type).toBe('text');
  });

  it('preserves email and clears password when login fails', () => {
    component.loginForm.setValue({
      email: 'usuario@trout.org',
      password: 'WrongPassword1',
    });

    component.inLogin();
    expect(component.isLoading()).toBe(true);

    const req = httpTesting.expectOne('http://api.trout.test/api/v1/auth/login');
    req.flush('Unauthorized', { status: 401, statusText: 'Unauthorized' });
    fixture.detectChanges();

    expect(component.isLoading()).toBe(false);
    expect(component.loginForm.controls.email.value).toBe('usuario@trout.org');
    expect(component.loginForm.controls.password.value).toBe('');
    expect(component.mensaje()).toContain('incorrectos');
  });
});

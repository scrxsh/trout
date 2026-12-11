import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { API_BASE_URL } from '@core/config/api.tokens';

import { Register } from './register';

describe('Register', () => {
  let component: Register;
  let fixture: ComponentFixture<Register>;
  let httpTesting: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Register],
      providers: [
        { provide: API_BASE_URL, useValue: 'http://api.trout.test/api/v1' },
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    httpTesting = TestBed.inject(HttpTestingController);
    router = TestBed.inject(Router);
    await fixture.whenStable();
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should create with invalid initial form', () => {
    expect(component).toBeTruthy();
    expect(component.registerForm.invalid).toBe(true);
  });

  it('evaluates password requirements in real time and toggles password visibility', () => {
    component.registerForm.controls.password.setValue('abc');
    fixture.detectChanges();
    expect(component.passwordStrength().label).toBe('Débil');

    component.registerForm.controls.password.setValue('Password1');
    fixture.detectChanges();
    expect(component.passwordStrength().label).toBe('Fuerte');
    expect(component.passwordChecks().every((r) => r.met)).toBe(true);

    const pwdInput = fixture.nativeElement.querySelector('#reg-password') as HTMLInputElement;
    expect(pwdInput.type).toBe('password');
    component.togglePassword();
    fixture.detectChanges();
    expect(pwdInput.type).toBe('text');
  });

  it('shows validation error when backend responds with numOfErrors > 0', () => {
    component.registerForm.setValue({
      nombre: 'Carolina',
      apellido: 'Martínez',
      phoneNumber: '3001234567',
      email: 'c.martinez@trout.org',
      password: 'Password1',
      confirmPassword: 'Password1',
      terms: true,
    });

    component.onSubmit();

    const req = httpTesting.expectOne('http://api.trout.test/api/v1/auth/register');
    req.flush({ numOfErrors: 1, msj: 'El correo ya existe!!!' });
    fixture.detectChanges();

    expect(component.errorMessage()).toBe('El correo ya existe!!!');
    expect(component.isLoading()).toBe(false);
  });

  it('navigates to /login when registration succeeds', () => {
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);

    component.registerForm.setValue({
      nombre: 'Carolina',
      apellido: 'Martínez',
      phoneNumber: '3001234567',
      email: 'c.martinez@trout.org',
      password: 'Password1',
      confirmPassword: 'Password1',
      terms: true,
    });

    component.onSubmit();

    const req = httpTesting.expectOne('http://api.trout.test/api/v1/auth/register');
    req.flush({ numOfErrors: 0, msj: 'Exitoso!!!' });

    expect(navigateSpy).toHaveBeenCalledWith(['/login']);
  });
});

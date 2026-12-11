import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/services/auth.service';
import { DemoTourService } from '@core/tour/demo-tour.service';
import { AuthQuickPreferences } from '../ui/auth-quick-preferences/auth-quick-preferences';

const EMAIL_PATTERN = /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/;
const PASSWORD_PATTERN = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[a-zA-Z]).{8,16}$/;
const PHONE_PATTERN = /^[+\d\s()-]{7,20}$/;

function passwordsMatchValidator(group: AbstractControl): ValidationErrors | null {
  const password = group.get('password')?.value;
  const confirmPassword = group.get('confirmPassword')?.value;
  return password && confirmPassword && password !== confirmPassword
    ? { passwordMismatch: true }
    : null;
}

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink, AuthQuickPreferences],
  templateUrl: './register.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './register.css',
})
export class Register {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly demoTour = inject(DemoTourService);

  readonly isLoading = signal(false);
  readonly errorMessage = signal('');
  readonly showPassword = signal(false);
  readonly showConfirmPassword = signal(false);

  readonly registerForm = this.fb.group(
    {
      nombre: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(25)]],
      apellido: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(30)]],
      phoneNumber: ['', [Validators.required, Validators.pattern(PHONE_PATTERN)]],
      email: ['', [Validators.required, Validators.pattern(EMAIL_PATTERN)]],
      password: ['', [Validators.required, Validators.pattern(PASSWORD_PATTERN)]],
      confirmPassword: ['', [Validators.required]],
      terms: [false, [Validators.requiredTrue]],
    },
    { validators: passwordsMatchValidator },
  );

  private readonly passwordValue = toSignal(this.registerForm.controls.password.valueChanges, {
    initialValue: '',
  });

  readonly passwordChecks = computed(() => {
    const val = this.passwordValue();
    return [
      { id: 'length', label: '8–16 caracteres', met: val.length >= 8 && val.length <= 16 },
      { id: 'upper', label: 'Una mayúscula', met: /[A-Z]/.test(val) },
      { id: 'lower', label: 'Una minúscula', met: /[a-z]/.test(val) },
      { id: 'number', label: 'Un número', met: /\d/.test(val) },
    ];
  });

  readonly passwordStrength = computed(() => {
    const val = this.passwordValue();
    const passed = this.passwordChecks().filter((c) => c.met).length;
    if (!val) {
      return { passed: 0, label: 'Sin definir', widthPct: '0%', barClass: 'bg-outline-variant' };
    }
    if (passed <= 2) {
      return { passed, label: 'Débil', widthPct: '35%', barClass: 'bg-status-critical' };
    }
    if (passed === 3) {
      return { passed, label: 'Media', widthPct: '70%', barClass: 'bg-status-warning' };
    }
    return { passed, label: 'Fuerte', widthPct: '100%', barClass: 'bg-status-success' };
  });

  togglePassword(): void {
    this.showPassword.update((v) => !v);
  }

  toggleConfirmPassword(): void {
    this.showConfirmPassword.update((v) => !v);
  }

  iniciarTour(): void {
    void this.demoTour.startForRoute('register');
  }

  onSubmit(): void {
    if (this.registerForm.invalid || this.isLoading()) {
      this.registerForm.markAllAsTouched();
      return;
    }

    this.errorMessage.set('');
    this.isLoading.set(true);

    const { nombre, apellido, email, password, phoneNumber } = this.registerForm.getRawValue();

    this.authService
      .register({
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        email: email.trim(),
        password,
        phoneNumber: phoneNumber.trim(),
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (res) => {
          this.isLoading.set(false);
          if (res.numOfErrors > 0) {
            this.errorMessage.set(res.msj || 'No se pudo completar el registro.');
            return;
          }
          this.registerForm.reset();
          this.router.navigate(['/login']);
        },
        error: () => {
          this.isLoading.set(false);
          this.errorMessage.set('Error al registrar la cuenta. Inténtalo de nuevo.');
        },
      });
  }
}

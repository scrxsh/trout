import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '@core/auth/services/auth.service';
import { DemoTourService } from '@core/tour/demo-tour.service';
import { AuthQuickPreferences } from '../ui/auth-quick-preferences/auth-quick-preferences';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink, AuthQuickPreferences],
  templateUrl: './login.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './login.css',
})
export class Login {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly demoTour = inject(DemoTourService);

  readonly mensaje = signal<string>('');
  readonly isLoading = signal<boolean>(false);
  readonly showPassword = signal<boolean>(false);

  readonly loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  togglePassword(): void {
    this.showPassword.update((v) => !v);
  }

  inLogin(): void {
    if (this.loginForm.invalid || this.isLoading()) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.mensaje.set('');
    this.isLoading.set(true);

    this.authService.login(this.loginForm.getRawValue()).subscribe({
      next: () => {
        this.isLoading.set(false);
        this.router.navigate(['/inicio']).then((nav) => {
          if (nav) {
            this.loginForm.reset();
          }
        });
      },
      error: () => {
        this.isLoading.set(false);
        this.loginForm.controls.password.reset('');
        this.mensaje.set('Correo o contraseña incorrectos. Verifica tus datos e inténtalo de nuevo.');
      },
    });
  }

  iniciarTour(): void {
    void this.demoTour.startForRoute('login');
  }
}

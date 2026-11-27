import { afterNextRender, Component, inject, signal, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/auth/services/auth-service';
import { driver } from 'driver.js';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './login.css',
})
export class Login {
  private fb = inject(NonNullableFormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  mensaje = signal<string>('');
  isLoading = signal<boolean>(false);


  loginForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });


  inLogin(): void {
    if (this.loginForm.invalid) return;
    // Extraer los datos del formulario con RawValue - Valor leido
    this.authService.login(this.loginForm.getRawValue()).subscribe({
      next: () => {
        this.router.navigate(['/inicio']).then((nav) => {
          if (nav) this.loginForm.reset();
        });
      },
      error: () => {
        this.isLoading.set(false);
        this.loginForm.reset();
        this.mensaje.set('Error de autenticación');
        setTimeout(() => this.mensaje.set(''), 3000);
      }
    });
  }

  constructor() {
    afterNextRender(() => {
      this.iniciarTour();
    });
  }

  //Driver js
  iniciarTour() {
    const driverObj = driver({
      overlayColor: '#BDB1AF',
      showProgress: true,
      popoverClass: 'driverjs-theme',
      nextBtnText: 'Siguiente',
      prevBtnText: 'Anterior',
      doneBtnText: 'OK',
      steps: [
        {
          element: '#email',
          popover: {
            title: 'Correo Electronico',
            description: 'Ingresa tu correo electronico registrado para acceder.',
            side: 'right',
            align: 'start',
          },
        },
        {
          element: '#password',
          popover: {
            title: 'Contraseña',
            description: 'Clave de la cuenta',
            side: 'left',
            align: 'start',
          },
        },
        {
          element: 'button[type="submit"]',
          popover: {
            title: 'Boton de Logueo',
            description: 'Haz clic aquí para loguearte.',
            side: 'bottom',
            align: 'center',
          },
        },
      ],
    });
    driverObj.drive();
  }
}

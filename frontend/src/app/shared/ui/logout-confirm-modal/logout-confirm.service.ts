import { Injectable, inject, signal } from '@angular/core';
import { AuthService } from '@core/auth/services/auth.service';

@Injectable({
  providedIn: 'root',
})
export class LogoutConfirmService {
  private readonly authService = inject(AuthService, { optional: true });

  readonly isOpen = signal(false);

  open(): void {
    this.isOpen.set(true);
  }

  close(): void {
    this.isOpen.set(false);
  }

  confirm(): void {
    this.isOpen.set(false);
    this.authService?.logout();
  }
}

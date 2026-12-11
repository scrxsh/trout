import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  viewChild,
} from '@angular/core';
import { AuthService } from '@core/auth/services/auth.service';
import {
  closeNativeDialog,
  isBackdropClickOutsideDialog,
  openNativeDialog,
} from '../../utils/dialog.utils';
import { LogoutConfirmService } from './logout-confirm.service';

@Component({
  selector: 'app-logout-confirm-modal',
  imports: [],
  templateUrl: './logout-confirm-modal.html',
  styleUrl: './logout-confirm-modal.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'cancelar()',
  },
})
export class LogoutConfirmModal {
  private readonly logoutConfirm = inject(LogoutConfirmService);
  private readonly authService = inject(AuthService, { optional: true });
  private readonly dialogRef = viewChild<ElementRef<HTMLDialogElement>>('dialogEl');

  protected readonly userEmail = computed(() => this.authService?.currentUser()?.email ?? null);

  constructor() {
    afterNextRender(() => {
      openNativeDialog(this.dialogRef()?.nativeElement);
    });
  }

  protected cancelar(): void {
    closeNativeDialog(this.dialogRef()?.nativeElement);
    this.logoutConfirm.close();
  }

  protected confirmar(): void {
    closeNativeDialog(this.dialogRef()?.nativeElement);
    this.logoutConfirm.confirm();
  }

  protected onDialogCancel(event: Event): void {
    event.preventDefault();
    this.cancelar();
  }

  protected onDialogClose(): void {
    if (this.logoutConfirm.isOpen()) {
      this.logoutConfirm.close();
    }
  }

  protected onDialogClick(event: MouseEvent): void {
    if (isBackdropClickOutsideDialog(event, this.dialogRef()?.nativeElement)) {
      this.cancelar();
    }
  }
}

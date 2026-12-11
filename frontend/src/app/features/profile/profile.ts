import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@core/auth/services/auth.service';
import { NotificationsService } from '@features/notifications';
import { SettingsModalService } from '@features/settings';
import { SupportModalService } from '@features/support';
import {
  LogoutConfirmService,
  closeNativeDialog,
  isBackdropClickOutsideDialog,
  openNativeDialog,
} from '@shared/index';
import { ProfileModalService } from './data-access/profile-modal.service';
import { PROFILE_NAV_ITEMS, ProfileSectionId } from './data-access/profile.model';
import { ProfileNav } from './ui/profile-nav/profile-nav';

@Component({
  selector: 'app-profile',
  imports: [ProfileNav],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'close()',
  },
})
export class Profile {
  private readonly dialogRef = viewChild<ElementRef<HTMLDialogElement>>('dialogEl');
  private readonly platformId = inject(PLATFORM_ID);
  private readonly profileModal = inject(ProfileModalService);
  private readonly settingsModal = inject(SettingsModalService);
  private readonly supportModal = inject(SupportModalService);
  private readonly notificationsService = inject(NotificationsService);
  private readonly logoutConfirm = inject(LogoutConfirmService);
  private readonly authService = inject(AuthService, { optional: true });
  private readonly router = inject(Router, { optional: true });

  protected readonly activeSection = this.profileModal.activeSection;
  protected readonly activeSectionLabel = computed(
    () =>
      PROFILE_NAV_ITEMS.find((item) => item.id === this.activeSection())?.label ?? 'Mi cuenta',
  );

  protected readonly user = computed(() => this.authService?.currentUser() ?? null);
  protected readonly isAuthenticated = computed(() => this.authService?.isAuthenticated() ?? false);
  protected readonly displayName = computed(() => this.user()?.name ?? 'Usuario Trout');
  protected readonly displayEmail = computed(
    () => this.user()?.email ?? 'sin-sesion@trout.local',
  );
  protected readonly displayInitials = computed(() => this.user()?.initials ?? 'UT');
  protected readonly roleLabel = computed(() => {
    const raw = (this.user()?.role ?? 'CITIZEN').toUpperCase();
    if (raw === 'ADMIN') return 'Administrador';
    if (raw === 'DOCTOR') return 'Profesional de salud';
    return 'Ciudadano';
  });
  protected readonly roleScope = computed(() => {
    const raw = (this.user()?.role ?? 'CITIZEN').toUpperCase();
    if (raw === 'ADMIN') return 'Gestión total de alertas, usuarios y analítica';
    if (raw === 'DOCTOR') return 'Vigilancia epidemiológica, tablero y alertas';
    return 'Consulta comunitaria, feed y prevención';
  });

  protected readonly draftName = signal('');
  protected readonly feedbackMessage = signal<string | null>(null);

  constructor() {
    afterNextRender(() => {
      openNativeDialog(this.dialogRef()?.nativeElement);
    });

    effect(() => {
      this.draftName.set(this.user()?.name ?? '');
    });
  }

  protected close(): void {
    closeNativeDialog(this.dialogRef()?.nativeElement);
    this.profileModal.close();
  }

  protected onDialogCancel(event: Event): void {
    event.preventDefault();
    this.close();
  }

  protected onDialogClose(): void {
    if (this.profileModal.isOpen()) {
      this.profileModal.close();
    }
  }

  protected onDialogClick(event: MouseEvent): void {
    if (isBackdropClickOutsideDialog(event, this.dialogRef()?.nativeElement)) {
      this.close();
    }
  }

  protected selectSection(section: ProfileSectionId): void {
    this.feedbackMessage.set(null);
    this.profileModal.selectSection(section);
  }

  protected saveDisplayName(event?: Event): void {
    event?.preventDefault();
    const trimmed = this.draftName().trim();
    if (!trimmed) {
      return;
    }
    this.authService?.updateDisplayName(trimmed);
    this.feedbackMessage.set('Perfil actualizado.');
  }

  protected copyEmail(): void {
    const email = this.displayEmail();
    if (isPlatformBrowser(this.platformId) && typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(email).catch(() => undefined);
    }
    this.feedbackMessage.set('Correo copiado.');
  }

  protected openSettings(): void {
    this.close();
    this.supportModal.close();
    this.notificationsService.close();
    this.settingsModal.open();
  }

  protected openNotifications(): void {
    this.close();
    this.settingsModal.close();
    this.supportModal.close();
    this.notificationsService.open();
  }

  protected openSupport(): void {
    this.close();
    this.settingsModal.close();
    this.notificationsService.close();
    this.supportModal.open();
  }

  protected openDashboard(): void {
    this.close();
    this.router?.navigateByUrl('/dashboard');
  }

  protected logout(): void {
    this.close();
    this.logoutConfirm.open();
  }
}

import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { AuthService } from '@core/auth/services/auth.service';
import { NotificationsService } from '@features/notifications';
import { ProfileModalService } from '@features/profile';
import { SettingsModalService } from '@features/settings';
import { SupportModalService } from '@features/support';
import { LogoutConfirmService } from '@shared/index';
import { PRIMARY_MOBILE_NAV_ITEMS, SECONDARY_MOBILE_NAV_ITEMS} from '../../config/navigation.config';

@Component({
  selector: 'app-bottom-nav',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './bottom-nav.html',
  styleUrl: './bottom-nav.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'closeMore()',
  },
})
export class BottomNav {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly authService = inject(AuthService, { optional: true });
  private readonly settingsModal = inject(SettingsModalService);
  private readonly supportModal = inject(SupportModalService);
  private readonly notificationsService = inject(NotificationsService);
  private readonly profileModal = inject(ProfileModalService);
  private readonly logoutConfirm = inject(LogoutConfirmService);

  protected readonly primaryItems = PRIMARY_MOBILE_NAV_ITEMS;
  protected readonly secondaryItems = SECONDARY_MOBILE_NAV_ITEMS;
  protected readonly moreOpen = signal(false);
  private readonly currentUrl = signal(this.router.url);

  protected readonly isMoreActive = computed(() => {
    if (this.moreOpen()) {
      return true;
    }
    const cleanPath = this.currentUrl().split(/[?#]/)[0];
    return this.secondaryItems.some(
      (item) => cleanPath === item.route || cleanPath.startsWith(`${item.route}/`),
    );
  });

  constructor() {
    this.router.events
      .pipe(
        filter((event): event is NavigationEnd => event instanceof NavigationEnd),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((event) => {
        this.currentUrl.set(event.urlAfterRedirects);
        this.moreOpen.set(false);
      });
  }

  protected toggleMore(): void {
    this.moreOpen.update((open) => !open);
  }

  protected closeMore(): void {
    this.moreOpen.set(false);
  }

  protected openSupport(): void {
    this.closeMore();
    this.settingsModal.close();
    this.notificationsService.close();
    this.profileModal.close();
    this.supportModal.open();
  }

  protected openSettings(): void {
    this.closeMore();
    this.supportModal.close();
    this.notificationsService.close();
    this.profileModal.close();
    this.settingsModal.open();
  }

  protected cerrarSesion(): void {
    this.closeMore();
    this.settingsModal.close();
    this.supportModal.close();
    this.notificationsService.close();
    this.profileModal.close();
    this.logoutConfirm.open();
  }
}

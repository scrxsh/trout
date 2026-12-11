import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs';
import { NotificationsService } from '@features/notifications';
import { ProfileModalService } from '@features/profile';
import { SettingsModalService } from '@features/settings';
import { SupportModalService } from '@features/support';
import { LogoutConfirmService } from '@shared/index';
import { SIDEBAR_NAV_ITEMS } from '../../config/navigation.config';
import { SidebarStateService } from '../../services/sidebar-state.service';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, NgClass],
  templateUrl: './sidebar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './sidebar.css',
})
export class Sidebar {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  public sidebarService = inject(SidebarStateService);

  private readonly currentUrl = signal(this.router.url);
  protected readonly menuItems = SIDEBAR_NAV_ITEMS;

  protected readonly activeIndex = computed(() => {
    const cleanPath = this.currentUrl().split(/[?#]/)[0];
    return this.menuItems.findIndex(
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
      });
  }

  toggleSidebar() {
    this.sidebarService.toggle();
  }

  collapsed(): boolean {
    return this.sidebarService.collapsed();
  }

  private readonly shared = computed(
    () =>
      `sidebar-nav-link relative z-10 h-11 flex items-center rounded-xl ${
        this.sidebarService.collapsed() ? 'justify-center px-2.5' : 'px-3.5 space-x-3'
      }`,
  );

  protected readonly navBase = computed(() => `${this.shared()} text-on-surface`);

  protected readonly navActive = computed(
    () => `${this.shared()} is-active text-on-primary-container font-semibold`,
  );

  protected getItemClass(isActive: boolean): string {
    return isActive ? this.navActive() : this.navBase();
  }

  private readonly settingsModal = inject(SettingsModalService);
  private readonly supportModal = inject(SupportModalService);
  private readonly notificationsService = inject(NotificationsService);
  private readonly profileModal = inject(ProfileModalService);
  private readonly logoutConfirm = inject(LogoutConfirmService);

  openSupport(): void {
    this.settingsModal.close();
    this.notificationsService.close();
    this.profileModal.close();
    this.supportModal.open();
  }

  openSettings(): void {
    this.supportModal.close();
    this.notificationsService.close();
    this.profileModal.close();
    this.settingsModal.open();
  }

  cerrarSesion(): void {
    this.settingsModal.close();
    this.supportModal.close();
    this.notificationsService.close();
    this.profileModal.close();
    this.logoutConfirm.open();
  }
}

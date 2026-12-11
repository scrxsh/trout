import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
  RouterOutlet,
} from '@angular/router';
import { Notifications, NotificationsService } from '@features/notifications';
import { Profile, ProfileModalService } from '@features/profile';
import { Settings, SettingsModalService } from '@features/settings';
import { Support, SupportModalService } from '@features/support';
import { LogoutConfirmModal, LogoutConfirmService } from '@shared/index';
import { BottomNav } from './components/bottom-nav/bottom-nav';
import { Footer } from './components/footer/footer';
import { Navbar } from './components/navbar/navbar';
import { Sidebar } from './components/sidebar/sidebar';
import { SidebarStateService } from './services/sidebar-state.service';

@Component({
  selector: 'app-layout',
  imports: [
    RouterOutlet,
    Sidebar,
    BottomNav,
    Navbar,
    Footer,
    Settings,
    Support,
    Notifications,
    Profile,
    LogoutConfirmModal,
    NgClass,
  ],
  templateUrl: './layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './layout.css',
})
export class Layout {
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  public sidebarService = inject(SidebarStateService);
  protected readonly settingsModal = inject(SettingsModalService);
  protected readonly supportModal = inject(SupportModalService);
  protected readonly notificationsService = inject(NotificationsService);
  protected readonly profileModal = inject(ProfileModalService);
  protected readonly logoutConfirm = inject(LogoutConfirmService);
  protected readonly isNavigating = signal(false);

  constructor() {
    this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.isNavigating.set(true);
      } else if (
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError
      ) {
        this.isNavigating.set(false);
      }
    });
  }

  toggleSidebar() {
    this.sidebarService.toggle();
  }

  collapsed(): boolean {
    return this.sidebarService.collapsed();
  }

  cerrarSesion() {
    this.logoutConfirm.open();
  }
}

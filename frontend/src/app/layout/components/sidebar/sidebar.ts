import { NgClass } from '@angular/common';
import { Component, inject, computed, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '@core/auth/services/auth.service';
import { SidebarStateService } from '../../services/sidebar-state.service';


@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, NgClass],
  templateUrl: './sidebar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './sidebar.css',
})
export class Sidebar {
  public sidebarService = inject(SidebarStateService);

  toggleSidebar() {
    this.sidebarService.toggle();
  }

  collapsed(): boolean {
    return this.sidebarService.collapsed();
  }

  protected menuItems = [
    { label: 'Inicio', route: '/inicio', icon: 'home' },
    { label: 'Dashboard', route: '/dashboard', icon: 'dashboard' },
    { label: 'Vigilancia', route: '/geo', icon: 'map'},
    { label: 'Tendencias', route: '/tendencias', icon: 'trending_up' },
    { label: 'Alertas', route: '/alertas', icon: 'emergency_home'},
    { label: 'Feed', route: '/noticias', icon: 'newsmode' },
    { label: 'Social', route: '/social', icon: 'groups' },
  ];

  private readonly shared = computed(
    () =>
      `flex items-center transition-all duration-200 ease-in-out py-3 ${
        this.sidebarService.collapsed() ? 'justify-center px-3' : 'px-4 space-x-3'
      }`,
  );

  protected readonly navBase = computed(() => {
    const base = `${this.shared()} text-shadow-on-surface hover:bg-primary-container/40 hover:rounded-2xl`;
    return this.sidebarService.collapsed()
      ? `${base} hover:translate-y-1`
      : `${base} hover:translate-x-1`;
  });

  protected readonly navActive = computed(() => {
    const active = `${this.shared()} bg-primary-container/55 text-primary rounded-2xl shadow-sm`;
    return this.sidebarService.collapsed() ? active : `${active} mr-1`;
  });

  protected getItemClass(isActive: boolean): string {
    return isActive ? this.navActive() : this.navBase();
  }

  private authService = inject(AuthService);

  cerrarSesion() {
    this.authService.logout();
  }
}

import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from '@core/auth/services/auth.service';
import { Footer } from './components/footer/footer';
import { Navbar } from './components/navbar/navbar';
import { Sidebar } from './components/sidebar/sidebar';
import { SidebarStateService } from './services/sidebar-state.service';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, Sidebar, Navbar, Footer, NgClass],
  templateUrl: './layout.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './layout.css',
})
export class Layout {
  public sidebarService = inject(SidebarStateService);
  private authService = inject(AuthService);

  toggleSidebar() {
    this.sidebarService.toggle();
  }

  collapsed(): boolean {
    return this.sidebarService.collapsed();
  }

  cerrarSesion() {
    this.authService.logout();
  }
}

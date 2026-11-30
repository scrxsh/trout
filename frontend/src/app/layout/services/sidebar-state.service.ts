import { isPlatformBrowser } from '@angular/common';
import { effect, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class SidebarStateService {
  private readonly platformId = inject(PLATFORM_ID);

  collapsed = signal(false);

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      const storedState = localStorage.getItem('sidebar-collapsed');
      this.collapsed.set(storedState === 'true');

      effect(() => {
        localStorage.setItem('sidebar-collapsed', String(this.collapsed()));
      });
    }
  }

  toggle(): void {
    this.collapsed.update((v) => !v);
  }
}

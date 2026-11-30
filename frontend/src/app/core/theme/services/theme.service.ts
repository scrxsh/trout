import { Injectable, DOCUMENT, REQUEST, inject, signal } from '@angular/core'
import { isPlatformBrowser } from '@angular/common'
import { PLATFORM_ID } from '@angular/core'
import { Theme, ResolvedTheme } from '../models/theme-model'
import { readCookieValue } from '../../utils/cookie.utils';

@Injectable({
  providedIn: 'root'
})

export class ThemeService {

  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly request = inject(REQUEST, {optional: true});
  private readonly cookieName = 'health-theme';
  readonly theme = signal<Theme>('light');
  readonly resolvedTheme = signal<ResolvedTheme>('light');
  readonly isDark = signal<boolean>(false);

  initialize(): void {
    const theme = this.getStoredTheme();
    this.theme.set(theme);
    const resolved = this.resolveTheme(theme);
    this.applyTheme(resolved);
  }

  setTheme(theme: Theme): void{
    this.theme.set(theme);

    const resolved = this.resolveTheme(theme);
    this.resolvedTheme.set(resolved);
    this.applyTheme(resolved);

    if(isPlatformBrowser(this.platformId)){
      this.saveThemeCookie(theme);
    }
  }

  toggleTheme(): void {
    const current = this.resolvedTheme();
    this.setTheme(current === 'dark' ? 'light' : 'dark');
  }

  private getStoredTheme(): Theme {
    if(this.request){
      const cookieHeader = this.request.headers.get('cookie');
      return this.getThemeFromCookie(cookieHeader);
    }

    if(isPlatformBrowser(this.platformId)){
      return this.getThemeFromCookie(document.cookie);
    }
    return 'light';
  }

  private getThemeFromCookie(cookieHeader: string | null): Theme {
    const value = readCookieValue(cookieHeader, this.cookieName);

    if (value === 'dark' || value === 'light' || value === 'system') {
      return value;
    }

    return 'light';
  }

  private resolveTheme(theme: Theme): ResolvedTheme {
    if (theme === 'light') {
      return 'light';
    }

    if (theme === 'dark') {
      return 'dark';
    }

    if(!isPlatformBrowser(this.platformId)){
      return 'light';
    }

    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }


  private applyTheme(theme: ResolvedTheme): void {
    const root = this.document.documentElement;

    root.classList.toggle('dark', theme === 'dark');

    root.style.colorScheme = theme;

    this.resolvedTheme.set(theme);

    this.isDark.set(theme === 'dark');
  }


  private saveThemeCookie(theme: Theme): void {

    const maxAge = 60 * 60 * 24 * 365;

    document.cookie =
        `${this.cookieName}=${theme};` +
        `path=/;` +
        `max-age=${maxAge};` +
        `SameSite=Lax`;
  }
}

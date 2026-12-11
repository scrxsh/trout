import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import {
  AppearancePreferencesService,
  FONT_SCALE_OPTIONS,
  FontScalePx,
  LightingMode,
} from '@features/settings';

@Component({
  selector: 'app-auth-quick-preferences',
  imports: [],
  templateUrl: './auth-quick-preferences.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'close()',
  },
})
export class AuthQuickPreferences {
  protected readonly prefs = inject(AppearancePreferencesService);

  protected readonly isOpen = signal(false);
  protected readonly fontOptions = FONT_SCALE_OPTIONS;

  protected readonly lightingOptions: readonly {
    readonly id: LightingMode;
    readonly label: string;
    readonly icon: string;
  }[] = [
    { id: 'light', label: 'Claro', icon: 'light_mode' },
    { id: 'dark', label: 'Oscuro', icon: 'dark_mode' },
    { id: 'high-contrast', label: 'Contraste', icon: 'contrast' },
  ];

  protected readonly activeIcon = computed(() => {
    switch (this.prefs.lightingMode()) {
      case 'dark':
        return 'dark_mode';
      case 'high-contrast':
        return 'contrast';
      default:
        return 'light_mode';
    }
  });

  protected toggle(): void {
    this.isOpen.update((open) => !open);
  }

  protected close(): void {
    this.isOpen.set(false);
  }

  protected selectLighting(mode: LightingMode): void {
    this.prefs.setLightingMode(mode);
    this.prefs.save();
  }

  protected selectFontScale(px: FontScalePx): void {
    this.prefs.setFontScale(px);
    this.prefs.save();
  }

  protected reset(): void {
    this.prefs.resetAll();
  }
}

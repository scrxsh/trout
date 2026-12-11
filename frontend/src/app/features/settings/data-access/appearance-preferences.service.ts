import { isPlatformBrowser } from '@angular/common';
import { DOCUMENT, Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { ThemeService } from '@core/theme/services/theme.service';
import {
  AppearancePreferences,
  ColorVisionMode,
  DEFAULT_APPEARANCE_PREFERENCES,
  FontScalePx,
  InterfaceDensity,
  LightingMode,
} from './appearance-preferences.model';

const STORAGE_KEY = 'trout-appearance-preferences';

@Injectable({
  providedIn: 'root',
})
export class AppearancePreferencesService {
  private readonly document = inject(DOCUMENT);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly themeService = inject(ThemeService);

  readonly lightingMode = signal<LightingMode>(DEFAULT_APPEARANCE_PREFERENCES.lightingMode);
  readonly density = signal<InterfaceDensity>(DEFAULT_APPEARANCE_PREFERENCES.density);
  readonly primaryColor = signal<string>(DEFAULT_APPEARANCE_PREFERENCES.primaryColor);
  readonly secondaryColor = signal<string>(DEFAULT_APPEARANCE_PREFERENCES.secondaryColor);
  readonly accentColor = signal<string>(DEFAULT_APPEARANCE_PREFERENCES.accentColor);
  readonly fontScale = signal<FontScalePx>(DEFAULT_APPEARANCE_PREFERENCES.fontScale);
  readonly colorVision = signal<ColorVisionMode>(DEFAULT_APPEARANCE_PREFERENCES.colorVision);
  readonly contrastRatio = signal<number>(DEFAULT_APPEARANCE_PREFERENCES.contrastRatio);
  readonly savedFeedback = signal<boolean>(false);

  initialize(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const stored = this.readFromStorage();
    if (stored) {
      this.lightingMode.set(stored.lightingMode);
      this.density.set(stored.density);
      this.primaryColor.set(stored.primaryColor);
      this.secondaryColor.set(stored.secondaryColor);
      this.accentColor.set(stored.accentColor);
      this.fontScale.set(stored.fontScale);
      this.colorVision.set(stored.colorVision);
      this.contrastRatio.set(stored.contrastRatio);
    } else {
      this.lightingMode.set(this.themeService.isDark() ? 'dark' : 'light');
    }

    this.applyAllToDom();
  }

  setLightingMode(mode: LightingMode): void {
    this.lightingMode.set(mode);
    this.savedFeedback.set(false);
    this.applyLightingToDom(mode);
    this.applyColorsToDom();
  }

  toggleLightDark(): void {
    const current = this.lightingMode();
    const nextMode: LightingMode =
      current === 'dark' || current === 'high-contrast' ? 'light' : 'dark';
    this.setLightingMode(nextMode);
    this.persistToStorage();
  }

  setDensity(density: InterfaceDensity): void {
    this.density.set(density);
    this.savedFeedback.set(false);
    this.applyDensityToDom(density);
  }

  setPrimaryColor(hex: string): void {
    this.primaryColor.set(hex);
    this.savedFeedback.set(false);
    this.applyColorsToDom();
  }

  setSecondaryColor(hex: string): void {
    this.secondaryColor.set(hex);
    this.savedFeedback.set(false);
    this.applyColorsToDom();
  }

  setAccentColor(hex: string): void {
    this.accentColor.set(hex);
    this.savedFeedback.set(false);
    this.applyColorsToDom();
  }

  setFontScale(px: FontScalePx): void {
    this.fontScale.set(px);
    this.savedFeedback.set(false);
    this.applyFontScaleToDom(px);
  }

  setColorVision(mode: ColorVisionMode): void {
    this.colorVision.set(mode);
    this.savedFeedback.set(false);
    this.applyColorVisionToDom(mode);
  }

  setContrastRatio(ratio: number): void {
    const clamped = Math.min(14, Math.max(4.5, Math.round(ratio * 10) / 10));
    this.contrastRatio.set(clamped);
    this.savedFeedback.set(false);
  }

  save(): void {
    this.persistToStorage();
    this.savedFeedback.set(true);
  }

  private persistToStorage(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const payload: AppearancePreferences = {
      lightingMode: this.lightingMode(),
      density: this.density(),
      primaryColor: this.primaryColor(),
      secondaryColor: this.secondaryColor(),
      accentColor: this.accentColor(),
      fontScale: this.fontScale(),
      colorVision: this.colorVision(),
      contrastRatio: this.contrastRatio(),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors in restricted browser contexts.
    }
  }

  restorePaletteDefaults(): void {
    this.primaryColor.set(DEFAULT_APPEARANCE_PREFERENCES.primaryColor);
    this.secondaryColor.set(DEFAULT_APPEARANCE_PREFERENCES.secondaryColor);
    this.accentColor.set(DEFAULT_APPEARANCE_PREFERENCES.accentColor);
    this.applyColorsToDom();
    this.save();
  }

  resetAll(): void {
    this.lightingMode.set(DEFAULT_APPEARANCE_PREFERENCES.lightingMode);
    this.density.set(DEFAULT_APPEARANCE_PREFERENCES.density);
    this.primaryColor.set(DEFAULT_APPEARANCE_PREFERENCES.primaryColor);
    this.secondaryColor.set(DEFAULT_APPEARANCE_PREFERENCES.secondaryColor);
    this.accentColor.set(DEFAULT_APPEARANCE_PREFERENCES.accentColor);
    this.fontScale.set(DEFAULT_APPEARANCE_PREFERENCES.fontScale);
    this.colorVision.set(DEFAULT_APPEARANCE_PREFERENCES.colorVision);
    this.contrastRatio.set(DEFAULT_APPEARANCE_PREFERENCES.contrastRatio);
    this.savedFeedback.set(false);

    this.themeService.setTheme('light');

    const root = this.document.documentElement;
    root.classList.remove('high-contrast');
    root.removeAttribute('data-density');
    root.removeAttribute('data-color-vision');
    root.style.fontSize = '';
    root.style.removeProperty('--color-primary');
    root.style.removeProperty('--color-secondary');
    root.style.removeProperty('--color-tertiary');

    if (isPlatformBrowser(this.platformId)) {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors.
      }
    }
  }

  private applyAllToDom(): void {
    this.applyLightingToDom(this.lightingMode());
    this.applyDensityToDom(this.density());
    this.applyFontScaleToDom(this.fontScale());
    this.applyColorVisionToDom(this.colorVision());
    this.applyColorsToDom();
  }

  private applyLightingToDom(mode: LightingMode): void {
    const root = this.document.documentElement;
    if (mode === 'high-contrast') {
      root.classList.remove('dark');
      root.classList.add('high-contrast');
      root.style.colorScheme = 'dark';
      return;
    }

    root.classList.remove('high-contrast');
    this.themeService.setTheme(mode);
  }

  private applyDensityToDom(density: InterfaceDensity): void {
    this.document.documentElement.setAttribute('data-density', density);
  }

  private applyFontScaleToDom(px: FontScalePx): void {
    this.document.documentElement.style.fontSize = px === 16 ? '' : `${px}px`;
  }

  private applyColorVisionToDom(mode: ColorVisionMode): void {
    this.document.documentElement.setAttribute('data-color-vision', mode);
  }

  private applyColorsToDom(): void {
    const root = this.document.documentElement;
    const isHighContrast = this.lightingMode() === 'high-contrast';

    this.syncColorProperty(
      root,
      '--color-primary',
      this.primaryColor(),
      DEFAULT_APPEARANCE_PREFERENCES.primaryColor,
      isHighContrast,
    );
    this.syncColorProperty(
      root,
      '--color-secondary',
      this.secondaryColor(),
      DEFAULT_APPEARANCE_PREFERENCES.secondaryColor,
      isHighContrast,
    );
    this.syncColorProperty(
      root,
      '--color-tertiary',
      this.accentColor(),
      DEFAULT_APPEARANCE_PREFERENCES.accentColor,
      isHighContrast,
    );
  }

  private syncColorProperty(
    root: HTMLElement,
    prop: string,
    value: string,
    defaultValue: string,
    forceClear: boolean,
  ): void {
    if (forceClear || value.toLowerCase() === defaultValue.toLowerCase()) {
      root.style.removeProperty(prop);
    } else {
      root.style.setProperty(prop, value);
    }
  }

  private readFromStorage(): AppearancePreferences | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw) as Partial<AppearancePreferences>;
      const lightingMode: LightingMode =
        parsed.lightingMode === 'light' ||
        parsed.lightingMode === 'dark' ||
        parsed.lightingMode === 'high-contrast'
          ? parsed.lightingMode
          : DEFAULT_APPEARANCE_PREFERENCES.lightingMode;
      const density: InterfaceDensity =
        parsed.density === 'compact' ||
        parsed.density === 'comfortable' ||
        parsed.density === 'spacious'
          ? parsed.density
          : DEFAULT_APPEARANCE_PREFERENCES.density;
      const fontScale: FontScalePx =
        parsed.fontScale === 14 ||
        parsed.fontScale === 16 ||
        parsed.fontScale === 18 ||
        parsed.fontScale === 20
          ? parsed.fontScale
          : DEFAULT_APPEARANCE_PREFERENCES.fontScale;
      const colorVision: ColorVisionMode =
        parsed.colorVision === 'normal' ||
        parsed.colorVision === 'protanopia' ||
        parsed.colorVision === 'deuteranopia' ||
        parsed.colorVision === 'tritanopia' ||
        parsed.colorVision === 'achromatopsia'
          ? parsed.colorVision
          : DEFAULT_APPEARANCE_PREFERENCES.colorVision;

      return {
        lightingMode,
        density,
        primaryColor:
          typeof parsed.primaryColor === 'string' && parsed.primaryColor
            ? parsed.primaryColor
            : DEFAULT_APPEARANCE_PREFERENCES.primaryColor,
        secondaryColor:
          typeof parsed.secondaryColor === 'string' && parsed.secondaryColor
            ? parsed.secondaryColor
            : DEFAULT_APPEARANCE_PREFERENCES.secondaryColor,
        accentColor:
          typeof parsed.accentColor === 'string' && parsed.accentColor
            ? parsed.accentColor
            : DEFAULT_APPEARANCE_PREFERENCES.accentColor,
        fontScale,
        colorVision,
        contrastRatio:
          typeof parsed.contrastRatio === 'number' && Number.isFinite(parsed.contrastRatio)
            ? parsed.contrastRatio
            : DEFAULT_APPEARANCE_PREFERENCES.contrastRatio,
      };
    } catch {
      return null;
    }
  }
}

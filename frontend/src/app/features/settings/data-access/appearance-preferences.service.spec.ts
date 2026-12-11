import { TestBed } from '@angular/core/testing';
import { ThemeService } from '@core/theme/services/theme.service';
import { DEFAULT_APPEARANCE_PREFERENCES } from './appearance-preferences.model';
import { AppearancePreferencesService } from './appearance-preferences.service';

describe('AppearancePreferencesService', () => {
  let service: AppearancePreferencesService;
  let themeService: ThemeService;

  const cleanupDom = () => {
    localStorage.removeItem('trout-appearance-preferences');
    document.cookie = 'health-theme=; path=/; max-age=0';
    const root = document.documentElement;
    root.classList.remove('dark', 'high-contrast');
    root.removeAttribute('data-density');
    root.removeAttribute('data-color-vision');
    root.style.fontSize = '';
    root.style.colorScheme = '';
    root.style.removeProperty('--color-primary');
    root.style.removeProperty('--color-secondary');
    root.style.removeProperty('--color-tertiary');
  };

  beforeEach(() => {
    cleanupDom();
    TestBed.configureTestingModule({});
    themeService = TestBed.inject(ThemeService);
    service = TestBed.inject(AppearancePreferencesService);
  });

  afterEach(() => {
    cleanupDom();
  });

  it('initializes with default values and applies DOM attributes', () => {
    service.initialize();

    expect(service.lightingMode()).toBe(DEFAULT_APPEARANCE_PREFERENCES.lightingMode);
    expect(service.density()).toBe('comfortable');
    expect(service.fontScale()).toBe(16);
    expect(document.documentElement.getAttribute('data-density')).toBe('comfortable');
    expect(document.documentElement.getAttribute('data-color-vision')).toBe('normal');
  });

  it('switches between dark and high-contrast modes without leaving stale CSS overrides', () => {
    service.setPrimaryColor('#002d62');
    expect(document.documentElement.style.getPropertyValue('--color-primary')).toBe('#002d62');

    service.setLightingMode('dark');
    expect(themeService.isDark()).toBe(true);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.classList.contains('high-contrast')).toBe(false);

    service.setLightingMode('high-contrast');
    expect(document.documentElement.classList.contains('high-contrast')).toBe(true);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.style.getPropertyValue('--color-primary')).toBe('');
  });

  it('applies typography scale, persists to localStorage, and resets cleanly', () => {
    service.setFontScale(18);
    service.setDensity('spacious');
    service.setColorVision('deuteranopia');
    service.save();

    expect(document.documentElement.style.fontSize).toBe('18px');
    expect(service.savedFeedback()).toBe(true);

    const raw = localStorage.getItem('trout-appearance-preferences');
    expect(raw).toContain('"fontScale":18');
    expect(raw).toContain('"density":"spacious"');
    expect(raw).toContain('"colorVision":"deuteranopia"');

    // Re-initialize from localStorage on a fresh service instance
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const fresh = TestBed.inject(AppearancePreferencesService);
    fresh.initialize();
    expect(fresh.fontScale()).toBe(18);
    expect(fresh.density()).toBe('spacious');
    expect(fresh.colorVision()).toBe('deuteranopia');

    fresh.resetAll();
    expect(fresh.fontScale()).toBe(16);
    expect(fresh.density()).toBe('comfortable');
    expect(document.documentElement.style.fontSize).toBe('');
    expect(localStorage.getItem('trout-appearance-preferences')).toBeNull();
  });

  it('toggles light/dark persistently preserving saved preferences and exits high-contrast mode', () => {
    service.setFontScale(18);
    service.setLightingMode('dark');
    service.save();
    expect(service.savedFeedback()).toBe(true);

    service.toggleLightDark();
    expect(service.lightingMode()).toBe('light');
    expect(themeService.isDark()).toBe(false);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(service.savedFeedback()).toBe(false);

    const raw = localStorage.getItem('trout-appearance-preferences');
    expect(raw).toContain('"lightingMode":"light"');
    expect(raw).toContain('"fontScale":18');

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const reloaded = TestBed.inject(AppearancePreferencesService);
    reloaded.initialize();
    expect(reloaded.lightingMode()).toBe('light');
    expect(reloaded.fontScale()).toBe(18);

    reloaded.setLightingMode('high-contrast');
    reloaded.toggleLightDark();
    expect(reloaded.lightingMode()).toBe('light');
    expect(document.documentElement.classList.contains('high-contrast')).toBe(false);
  });
});

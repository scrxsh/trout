import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuthQuickPreferences } from './auth-quick-preferences';

describe('AuthQuickPreferences', () => {
  let fixture: ComponentFixture<AuthQuickPreferences>;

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

  beforeEach(async () => {
    cleanupDom();
    await TestBed.configureTestingModule({
      imports: [AuthQuickPreferences],
    }).compileComponents();

    fixture = TestBed.createComponent(AuthQuickPreferences);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    cleanupDom();
  });

  const getToggleBtn = (): HTMLButtonElement =>
    fixture.nativeElement.querySelector('button[aria-label="Preferencias visuales"]');

  const getPopover = (): HTMLElement | null =>
    fixture.nativeElement.querySelector('[role="dialog"]');

  it('toggles open and closes via backdrop click and Escape key', () => {
    expect(getPopover()).toBeNull();

    getToggleBtn().click();
    fixture.detectChanges();
    expect(getPopover()).not.toBeNull();
    expect(getToggleBtn().getAttribute('aria-expanded')).toBe('true');

    const backdrop: HTMLElement = fixture.nativeElement.querySelector('.fixed.inset-0');
    backdrop.click();
    fixture.detectChanges();
    expect(getPopover()).toBeNull();

    getToggleBtn().click();
    fixture.detectChanges();
    expect(getPopover()).not.toBeNull();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(getPopover()).toBeNull();
  });

  it('applies dark mode, high contrast, font scale, and resets cleanly', () => {
    getToggleBtn().click();
    fixture.detectChanges();

    const buttons = Array.from(getPopover()?.querySelectorAll('button') ?? []);
    buttons.find((b) => b.textContent?.includes('Oscuro'))?.click();
    fixture.detectChanges();
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    buttons.find((b) => b.textContent?.includes('Contraste'))?.click();
    fixture.detectChanges();
    expect(document.documentElement.classList.contains('high-contrast')).toBe(true);

    buttons.find((b) => b.textContent?.trim() === '18')?.click();
    fixture.detectChanges();
    expect(document.documentElement.style.fontSize).toBe('18px');
    expect(localStorage.getItem('trout-appearance-preferences')).toContain('"fontScale":18');

    buttons.find((b) => b.textContent?.includes('Restablecer'))?.click();
    fixture.detectChanges();
    expect(document.documentElement.classList.contains('high-contrast')).toBe(false);
    expect(document.documentElement.style.fontSize).toBe('');
  });
});

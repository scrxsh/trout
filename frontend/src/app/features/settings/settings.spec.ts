import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SettingsModalService } from './data-access/settings-modal.service';
import { Settings } from './settings';

describe('Settings', () => {
  let component: Settings;
  let fixture: ComponentFixture<Settings>;
  let settingsModal: SettingsModalService;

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
      imports: [Settings],
    }).compileComponents();

    settingsModal = TestBed.inject(SettingsModalService);
    settingsModal.open();

    fixture = TestBed.createComponent(Settings);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    settingsModal.close();
    cleanupDom();
  });

  it('renders icon-only Material 3 top tabs in exact order without Guía de Accesibilidad or Vista previa', () => {
    expect(component).toBeTruthy();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('dialog')).not.toBeNull();
    expect(el.querySelector('[role="tablist"]')).not.toBeNull();
    expect(el.querySelector('app-live-preview')).toBeNull();
    expect(el.textContent).not.toContain('Vista previa');
    expect(el.textContent).not.toContain('Guía de Accesibilidad');

    const tabs = Array.from(el.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    expect(tabs.map((b) => b.getAttribute('aria-label'))).toEqual([
      'Apariencia',
      'Vigilancia',
      'Notificaciones',
      'Zonas',
      'Usuarios y permisos',
      'Seguridad',
    ]);
    for (const tab of tabs) {
      const label = tab.getAttribute('aria-label') ?? '';
      expect(tab.querySelectorAll('span').length).toBe(1);
      expect(tab.textContent).not.toContain(label);
    }
    expect(tabs[0]?.getAttribute('aria-selected')).toBe('true');
  });

  it('updates lighting mode, font scale, and saves preferences in compact footer', () => {
    const el: HTMLElement = fixture.nativeElement;
    const buttons = Array.from(el.querySelectorAll('button'));

    const highContrastBtn = buttons.find((b) => b.textContent?.includes('Alto contraste'));
    expect(highContrastBtn).toBeTruthy();
    highContrastBtn?.click();
    fixture.detectChanges();
    expect(document.documentElement.classList.contains('high-contrast')).toBe(true);

    const font18Btn = buttons.find((b) => b.textContent?.trim() === '18px');
    expect(font18Btn).toBeTruthy();
    font18Btn?.click();
    fixture.detectChanges();
    expect(document.documentElement.style.fontSize).toBe('18px');

    const saveBtn = el.querySelector<HTMLButtonElement>('footer button:last-child');
    expect(saveBtn?.textContent).toContain('Guardar');
    saveBtn?.click();
    fixture.detectChanges();
    expect(el.querySelector('footer')?.textContent).toContain('Guardado.');
  });

  it('switches to Zonas icon tab and navigates back to Apariencia', () => {
    const el: HTMLElement = fixture.nativeElement;
    const zonasTab = el.querySelector<HTMLButtonElement>('button[role="tab"][aria-label="Zonas"]');
    expect(zonasTab).toBeTruthy();
    zonasTab?.click();
    fixture.detectChanges();

    expect(zonasTab?.getAttribute('aria-selected')).toBe('true');
    expect(el.querySelector('#planned-section-title')?.textContent).toContain('Zonas');
    expect(el.textContent).toContain('Próximamente');

    const backBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Volver a Apariencia'),
    );
    backBtn?.click();
    fixture.detectChanges();

    expect(el.querySelector('[aria-label="Tema"]')).not.toBeNull();
    expect(el.textContent).toContain('Densidad');
  });

  it('closes via close button, backdrop click, and Escape key while keeping inside clicks open', () => {
    const el: HTMLElement = fixture.nativeElement;
    const dialog = el.querySelector('dialog') as HTMLDialogElement;
    const header = el.querySelector('header') as HTMLElement;

    header.click();
    expect(settingsModal.isOpen()).toBe(true);

    const closeBtn = el.querySelector('button[aria-label="Cerrar configuración"]') as HTMLButtonElement;
    closeBtn.click();
    expect(settingsModal.isOpen()).toBe(false);

    settingsModal.open();
    dialog.click();
    expect(settingsModal.isOpen()).toBe(false);

    settingsModal.open();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(settingsModal.isOpen()).toBe(false);
  });
});

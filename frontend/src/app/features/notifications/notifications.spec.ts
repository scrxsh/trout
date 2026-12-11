import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NotificationsService } from './data-access/notifications.service';
import { Notifications } from './notifications';

describe('Notifications', () => {
  let component: Notifications;
  let fixture: ComponentFixture<Notifications>;
  let service: NotificationsService;

  beforeEach(async () => {
    localStorage.removeItem('trout-notifications-prefs');
    localStorage.removeItem('trout-notifications-read-ids');
    localStorage.removeItem('trout-notifications-dismissed-ids');

    await TestBed.configureTestingModule({
      imports: [Notifications],
    }).compileComponents();

    service = TestBed.inject(NotificationsService);
    service.restoreDefaults();
    service.open('inbox');

    fixture = TestBed.createComponent(Notifications);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    service.close();
    localStorage.removeItem('trout-notifications-prefs');
    localStorage.removeItem('trout-notifications-read-ids');
    localStorage.removeItem('trout-notifications-dismissed-ids');
  });

  it('renders 3 icon-only Material 3 tabs with aria-label and zero visible tab labels', () => {
    expect(component).toBeTruthy();
    const el: HTMLElement = fixture.nativeElement;

    const tabs = Array.from(el.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    expect(tabs.map((b) => b.getAttribute('aria-label'))).toEqual([
      'Bandeja',
      'Prioritarias',
      'Preferencias',
    ]);
    for (const tab of tabs) {
      const label = tab.getAttribute('aria-label') ?? '';
      expect(tab.querySelectorAll('span').length).toBe(1);
      expect(tab.textContent).not.toContain(label);
    }
  });

  it('hides filters by default, expands on click, filters inbox, marks items as read, and sends test notifications', () => {
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('dialog')).not.toBeNull();
    expect(Array.from(el.querySelectorAll<HTMLButtonElement>('button')).some((b) => b.textContent?.trim() === 'Críticas')).toBe(false);

    const filtersToggle = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Filtros'),
    );
    filtersToggle?.click();
    fixture.detectChanges();

    const criticalBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.trim() === 'Críticas',
    );
    criticalBtn?.click();
    fixture.detectChanges();
    expect(el.textContent).toContain('Sarampión');

    const unreadBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.trim() === 'Sin leer',
    );
    unreadBtn?.click();
    fixture.detectChanges();

    const markAllBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Marcar todo leído'),
    );
    markAllBtn?.click();
    fixture.detectChanges();

    expect(service.unreadCount()).toBe(0);
    expect(el.querySelector('footer')?.textContent).toContain('Todo marcado como leído.');

    const prefsTab = el.querySelector<HTMLButtonElement>('button[role="tab"][aria-label="Preferencias"]')!;
    prefsTab.click();
    fixture.detectChanges();

    const testBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Enviar aviso de prueba'),
    );
    testBtn?.click();
    fixture.detectChanges();

    expect(service.unreadCount()).toBe(1);
    expect(el.querySelector('footer')?.textContent).toContain('Aviso de prueba enviado.');
  });

  it('closes via close button, backdrop click, and Escape key while keeping inside clicks open', () => {
    const el: HTMLElement = fixture.nativeElement;
    const dialog = el.querySelector('dialog') as HTMLDialogElement;
    const header = el.querySelector('header') as HTMLElement;

    header.click();
    expect(service.isOpen()).toBe(true);

    const closeBtn = el.querySelector('button[aria-label="Cerrar notificaciones"]') as HTMLButtonElement;
    closeBtn.click();
    expect(service.isOpen()).toBe(false);

    service.open();
    dialog.click();
    expect(service.isOpen()).toBe(false);

    service.open();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(service.isOpen()).toBe(false);
  });
});

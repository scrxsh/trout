import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SupportModalService } from './data-access/support-modal.service';
import { Support } from './support';

describe('Support', () => {
  let component: Support;
  let fixture: ComponentFixture<Support>;
  let supportModal: SupportModalService;

  beforeEach(async () => {
    localStorage.removeItem('trout-support-tickets');
    await TestBed.configureTestingModule({
      imports: [Support],
    }).compileComponents();

    supportModal = TestBed.inject(SupportModalService);
    supportModal.open('faq');

    fixture = TestBed.createComponent(Support);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    supportModal.close();
    localStorage.removeItem('trout-support-tickets');
  });

  it('renders 4 icon-only Material 3 tabs with aria-label and zero visible label text', () => {
    expect(component).toBeTruthy();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('dialog')).not.toBeNull();
    const tabs = Array.from(el.querySelectorAll<HTMLButtonElement>('[role="tab"]'));
    expect(tabs.map((b) => b.getAttribute('aria-label'))).toEqual([
      'Preguntas frecuentes',
      'Reportar problema',
      'Estado y diagnóstico',
      'Contacto y guías',
    ]);
    for (const tab of tabs) {
      const label = tab.getAttribute('aria-label') ?? '';
      expect(tab.querySelectorAll('span').length).toBe(1);
      expect(tab.textContent).not.toContain(label);
    }
  });

  it('filters FAQs, creates local support ticket, and inspects system diagnostic', () => {
    const el: HTMLElement = fixture.nativeElement;

    const searchInput = el.querySelector<HTMLInputElement>('input[aria-label="Buscar pregunta frecuente"]')!;
    searchInput.value = 'mapa';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(el.textContent).toContain('mapa de calor');

    const ticketTab = el.querySelector<HTMLButtonElement>('button[role="tab"][aria-label="Reportar problema"]')!;
    ticketTab.click();
    fixture.detectChanges();

    const subjectInput = el.querySelector<HTMLInputElement>('input[aria-label="Asunto del reporte"]')!;
    const detailInput = el.querySelector<HTMLTextAreaElement>('textarea[aria-label="Detalle del reporte"]')!;
    subjectInput.value = 'Filtro lento en barrio Sucre';
    subjectInput.dispatchEvent(new Event('input'));
    detailInput.value = 'Al seleccionar barrio Sucre tarda en refrescar.';
    detailInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const form = el.querySelector('form')!;
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(el.querySelector('footer')?.textContent).toContain('Ticket creado.');
    expect(el.textContent).toContain('Filtro lento en barrio Sucre');

    const statusTab = el.querySelector<HTMLButtonElement>('button[role="tab"][aria-label="Estado y diagnóstico"]')!;
    statusTab.click();
    fixture.detectChanges();
    expect(el.textContent).toContain('Estado actual de la sesión');
    expect(el.textContent).toContain('Operativo');
  });

  it('closes via close button, backdrop click, and Escape key while keeping inside clicks open', () => {
    const el: HTMLElement = fixture.nativeElement;
    const dialog = el.querySelector('dialog') as HTMLDialogElement;
    const header = el.querySelector('header') as HTMLElement;

    header.click();
    expect(supportModal.isOpen()).toBe(true);

    const closeBtn = el.querySelector('button[aria-label="Cerrar soporte"]') as HTMLButtonElement;
    closeBtn.click();
    expect(supportModal.isOpen()).toBe(false);

    supportModal.open();
    dialog.click();
    expect(supportModal.isOpen()).toBe(false);

    supportModal.open();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(supportModal.isOpen()).toBe(false);
  });
});

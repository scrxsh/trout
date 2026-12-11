import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardStateService } from '../../data-access/dashboard-state.service';
import { Bar } from './bar';

describe('Bar', () => {
  let component: Bar;
  let fixture: ComponentFixture<Bar>;
  let state: DashboardStateService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Bar],
    }).compileComponents();

    state = TestBed.inject(DashboardStateService);
    state.resetAll();

    fixture = TestBed.createComponent(Bar);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    state.resetAll();
  });

  it('switches between Analytics, Perspectivas, and Reportes tabs', () => {
    expect(component).toBeTruthy();
    const el: HTMLElement = fixture.nativeElement;
    const tabs = Array.from(el.querySelectorAll<HTMLButtonElement>('[role="tab"]'));

    expect(tabs.map((t) => t.textContent?.trim())).toEqual([
      expect.stringContaining('Analytics'),
      expect.stringContaining('Perspectivas'),
      expect.stringContaining('Reportes'),
    ]);

    const perspectivasTab = tabs.find((t) => t.textContent?.includes('Perspectivas'));
    perspectivasTab?.click();
    fixture.detectChanges();
    expect(state.activeTab()).toBe('perspectivas');
    expect(perspectivasTab?.getAttribute('aria-selected')).toBe('true');

    const reportesTab = tabs.find((t) => t.textContent?.includes('Reportes'));
    reportesTab?.click();
    fixture.detectChanges();
    expect(state.activeTab()).toBe('reportes');
  });

  it('hides filter panel by default, toggles it, updates period, barrio, search query, and clears filters', () => {
    const el: HTMLElement = fixture.nativeElement;

    expect(state.showFilters()).toBe(false);
    expect(el.querySelector('#dashboard-period-filter')).toBeNull();

    const toggleBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Filtros'),
    );
    toggleBtn?.click();
    fixture.detectChanges();
    expect(el.querySelector('#dashboard-period-filter')).not.toBeNull();

    const periodSelect = el.querySelector<HTMLSelectElement>('#dashboard-period-filter')!;
    periodSelect.value = 'ultimo_semestre';
    periodSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(state.selectedPeriod()).toBe('ultimo_semestre');

    const barrioSelect = el.querySelector<HTMLSelectElement>('#dashboard-barrio-filter')!;
    barrioSelect.value = 'Surinema';
    barrioSelect.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(state.selectedBarrio()).toBe('Surinema');

    const searchInput = el.querySelector<HTMLInputElement>('input[aria-label="Buscar en dashboard"]')!;
    searchInput.value = 'Dengue';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(state.searchQuery()).toBe('Dengue');
    expect(state.activeFiltersCount()).toBe(3);

    const clearBtn = Array.from(el.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Limpiar filtros'),
    );
    clearBtn?.click();
    fixture.detectChanges();
    expect(state.selectedPeriod()).toBe('ultimo_mes');
    expect(state.selectedBarrio()).toBe('Todos');
    expect(state.searchQuery()).toBe('');

    toggleBtn?.click();
    fixture.detectChanges();
    expect(el.querySelector('#dashboard-period-filter')).toBeNull();
  });
});

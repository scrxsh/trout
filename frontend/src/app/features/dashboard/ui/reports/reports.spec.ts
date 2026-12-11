import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BaseChartDirective } from 'ng2-charts';
import { DashboardStateService } from '../../data-access/dashboard-state.service';
import { Reports } from './reports';

@Directive({ selector: 'canvas[baseChart]' })
class MockBaseChartDirective {
  @Input() data: unknown;
  @Input() options: unknown;
  @Input() type: unknown;
}

describe('Reports', () => {
  let component: Reports;
  let fixture: ComponentFixture<Reports>;
  let state: DashboardStateService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Reports],
    })
      .overrideComponent(Reports, {
        remove: { imports: [BaseChartDirective] },
        add: { imports: [MockBaseChartDirective] },
      })
      .compileComponents();

    state = TestBed.inject(DashboardStateService);
    state.resetAll();

    fixture = TestBed.createComponent(Reports);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    state.resetAll();
  });

  it('renders compliance and type charts, filters by status, previews detail, and handles empty state', () => {
    expect(component).toBeTruthy();
    expect(fixture.nativeElement.querySelectorAll('canvas').length).toBe(2);

    expect(component.complianceChartData().datasets.length).toBe(3);
    expect(component.typeChartData().datasets[0].data.length).toBe(4);

    const el = fixture.nativeElement as HTMLElement;
    const detailBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Ver detalle'),
    );
    expect(detailBtn).toBeTruthy();
    detailBtn?.click();
    fixture.detectChanges();

    expect(el.querySelector('[role="region"][aria-label="Vista previa de reporte"]')).not.toBeNull();

    const enRevisionChip = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.trim() === 'En revisión',
    );
    enRevisionChip?.click();
    fixture.detectChanges();
    expect(el.textContent).toContain('INM-2026-46');

    state.setSearch('reporte_inexistente_xyz');
    fixture.detectChanges();
    expect(el.textContent).toContain('Limpiar filtros');
  });
});

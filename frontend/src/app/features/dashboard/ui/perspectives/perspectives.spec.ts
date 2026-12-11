import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BaseChartDirective } from 'ng2-charts';
import { DashboardStateService } from '../../data-access/dashboard-state.service';
import { Perspectives } from './perspectives';

@Directive({ selector: 'canvas[baseChart]' })
class MockBaseChartDirective {
  @Input() data: unknown;
  @Input() options: unknown;
  @Input() type: unknown;
}

describe('Perspectives', () => {
  let component: Perspectives;
  let fixture: ComponentFixture<Perspectives>;
  let state: DashboardStateService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Perspectives],
    })
      .overrideComponent(Perspectives, {
        remove: { imports: [BaseChartDirective] },
        add: { imports: [MockBaseChartDirective] },
      })
      .compileComponents();

    state = TestBed.inject(DashboardStateService);
    state.resetAll();

    fixture = TestBed.createComponent(Perspectives);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    state.resetAll();
  });

  it('renders 3 Chart.js perspective visualizations and filters scenarios by barrio and search', () => {
    expect(component).toBeTruthy();
    const canvases = fixture.nativeElement.querySelectorAll('canvas');
    expect(canvases.length).toBe(3);

    expect(component.projectionChartData().datasets.length).toBe(3);
    expect(component.polarChartData().datasets[0].data.length).toBe(5);
    expect(component.ageChartData().datasets.length).toBe(3);

    state.setBarrio('La Magdalena');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Dengue');

    state.setSearch('sin_resultados_abc');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Limpiar filtros');
  });
});

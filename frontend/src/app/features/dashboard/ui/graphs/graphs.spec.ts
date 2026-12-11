import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BaseChartDirective } from 'ng2-charts';
import { DashboardStateService } from '../../data-access/dashboard-state.service';
import { Graphs } from './graphs';

@Directive({ selector: 'canvas[baseChart]' })
class MockBaseChartDirective {
  @Input() data: unknown;
  @Input() options: unknown;
  @Input() type: unknown;
}

describe('Graphs', () => {
  let component: Graphs;
  let fixture: ComponentFixture<Graphs>;
  let state: DashboardStateService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Graphs],
    })
      .overrideComponent(Graphs, {
        remove: { imports: [BaseChartDirective] },
        add: { imports: [MockBaseChartDirective] },
      })
      .compileComponents();

    state = TestBed.inject(DashboardStateService);
    state.resetAll();

    fixture = TestBed.createComponent(Graphs);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    state.resetAll();
  });

  it('reactively filters bar, pie, and line series and handles empty searches', () => {
    expect(component).toBeTruthy();
    expect(component.barChartData().labels?.length).toBe(7);

    state.setBarrio('Surinema');
    fixture.detectChanges();
    expect(component.barChartData().labels).toEqual(['Surinema']);

    state.setSearch('consulta_inexistente_xyz');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Limpiar filtros');
  });
});

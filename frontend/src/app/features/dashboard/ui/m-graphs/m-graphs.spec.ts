import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BaseChartDirective } from 'ng2-charts';
import { DashboardStateService } from '../../data-access/dashboard-state.service';
import { MGraphs } from './m-graphs';

@Directive({ selector: 'canvas[baseChart]' })
class MockBaseChartDirective {
  @Input() data: unknown;
  @Input() options: unknown;
  @Input() plugins: unknown;
  @Input() type: unknown;
}

describe('MGraphs', () => {
  let component: MGraphs;
  let fixture: ComponentFixture<MGraphs>;
  let state: DashboardStateService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MGraphs],
    })
      .overrideComponent(MGraphs, {
        remove: { imports: [BaseChartDirective] },
        add: { imports: [MockBaseChartDirective] },
      })
      .compileComponents();

    state = TestBed.inject(DashboardStateService);
    state.resetAll();

    fixture = TestBed.createComponent(MGraphs);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    state.resetAll();
  });

  it('reactively computes radar and doughnut data from dashboard state', () => {
    expect(component).toBeTruthy();
    const initialTotal = (component.dChartData().datasets[0].data as number[]).reduce(
      (acc, n) => acc + n,
      0,
    );

    state.setPeriod('ultimo_anio');
    fixture.detectChanges();

    const annualTotal = (component.dChartData().datasets[0].data as number[]).reduce(
      (acc, n) => acc + n,
      0,
    );
    expect(annualTotal).toBeGreaterThan(initialTotal);
  });
});

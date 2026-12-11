import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DashboardStateService } from '../../data-access/dashboard-state.service';
import { Kpis } from './kpis';

describe('Kpis', () => {
  let component: Kpis;
  let fixture: ComponentFixture<Kpis>;
  let state: DashboardStateService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Kpis],
    }).compileComponents();

    state = TestBed.inject(DashboardStateService);
    state.resetAll();

    fixture = TestBed.createComponent(Kpis);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    state.resetAll();
  });

  it('reactively updates KPI values when barrio filter changes', () => {
    expect(component).toBeTruthy();
    const initialText = fixture.nativeElement.textContent ?? '';
    expect(initialText).toContain('todos los barrios');

    state.setBarrio('Surinema');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Surinema');
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { KpiCard } from './kpi-card';

describe('KpiCard', () => {
  let fixture: ComponentFixture<KpiCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [KpiCard],
    }).compileComponents();

    fixture = TestBed.createComponent(KpiCard);
    fixture.componentRef.setInput('label', 'Casos activos');
    fixture.componentRef.setInput('value', '20');
    fixture.componentRef.setInput('icon', 'emergency');
    await fixture.whenStable();
  });

  it('renders KPI label and value', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Casos activos');
    expect(el.textContent).toContain('20');
  });
});

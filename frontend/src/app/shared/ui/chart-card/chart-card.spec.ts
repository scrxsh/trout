import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChartCard } from './chart-card';

describe('ChartCard', () => {
  let fixture: ComponentFixture<ChartCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ChartCard],
    }).compileComponents();

    fixture = TestBed.createComponent(ChartCard);
    fixture.componentRef.setInput('title', 'Reportes por barrios');
    fixture.componentRef.setInput('subtitle', 'Resumen mensual');
    await fixture.whenStable();
  });

  it('renders chart title and subtitle', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Reportes por barrios');
    expect(el.textContent).toContain('Resumen mensual');
  });
});

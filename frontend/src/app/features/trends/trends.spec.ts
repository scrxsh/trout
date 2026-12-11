import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BaseChartDirective } from 'ng2-charts';
import { Trends } from './trends';
import { ForecastChart } from './ui/forecast-chart/forecast-chart';

@Directive({ selector: 'canvas[baseChart]' })
class MockBaseChartDirective {
  @Input() data: unknown;
  @Input() options: unknown;
  @Input() type: unknown;
}

describe('Trends', () => {
  let component: Trends;
  let fixture: ComponentFixture<Trends>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Trends],
    })
      .overrideComponent(ForecastChart, {
        remove: { imports: [BaseChartDirective] },
        add: { imports: [MockBaseChartDirective] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(Trends);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create, hide pathology filters by default, and render Chart.js forecast and projections', () => {
    expect(component).toBeTruthy();
    const el: HTMLElement = fixture.nativeElement;
    const text = el.textContent;
    expect(text).toContain('Proyección y Tendencias Epidemiológicas Inteligentes');
    expect(text).toContain('Zona A • Centro / Nororiental');
    expect(text).not.toContain('Patología en análisis:');
    expect(el.querySelectorAll('canvas').length).toBe(2);

    const filtersBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Filtros'),
    );
    filtersBtn?.click();
    fixture.detectChanges();
    expect(el.textContent).toContain('Patología en análisis:');
  });

  it('updates metrics, projections, and chart series when pathology or granularity changes', () => {
    component.selectedPathology.set('Dengue & Arbovirosis');
    component.selectedGranularity.set('months');
    fixture.detectChanges();

    expect(component.selectedPathology()).toBe('Dengue & Arbovirosis');
    expect(component.selectedGranularity()).toBe('months');
    expect(component.metrics()[0].label).toContain('Vectorial');
    expect(component.forecastSeries().peakLabel).toContain('275');
  });
});

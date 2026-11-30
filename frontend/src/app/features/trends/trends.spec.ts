import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Trends } from './trends';

describe('Trends', () => {
  let component: Trends;
  let fixture: ComponentFixture<Trends>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Trends],
    }).compileComponents();

    fixture = TestBed.createComponent(Trends);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create and render metrics and projections', () => {
    expect(component).toBeTruthy();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Proyección y Tendencias Epidemiológicas Inteligentes');
    expect(text).toContain('Zona A • Centro / Nororiental');
  });

  it('updates selected pathology and granularity', () => {
    component.selectedPathology.set('Dengue & Arbovirosis');
    component.selectedGranularity.set('weeks');
    expect(component.selectedPathology()).toBe('Dengue & Arbovirosis');
    expect(component.selectedGranularity()).toBe('weeks');
  });
});

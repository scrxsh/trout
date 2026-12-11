import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SkeletonLoader } from './skeleton-loader';

describe('SkeletonLoader', () => {
  let fixture: ComponentFixture<SkeletonLoader>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SkeletonLoader],
    }).compileComponents();

    fixture = TestBed.createComponent(SkeletonLoader);
  });

  it('renders alert-cards skeleton grid with configurable count', () => {
    fixture.componentRef.setInput('variant', 'alert-cards');
    fixture.componentRef.setInput('count', 3);
    fixture.detectChanges();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('[role="status"]')?.getAttribute('aria-busy')).toBe('true');
    expect(el.querySelectorAll('.grid > div').length).toBe(3);
    expect(el.querySelectorAll('.svp-skeleton').length).toBeGreaterThan(0);
  });

  it('renders trends-chart and map variants cleanly', () => {
    fixture.componentRef.setInput('variant', 'trends-chart');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.svp-skeleton').length).toBeGreaterThan(0);

    fixture.componentRef.setInput('variant', 'map');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.svp-skeleton').length).toBeGreaterThan(0);
  });
});

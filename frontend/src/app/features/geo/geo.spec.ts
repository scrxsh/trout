import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GeoStateService } from './data-access/geo-state.service';
import { Geo } from './geo';

describe('Geo', () => {
  let component: Geo;
  let fixture: ComponentFixture<Geo>;
  let geoState: GeoStateService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Geo],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    geoState = TestBed.inject(GeoStateService);
    geoState.mostrarFiltros.set(false);
    geoState.clearFilters();

    fixture = TestBed.createComponent(Geo);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create with filters hidden by default', () => {
    expect(component).toBeTruthy();
    expect(component.mostrarFiltros()).toBe(false);
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('#geo-disease-filter')).toBeNull();

    const filtersBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Filtros'),
    );
    filtersBtn?.click();
    fixture.detectChanges();

    expect(component.mostrarFiltros()).toBe(true);
    expect(el.querySelector('#geo-disease-filter')).not.toBeNull();
  });
});

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { API_BASE_URL } from '@core/config/api.tokens';

import { ContentRow } from './content-row';

describe('ContentRow', () => {
  let component: ContentRow;
  let fixture: ComponentFixture<ContentRow>;
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContentRow],
      providers: [
        provideRouter([]),
        { provide: API_BASE_URL, useValue: 'http://api.trout.test/api/v1' },
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ContentRow);
    component = fixture.componentInstance;
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.match(() => true).forEach((req) => req.flush([]));
    httpTesting.verify();
  });

  it('should create and render featured news and alerts', async () => {
    fixture.detectChanges();

    httpTesting.expectOne('http://api.trout.test/api/v1/feed/all').flush([
      {
        id: 1,
        titulo: 'Jornada de vacunación',
        descripcion: 'Cobertura regional',
        contenido: 'Detalle',
        urlImg: '/icon.svg',
        fecha: '2026-11-29',
      },
    ]);
    httpTesting.expectOne('http://api.trout.test/api/v1/alertas/all').flush([
      {
        id: 10,
        titulo: 'Alerta preventiva',
        descripcion: 'Monitoreo activo',
        fecha: '2026-11-29',
        tipo: 'Advertencia',
        estado: 'Activa',
        destacada: true,
      },
    ]);

    await fixture.whenStable();
    fixture.detectChanges();

    expect(component).toBeTruthy();
    expect(component.featuredNews().length).toBe(1);
    expect(component.featuredAlerts().length).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('Jornada de vacunación');
    expect(fixture.nativeElement.textContent).toContain('Alerta preventiva');
  });
});

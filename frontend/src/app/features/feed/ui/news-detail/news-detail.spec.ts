import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { API_BASE_URL } from '@core/config/api.tokens';

import { NewsDetail } from './news-detail';

describe('NewsDetail', () => {
  let fixture: ComponentFixture<NewsDetail>;
  let component: NewsDetail;
  let httpTesting: HttpTestingController;
  let paramMap$: BehaviorSubject<ReturnType<typeof convertToParamMap>>;

  beforeEach(async () => {
    paramMap$ = new BehaviorSubject(convertToParamMap({ id: '5' }));

    await TestBed.configureTestingModule({
      imports: [NewsDetail],
      providers: [
        provideRouter([]),
        { provide: API_BASE_URL, useValue: 'http://api.trout.test/api/v1' },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: { paramMap: paramMap$.value },
            paramMap: paramMap$.asObservable(),
          },
        },
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(NewsDetail);
    component = fixture.componentInstance;
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.match(() => true).forEach((req) => req.flush({}));
    httpTesting.verify();
  });

  it('loads and renders all backend fields for the requested news id', async () => {
    fixture.detectChanges();

    const req = httpTesting.expectOne('http://api.trout.test/api/v1/feed/noticia/5');
    req.flush({
      id: 5,
      titulo: 'Boletín Epidemiológico',
      descripcion: 'Resumen semanal de vigilancia',
      contenido: 'Contenido completo del informe clínico enviado por el backend.',
      urlImg: '/icon.svg',
      fecha: '2026-11-29',
    });

    await fixture.whenStable();
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('ID #5');
    expect(text).toContain('Boletín Epidemiológico');
    expect(text).toContain('Resumen semanal de vigilancia');
    expect(text).toContain('Contenido completo del informe clínico enviado por el backend.');
    expect(fixture.nativeElement.querySelector('img')?.getAttribute('src')).toBe('/icon.svg');
  });

  it('renders error alert when backend request fails', async () => {
    fixture.detectChanges();

    const req = httpTesting.expectOne('http://api.trout.test/api/v1/feed/noticia/5');
    req.flush('Not found', { status: 404, statusText: 'Not Found' });

    await fixture.whenStable();
    fixture.detectChanges();

    expect(component.error()).toBe('No se pudo cargar la noticia solicitada.');
    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'No se pudo cargar la noticia solicitada.',
    );
  });
});

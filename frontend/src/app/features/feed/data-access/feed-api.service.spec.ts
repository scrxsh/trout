import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_BASE_URL } from '@core/config/api.tokens';

import { FeedApiService } from './feed-api.service';

describe('FeedApiService', () => {
  let service: FeedApiService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: API_BASE_URL, useValue: 'http://api.trout.test/api/v1/' },
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(FeedApiService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('requests news from API_BASE_URL/feed/all', () => {
    service.getNoticias().subscribe();

    const req = httpTesting.expectOne('http://api.trout.test/api/v1/feed/all');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('requests a single news article by id', () => {
    service.getNoticiaById(7).subscribe();

    const req = httpTesting.expectOne('http://api.trout.test/api/v1/feed/noticia/7');
    expect(req.request.method).toBe('GET');
    req.flush({ id: 7, titulo: 'T', descripcion: 'D', contenido: 'C', urlImg: '', fecha: '2026-11-29' });
  });

  it('posts a new article to /feed/crear and deletes via /feed/:id', () => {
    service
      .createNoticia({
        titulo: 'Nueva campaña',
        descripcion: 'Resumen',
        contenido: 'Texto completo',
        urlImg: '/icon.svg',
        fecha: '2026-11-29',
      })
      .subscribe();

    const createReq = httpTesting.expectOne('http://api.trout.test/api/v1/feed/crear');
    expect(createReq.request.method).toBe('POST');
    createReq.flush({ id: 10, titulo: 'Nueva campaña', descripcion: 'Resumen', contenido: 'Texto completo', urlImg: '/icon.svg', fecha: '2026-11-29' });

    service.deleteNoticia(10).subscribe();
    const deleteReq = httpTesting.expectOne('http://api.trout.test/api/v1/feed/10');
    expect(deleteReq.request.method).toBe('DELETE');
    deleteReq.flush(null);
  });
});

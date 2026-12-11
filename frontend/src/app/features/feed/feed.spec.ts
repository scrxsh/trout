import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { API_BASE_URL } from '@core/config/api.tokens';
import { Noticia } from './data-access/news.model';
import { Feed } from './feed';

function makeNews(id: number, fecha: string, titulo = `Noticia ${id}`): Noticia {
  return {
    id,
    titulo,
    descripcion: `Resumen de ${titulo}`,
    contenido: `Contenido completo de ${titulo}`,
    urlImg: `https://example.com/news-${id}.jpg`,
    fecha,
  };
}

describe('Feed', () => {
  let component: Feed;
  let fixture: ComponentFixture<Feed>;
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Feed],
      providers: [
        { provide: API_BASE_URL, useValue: 'http://api.trout.test/api/v1/' },
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Feed);
    component = fixture.componentInstance;
    httpTesting = TestBed.inject(HttpTestingController);
  });

  const flushFeed = async (items: Noticia[]) => {
    fixture.detectChanges();
    const req = httpTesting.expectOne('http://api.trout.test/api/v1/feed/all');
    req.flush(items);
    await fixture.whenStable();
    fixture.detectChanges();
  };

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('features the latest news item as hero, next 4 in secondary grid, and remaining items in Más noticias', async () => {
    await flushFeed([
      makeNews(1, '2026-11-20', 'Noticia Antigua 1'),
      makeNews(5, '2026-12-03', 'Boletín Última Hora'),
      makeNews(2, '2026-11-28', 'Campaña Rural'),
      makeNews(4, '2026-12-01', 'Red Hospitalaria'),
      makeNews(3, '2026-11-30', 'Contingencia Respiratoria'),
      makeNews(6, '2026-11-18', 'Noticia Extra 6'),
      makeNews(7, '2026-11-15', 'Noticia Extra 7'),
    ]);

    expect(component.featuredNoticia()?.id).toBe(5);
    expect(component.secondaryNoticias().map((n) => n.id)).toEqual([4, 3, 2, 1]);
    expect(component.moreNoticias().map((n) => n.id)).toEqual([6, 7]);

    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Boletín Última Hora');
    expect(el.textContent).toContain('Última noticia');
    expect(el.textContent).toContain('Más noticias');
    expect(el.textContent).toContain('Noticia Extra 6');
    expect(el.textContent).toContain('Noticia Extra 7');
  });

  it('omits the Más noticias section when 5 or fewer articles exist', async () => {
    await flushFeed([
      makeNews(1, '2026-12-01'),
      makeNews(2, '2026-12-02'),
      makeNews(3, '2026-12-03'),
      makeNews(4, '2026-11-29'),
      makeNews(5, '2026-11-28'),
    ]);

    expect(component.featuredNoticia()?.id).toBe(3);
    expect(component.secondaryNoticias()).toHaveLength(4);
    expect(component.moreNoticias()).toHaveLength(0);

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('#more-news-title')).toBeNull();
  });
});

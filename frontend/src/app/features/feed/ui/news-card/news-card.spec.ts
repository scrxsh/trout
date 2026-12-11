import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NewsCard } from './news-card';

const SAMPLE_NEWS = {
  id: 1,
  titulo: 'Salud Pública',
  descripcion: 'Campaña de vacunación en Chiquinquirá',
  contenido: 'Detalle completo',
  urlImg: 'https://example.com/news.jpg',
  fecha: '2026-11-29',
};

describe('NewsCard', () => {
  let fixture: ComponentFixture<NewsCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewsCard],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(NewsCard);
    fixture.componentRef.setInput('noticia', SAMPLE_NEWS);
    await fixture.whenStable();
  });

  it('renders article title and description', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Salud Pública');
    expect(el.textContent).toContain('Campaña de vacunación');
  });

  it('renders hero variant with featured badges and detail link', async () => {
    fixture.componentRef.setInput('variant', 'hero');
    fixture.detectChanges();
    await fixture.whenStable();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Última noticia');
    expect(el.textContent).toContain('Destacado');
    expect(el.querySelector('h2')?.textContent).toContain('Salud Pública');
    expect(el.querySelector('a')?.getAttribute('href')).toContain('/noticias/1');
  });

  it('renders compact BBC variant with title, description, and detail link', async () => {
    fixture.componentRef.setInput('variant', 'compact');
    fixture.detectChanges();
    await fixture.whenStable();

    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h3')?.textContent).toContain('Salud Pública');
    expect(el.textContent).toContain('Campaña de vacunación');
    expect(el.querySelector('a')?.getAttribute('href')).toContain('/noticias/1');
  });
});

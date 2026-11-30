import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NewsCard } from './news-card';

describe('NewsCard', () => {
  let fixture: ComponentFixture<NewsCard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewsCard],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(NewsCard);
    fixture.componentRef.setInput('noticia', {
      id: 1,
      titulo: 'Salud Pública',
      descripcion: 'Campaña de vacunación en Chiquinquirá',
      contenido: 'Detalle completo',
      urlImg: 'https://example.com/news.jpg',
      fecha: '2026-11-29',
    });
    await fixture.whenStable();
  });

  it('renders article title and description', () => {
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Salud Pública');
    expect(el.textContent).toContain('Campaña de vacunación');
  });
});

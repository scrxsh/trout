import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ContentRow } from './content-row';

describe('ContentRow', () => {
  let component: ContentRow;
  let fixture: ComponentFixture<ContentRow>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContentRow],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ContentRow);
    component = fixture.componentInstance;
  });

  it('renders Últimas noticias (latest + secondary news) and Alertas recientes from inputs', () => {
    fixture.componentRef.setInput('noticias', [
      {
        id: 1,
        titulo: 'Boletín anterior',
        descripcion: 'Resumen anterior',
        contenido: 'Detalle 1',
        urlImg: '/icon.svg',
        fecha: '2026-11-20',
      },
      {
        id: 2,
        titulo: 'Jornada de vacunación',
        descripcion: 'Cobertura regional',
        contenido: 'Detalle 2',
        urlImg: '/icon.svg',
        fecha: '2026-12-03',
      },
    ]);
    fixture.componentRef.setInput('alerts', [
      {
        id: 10,
        titulo: 'Alerta preventiva',
        descripcion: 'Monitoreo activo',
        fecha: '2026-12-03',
        tipo: 'Advertencia',
        estado: 'Activa',
        destacada: true,
      },
      {
        id: 11,
        titulo: 'Seguimiento cerrado',
        descripcion: 'Control superado',
        fecha: '2026-11-28',
        tipo: 'Informativa',
        estado: 'Resuelta',
        destacada: false,
      },
    ]);
    fixture.componentRef.setInput('isLoadingNews', false);
    fixture.componentRef.setInput('isLoadingAlerts', false);

    fixture.detectChanges();

    expect(component).toBeTruthy();
    expect(component.latestNews()?.id).toBe(2);
    expect(component.secondaryNews().map((n) => n.id)).toEqual([1]);
    expect(component.featuredAlerts().map((a) => a.id)).toEqual([10, 11]);

    const text = fixture.nativeElement.textContent ?? '';
    expect(text).toContain('Últimas noticias');
    expect(text).toContain('Jornada de vacunación');
    expect(text).toContain('Boletín anterior');
    expect(text).toContain('Alertas recientes');
    expect(text).toContain('Alerta preventiva');
  });
});

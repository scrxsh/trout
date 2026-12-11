import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { API_BASE_URL } from '@core/config/api.tokens';
import { Alerts } from './alerts';
import { Alerta } from './data-access/alert.model';

const SAMPLE_ALERTS: Alerta[] = [
  {
    id: 1,
    titulo: 'Dengue Chiquinquira',
    descripcion: 'Foco en sector norte',
    fecha: '2026-12-03',
    tipo: 'Critica',
    estado: 'Activa',
    destacada: true,
  },
  {
    id: 2,
    titulo: 'Vacunacion escolar',
    descripcion: 'Jornada preventiva',
    fecha: '2026-12-02',
    tipo: 'Informativa',
    estado: 'Programada',
    destacada: true,
  },
  {
    id: 3,
    titulo: 'Calidad de agua',
    descripcion: 'Monitoreo preventivo',
    fecha: '2026-12-01',
    tipo: 'Advertencia',
    estado: 'Activa',
    destacada: true,
  },
  {
    id: 4,
    titulo: 'Cuarta destacada',
    descripcion: 'Alerta respiratoria en centro',
    fecha: '2026-11-30',
    tipo: 'Critica',
    estado: 'Activa',
    destacada: true,
  },
  {
    id: 5,
    titulo: 'Control vectorial',
    descripcion: 'Fumigacion completada en vereda',
    fecha: '2026-11-29',
    tipo: 'Advertencia',
    estado: 'Completada',
    destacada: false,
  },
];

describe('Alerts', () => {
  let component: Alerts;
  let fixture: ComponentFixture<Alerts>;
  let httpTesting: HttpTestingController;

  async function loadInitialAlerts(alerts: Alerta[]): Promise<void> {
    fixture.detectChanges();
    httpTesting.expectOne('http://api.trout.test/api/v1/alertas/all').flush(alerts);
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Alerts],
      providers: [
        { provide: API_BASE_URL, useValue: 'http://api.trout.test/api/v1' },
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Alerts);
    component = fixture.componentInstance;
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.match(() => true).forEach((req) => req.flush([]));
    httpTesting.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('hides filter panel by default and toggles it on click', async () => {
    await loadInitialAlerts(SAMPLE_ALERTS);
    const el: HTMLElement = fixture.nativeElement;

    expect(component.mostrarFiltros()).toBe(false);
    expect(el.querySelector('#alerts-type-filter')).toBeNull();
    expect(el.querySelector('[data-testid="alerts-grid"]')).not.toBeNull();
    expect(el.querySelector('table')).toBeNull();

    const filtersBtn = Array.from(el.querySelectorAll<HTMLButtonElement>('button')).find((b) =>
      b.textContent?.includes('Filtros'),
    );
    filtersBtn?.click();
    fixture.detectChanges();

    expect(component.mostrarFiltros()).toBe(true);
    expect(el.querySelector('#alerts-type-filter')).not.toBeNull();
  });

  it('limits alertasDestacadas to 3 and excludes them from alertasFiltradas', async () => {
    await loadInitialAlerts(SAMPLE_ALERTS);

    expect(component.alertasDestacadas().map((a) => a.id)).toEqual([1, 2, 3]);
    expect(component.alertasFiltradas().map((a) => a.id)).toEqual([4, 5]);
  });

  it('filters alertasFiltradas case-insensitively by search term, type, and status', async () => {
    await loadInitialAlerts(SAMPLE_ALERTS);

    component.buscarTermino.set('RESPIRATORIA');
    expect(component.alertasFiltradas().map((a) => a.id)).toEqual([4]);

    component.buscarTermino.set('CUARTA');
    expect(component.alertasFiltradas().map((a) => a.id)).toEqual([4]);

    component.buscarTermino.set('');
    component.filtroTipo.set('Advertencia');
    expect(component.alertasFiltradas().map((a) => a.id)).toEqual([5]);

    component.filtroTipo.set('Todas');
    component.filtroEstado.set('Activa');
    expect(component.alertasFiltradas().map((a) => a.id)).toEqual([4]);

    component.filtroTipo.set('Critica');
    component.filtroEstado.set('Activa');
    component.buscarTermino.set('centro');
    expect(component.alertasFiltradas().map((a) => a.id)).toEqual([4]);
  });

  it('creates, updates, and deletes alerts successfully and updates resource state', async () => {
    await loadInitialAlerts([SAMPLE_ALERTS[4]]);

    // Create
    component.abrirNueva();
    const newPayload: Omit<Alerta, 'id'> = {
      titulo: 'Nueva alerta',
      descripcion: 'Detalle creado',
      fecha: '2026-12-03',
      tipo: 'Informativa',
      estado: 'Activa',
      destacada: false,
    };
    component.guardarAlerta(newPayload);

    const createReq = httpTesting.expectOne('http://api.trout.test/api/v1/alertas/crear');
    expect(createReq.request.method).toBe('POST');
    const created: Alerta = { id: 99, ...newPayload };
    createReq.flush(created);

    expect(component.mostrarModal()).toBe(false);
    expect(component.isSaving()).toBe(false);
    expect(component.alertasResource.value()?.map((a) => a.id)).toEqual([99, 5]);

    // Update
    component.abrirEditar(created);
    component.guardarAlerta({ ...newPayload, estado: 'Resuelta' });

    const updateReq = httpTesting.expectOne('http://api.trout.test/api/v1/alertas/actualizar/99');
    expect(updateReq.request.method).toBe('PUT');
    const updated: Alerta = { ...created, estado: 'Resuelta' };
    updateReq.flush(updated);

    expect(component.mostrarModal()).toBe(false);
    expect(component.editandoAlerta()).toBeNull();
    expect(component.alertasResource.value()?.find((a) => a.id === 99)?.estado).toBe('Resuelta');

    // Delete
    component.eliminarAlerta(99);
    const deleteReq = httpTesting.expectOne('http://api.trout.test/api/v1/alertas/borrar/99');
    expect(deleteReq.request.method).toBe('DELETE');
    deleteReq.flush(null);

    expect(component.alertasResource.value()?.map((a) => a.id)).toEqual([5]);
  });

  it('sets mutationError and keeps modal open when creating an alert fails', () => {
    fixture.detectChanges();
    httpTesting.expectOne('http://api.trout.test/api/v1/alertas/all').flush([]);

    component.abrirNueva();
    component.guardarAlerta({
      titulo: 'Nueva alerta',
      descripcion: 'Detalle',
      fecha: '2026-11-29',
      tipo: 'Critica',
      estado: 'Activa',
      destacada: false,
    });

    const req = httpTesting.expectOne('http://api.trout.test/api/v1/alertas/crear');
    req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

    expect(component.isSaving()).toBe(false);
    expect(component.mostrarModal()).toBe(true);
    expect(component.mutationError()).toContain('crear');
  });

  it('sets mutationError and renders alert banner when deleting an alert fails', () => {
    fixture.detectChanges();
    httpTesting.expectOne('http://api.trout.test/api/v1/alertas/all').flush([]);

    component.eliminarAlerta(42);
    const req = httpTesting.expectOne('http://api.trout.test/api/v1/alertas/borrar/42');
    req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });
    fixture.detectChanges();

    expect(component.mutationError()).toContain('eliminar');
    const banner = fixture.nativeElement.querySelector('[role="alert"]');
    expect(banner?.textContent).toContain('eliminar');

    component.dismissError();
    expect(component.mutationError()).toBeNull();
  });
});

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { API_BASE_URL } from '@core/config/api.tokens';
import { Alerta } from './alert.model';
import { AlertsApiService } from './alerts-api.service';

describe('AlertsApiService', () => {
  let service: AlertsApiService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        { provide: API_BASE_URL, useValue: 'http://api.trout.test/api/v1/' },
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(AlertsApiService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('requests alerts from API_BASE_URL/alertas/all', () => {
    service.getAlertas().subscribe();

    const req = httpTesting.expectOne('http://api.trout.test/api/v1/alertas/all');
    expect(req.request.method).toBe('GET');
    req.flush([]);
  });

  it('requests a single alert by id from API_BASE_URL/alertas/alerta/:id', () => {
    let loaded: Alerta | undefined;
    service.getAlertaById(7).subscribe((alerta) => {
      loaded = alerta;
    });

    const req = httpTesting.expectOne('http://api.trout.test/api/v1/alertas/alerta/7');
    expect(req.request.method).toBe('GET');
    const mockAlerta: Alerta = {
      id: 7,
      titulo: 'Alerta puntual',
      descripcion: 'Detalle puntual',
      fecha: '2026-12-03',
      tipo: 'Advertencia',
      estado: 'Activa',
      destacada: false,
    };
    req.flush(mockAlerta);

    expect(loaded).toEqual(mockAlerta);
  });

  it('posts, updates, and deletes alerts against API_BASE_URL/alertas endpoints', () => {
    const newPayload: Omit<Alerta, 'id'> = {
      titulo: 'Brote nuevo',
      descripcion: 'Incremento de casos',
      fecha: '2026-12-03',
      tipo: 'Critica',
      estado: 'Activa',
      destacada: true,
    };
    const createdResponse: Alerta = { id: 7, ...newPayload };

    let createdResult: Alerta | undefined;
    service.crearAlerta(newPayload).subscribe((res) => {
      createdResult = res;
    });

    const createReq = httpTesting.expectOne('http://api.trout.test/api/v1/alertas/crear');
    expect(createReq.request.method).toBe('POST');
    expect(createReq.request.body).toEqual(newPayload);
    createReq.flush(createdResponse);
    expect(createdResult).toEqual(createdResponse);

    const updatedPayload: Alerta = { ...createdResponse, estado: 'Resuelta' };
    let updatedResult: Alerta | undefined;
    service.actualizarAlerta(7, updatedPayload).subscribe((res) => {
      updatedResult = res;
    });

    const updateReq = httpTesting.expectOne('http://api.trout.test/api/v1/alertas/actualizar/7');
    expect(updateReq.request.method).toBe('PUT');
    expect(updateReq.request.body).toEqual(updatedPayload);
    updateReq.flush(updatedPayload);
    expect(updatedResult).toEqual(updatedPayload);

    let deletedCompleted = false;
    service.eliminarAlerta(7).subscribe(() => {
      deletedCompleted = true;
    });

    const deleteReq = httpTesting.expectOne('http://api.trout.test/api/v1/alertas/borrar/7');
    expect(deleteReq.request.method).toBe('DELETE');
    deleteReq.flush(null);
    expect(deletedCompleted).toBe(true);
  });
});

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { API_BASE_URL } from '@core/config/api.tokens';
import { Alerts } from './alerts';

describe('Alerts', () => {
  let component: Alerts;
  let fixture: ComponentFixture<Alerts>;
  let httpTesting: HttpTestingController;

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

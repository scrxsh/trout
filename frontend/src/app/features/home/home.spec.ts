import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '@core/auth/services/auth.service';
import { API_BASE_URL } from '@core/config/api.tokens';

import { Home } from './home';
import { KeyInsights } from './ui/key-insights/key-insights';

@Component({ selector: 'app-key-insights', template: '' })
class MockKeyInsights {}

describe('Home', () => {
  let component: Home;
  let fixture: ComponentFixture<Home>;
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [
        provideRouter([]),
        { provide: API_BASE_URL, useValue: 'http://api.trout.test/api/v1' },
        {
          provide: AuthService,
          useValue: {
            isAuthenticated: signal(true),
            currentUser: signal({
              id: '7',
              name: 'Carolina Martínez',
              email: 'c.martinez@trout.org',
              role: 'DOCTOR',
              expiresAt: null,
              initials: 'CM',
            }),
          },
        },
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    })
      .overrideComponent(Home, {
        remove: { imports: [KeyInsights] },
        add: { imports: [MockKeyInsights] },
      })
      .compileComponents();

    fixture = TestBed.createComponent(Home);
    component = fixture.componentInstance;
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.match(() => true).forEach((req) => req.flush([]));
    httpTesting.verify();
  });

  it('renders Material 3 Home with user greeting, /dashboard & /geo links, live metrics, and priority alert', async () => {
    fixture.detectChanges();

    httpTesting.expectOne('http://api.trout.test/api/v1/feed/all').flush([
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
    httpTesting.expectOne('http://api.trout.test/api/v1/alertas/all').flush([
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

    await fixture.whenStable();
    fixture.detectChanges();

    expect(component).toBeTruthy();
    expect(component.activeAlertsCount()).toBe(1);
    expect(component.featuredAlertsCount()).toBe(1);
    expect(component.priorityAlert()?.id).toBe(10);

    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('Hola, Carolina');
    expect(el.textContent).toContain('Alerta prioritaria');
    expect(el.textContent).toContain('Alerta preventiva');
    expect(el.textContent).toContain('Últimas noticias');

    const headerLinks = Array.from(el.querySelectorAll<HTMLAnchorElement>('header a'));
    expect(headerLinks.some((a) => a.getAttribute('href') === '/dashboard')).toBe(true);
    expect(headerLinks.some((a) => a.getAttribute('href') === '/geo')).toBe(true);
  });
});

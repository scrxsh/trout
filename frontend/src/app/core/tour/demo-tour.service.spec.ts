import { Component, PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import type { Config, DriveStep, Driver } from 'driver.js';
import { DEMO_TOUR_DRIVER_LOADER, DemoTourService } from './demo-tour.service';

@Component({ template: '<p>Dummy</p>' })
class DummyRouteComponent {}

describe('DemoTourService', () => {
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = '';
    document.documentElement.classList.remove('dark', 'high-contrast');
    window.history.replaceState({}, '', '/');
  });

  function createMockDriverSetup() {
    const driveSpy = vi.fn();
    const destroySpy = vi.fn();
    let capturedConfig: Config | undefined;

    const fakeDriver: Driver = {
      isActive: () => true,
      refresh: vi.fn(),
      drive: driveSpy,
      setConfig: vi.fn(),
      setSteps: vi.fn(),
      getConfig: () => capturedConfig ?? {},
      getState: () => ({}),
      getActiveIndex: () => 0,
      isFirstStep: () => true,
      isLastStep: () => false,
      getActiveStep: () => undefined,
      getActiveElement: () => undefined,
      getPreviousElement: () => undefined,
      getPreviousStep: () => undefined,
      getNextStep: () => undefined,
      moveNext: vi.fn(),
      movePrevious: vi.fn(),
      moveTo: vi.fn(),
      hasNextStep: () => false,
      hasPreviousStep: () => false,
      highlight: vi.fn(),
      destroy: destroySpy,
    };

    const factorySpy = vi.fn((config?: Config) => {
      capturedConfig = config;
      return fakeDriver;
    });

    return {
      factorySpy,
      driveSpy,
      destroySpy,
      getCapturedConfig: () => capturedConfig,
    };
  }

  it('does nothing safely when running on SSR server platform', async () => {
    const mock = createMockDriverSetup();

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: PLATFORM_ID, useValue: 'server' },
        { provide: DEMO_TOUR_DRIVER_LOADER, useValue: async () => mock.factorySpy },
      ],
    });

    const service = TestBed.inject(DemoTourService);
    service.initialize();

    await expect(service.startForRoute('login')).resolves.toBe(false);
    expect(service.hasDemoFragment()).toBe(false);
    expect(mock.factorySpy).not.toHaveBeenCalled();
  });

  it('detects #demo fragment case-insensitively and resolves all app route keys', () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
    const service = TestBed.inject(DemoTourService);

    expect(service.hasDemoFragment('/geo#demo')).toBe(true);
    expect(service.hasDemoFragment('/login#DEMO')).toBe(true);
    expect(service.hasDemoFragment('/alertas')).toBe(false);
    expect(service.hasDemoFragment('/alertas#otro')).toBe(false);

    expect(service.resolveRouteKey('/')).toBe('inicio');
    expect(service.resolveRouteKey('/inicio#demo')).toBe('inicio');
    expect(service.resolveRouteKey('/login#demo')).toBe('login');
    expect(service.resolveRouteKey('/register#demo')).toBe('register');
    expect(service.resolveRouteKey('/dashboard?tab=reportes#demo')).toBe('dashboard');
    expect(service.resolveRouteKey('/geo#demo')).toBe('geo');
    expect(service.resolveRouteKey('/alertas#demo')).toBe('alertas');
    expect(service.resolveRouteKey('/noticias#demo')).toBe('noticias');
    expect(service.resolveRouteKey('/noticias/15#demo')).toBe('noticia-detalle');
    expect(service.resolveRouteKey('/social#demo')).toBe('social');
    expect(service.resolveRouteKey('/tendencias#demo')).toBe('tendencias');
  });

  it('filters out missing or hidden DOM elements and uses overview fallback when none are visible', async () => {
    const mock = createMockDriverSetup();

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: DEMO_TOUR_DRIVER_LOADER, useValue: async () => mock.factorySpy },
      ],
    });

    const service = TestBed.inject(DemoTourService);

    const visibleEl = document.createElement('div');
    visibleEl.id = 'visible-node';
    const hiddenEl = document.createElement('div');
    hiddenEl.id = 'hidden-node';
    hiddenEl.style.display = 'none';
    document.body.append(visibleEl, hiddenEl);

    const steps: DriveStep[] = [
      { element: '#visible-node', popover: { title: 'Visible' } },
      { element: '#hidden-node', popover: { title: 'Hidden' } },
      { element: '#missing-node', popover: { title: 'Missing' } },
    ];

    const filtered = service.resolveVisibleSteps(steps);
    expect(filtered.length).toBe(1);
    expect(filtered[0].element).toBe('#visible-node');

    visibleEl.remove();
    const started = await service.startForRoute('alertas');
    expect(started).toBe(true);
    expect(mock.driveSpy).toHaveBeenCalledTimes(1);
    const config = mock.getCapturedConfig();
    expect(config?.popoverClass).toBe('trout-driver-popover');
    expect(config?.steps?.length).toBe(1);
    expect(config?.steps?.[0].popover?.title).toBe('Alertas y Prevención');
  });

  it('automatically drives M3 tour on NavigationEnd with #demo and destroys it on route change', async () => {
    vi.useFakeTimers();
    const mock = createMockDriverSetup();

    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'geo', component: DummyRouteComponent },
          { path: 'alertas', component: DummyRouteComponent },
        ]),
        { provide: DEMO_TOUR_DRIVER_LOADER, useValue: async () => mock.factorySpy },
      ],
    });

    const service = TestBed.inject(DemoTourService);
    const router = TestBed.inject(Router);
    service.initialize();

    const mapNode = document.createElement('div');
    mapNode.id = 'mapa';
    document.body.appendChild(mapNode);

    await router.navigate(['/geo'], { fragment: 'demo' });
    await vi.advanceTimersByTimeAsync(220);

    expect(mock.factorySpy).toHaveBeenCalledTimes(1);
    expect(mock.driveSpy).toHaveBeenCalledTimes(1);
    expect(mock.getCapturedConfig()?.steps?.[0].element).toBe('#mapa');

    await router.navigate(['/alertas']);
    expect(mock.destroySpy).toHaveBeenCalledTimes(1);
  });
});

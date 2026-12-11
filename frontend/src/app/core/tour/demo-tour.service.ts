import { isPlatformBrowser } from '@angular/common';
import {
  DestroyRef,
  Injectable,
  InjectionToken,
  PLATFORM_ID,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';
import type { Config, DriveStep, Driver } from 'driver.js';
import { DEMO_TOUR_STEPS, type RouteTourConfig, type TourRouteKey } from './demo-tour.steps';

export type DriverFactory = (options?: Config) => Driver;

export const DEMO_TOUR_DRIVER_LOADER = new InjectionToken<() => Promise<DriverFactory>>(
  'DEMO_TOUR_DRIVER_LOADER',
  {
    providedIn: 'root',
    factory: () => () => import('driver.js').then((mod) => mod.driver),
  },
);

const INITIAL_ROUTE_DELAY_MS = 180;
const RETRY_DELAYS_MS = [220, 350] as const;

@Injectable({
  providedIn: 'root',
})
export class DemoTourService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly loadDriver = inject(DEMO_TOUR_DRIVER_LOADER);

  private initialized = false;
  private activeDriver: Driver | null = null;
  private startTimer: ReturnType<typeof setTimeout> | null = null;
  private launchSequence = 0;

  readonly isRunning = signal(false);

  initialize(): void {
    if (this.initialized) {
      return;
    }
    this.initialized = true;

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.clearStartTimer();
        this.destroyActiveTour();
      } else if (event instanceof NavigationEnd) {
        const url = event.urlAfterRedirects || event.url;
        if (this.hasDemoFragment(url) || this.hasDemoFragment()) {
          this.scheduleTourForUrl(url);
        }
      }
    });

    const onHashChange = (): void => {
      if (this.hasDemoFragment()) {
        this.scheduleTourForUrl(this.router.url);
      }
    };

    window.addEventListener('hashchange', onHashChange);
    this.destroyRef.onDestroy(() => {
      window.removeEventListener('hashchange', onHashChange);
      this.stop();
    });

    if (this.hasDemoFragment()) {
      this.scheduleTourForUrl(this.router.url);
    }
  }

  hasDemoFragment(url?: string): boolean {
    if (!isPlatformBrowser(this.platformId) && url === undefined) {
      return false;
    }

    if (url !== undefined) {
      try {
        const parsedFragment = this.router.parseUrl(url).fragment;
        if (parsedFragment && parsedFragment.trim().toLowerCase() === 'demo') {
          return true;
        }
      } catch {
        // Fallback a inspección manual del fragmento si parseUrl falla
      }
      const hashIdx = url.indexOf('#');
      if (hashIdx === -1) {
        return false;
      }
      const rawFragment = url.slice(hashIdx + 1).split('?')[0];
      return rawFragment.trim().toLowerCase() === 'demo';
    }

    return window.location.hash.replace(/^#/, '').trim().toLowerCase() === 'demo';
  }

  resolveRouteKey(url: string): TourRouteKey | null {
    const cleanPath = url
      .split('#')[0]
      .split('?')[0]
      .trim()
      .toLowerCase()
      .replace(/^\/+|\/+$/g, '');

    if (!cleanPath || cleanPath === 'inicio') {
      return 'inicio';
    }
    if (cleanPath === 'login') {
      return 'login';
    }
    if (cleanPath === 'register') {
      return 'register';
    }
    if (cleanPath === 'dashboard') {
      return 'dashboard';
    }
    if (cleanPath === 'geo') {
      return 'geo';
    }
    if (cleanPath === 'alertas') {
      return 'alertas';
    }
    if (cleanPath === 'noticias') {
      return 'noticias';
    }
    if (cleanPath.startsWith('noticias/')) {
      return 'noticia-detalle';
    }
    if (cleanPath === 'social') {
      return 'social';
    }
    if (cleanPath === 'tendencias') {
      return 'tendencias';
    }

    return null;
  }

  async startForCurrentRoute(): Promise<boolean> {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }
    const routeKey = this.resolveRouteKey(this.router.url);
    if (!routeKey) {
      return false;
    }
    this.clearStartTimer();
    return this.startForRouteInternal(routeKey, { retryOnEmpty: false, attempt: 0 });
  }

  async startForRoute(routeKey: TourRouteKey): Promise<boolean> {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }
    this.clearStartTimer();
    return this.startForRouteInternal(routeKey, { retryOnEmpty: false, attempt: 0 });
  }

  stop(): void {
    this.launchSequence++;
    this.clearStartTimer();
    this.destroyActiveTour();
  }

  private scheduleTourForUrl(url: string): void {
    const routeKey = this.resolveRouteKey(url);
    if (!routeKey) {
      return;
    }

    this.clearStartTimer();
    const sequence = ++this.launchSequence;
    this.startTimer = setTimeout(() => {
      this.startTimer = null;
      if (sequence !== this.launchSequence) {
        return;
      }
      void this.startForRouteInternal(routeKey, { retryOnEmpty: true, attempt: 0, sequence });
    }, INITIAL_ROUTE_DELAY_MS);
  }

  private async startForRouteInternal(
    routeKey: TourRouteKey,
    options: { retryOnEmpty: boolean; attempt: number; sequence?: number },
  ): Promise<boolean> {
    if (!isPlatformBrowser(this.platformId)) {
      return false;
    }

    const config: RouteTourConfig | undefined = DEMO_TOUR_STEPS[routeKey];
    if (!config) {
      return false;
    }

    const sequence = options.sequence ?? ++this.launchSequence;
    const visibleSteps = this.resolveVisibleSteps(config.steps);

    if (
      visibleSteps.length === 0 &&
      options.retryOnEmpty &&
      options.attempt < RETRY_DELAYS_MS.length
    ) {
      const delay = RETRY_DELAYS_MS[options.attempt];
      this.startTimer = setTimeout(() => {
        this.startTimer = null;
        if (sequence !== this.launchSequence) {
          return;
        }
        void this.startForRouteInternal(routeKey, {
          retryOnEmpty: true,
          attempt: options.attempt + 1,
          sequence,
        });
      }, delay);
      return false;
    }

    const stepsToDrive: DriveStep[] =
      visibleSteps.length > 0
        ? visibleSteps
        : [
            {
              popover: {
                title: config.overviewTitle,
                description: config.overviewDescription,
              },
            },
          ];

    let createDriver: DriverFactory;
    try {
      createDriver = await this.loadDriver();
    } catch {
      return false;
    }

    if (sequence !== this.launchSequence || !isPlatformBrowser(this.platformId)) {
      return false;
    }

    this.destroyActiveTour();

    const rootClasses = document.documentElement.classList;
    const overlayColor =
      rootClasses.contains('dark') || rootClasses.contains('high-contrast')
        ? '#000000'
        : '#0b192e';
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const driverObj = createDriver({
      popoverClass: 'trout-driver-popover',
      animate: !prefersReducedMotion,
      smoothScroll: true,
      allowClose: true,
      allowKeyboardControl: true,
      showProgress: true,
      progressText: '{{current}} de {{total}}',
      nextBtnText: 'Siguiente',
      prevBtnText: 'Anterior',
      doneBtnText: 'Entendido',
      stagePadding: 8,
      stageRadius: 14,
      popoverOffset: 12,
      overlayColor,
      overlayOpacity: 0.56,
      steps: stepsToDrive,
      onDestroyed: () => {
        if (this.activeDriver === driverObj) {
          this.activeDriver = null;
        }
        this.isRunning.set(false);
      },
    });

    this.activeDriver = driverObj;
    this.isRunning.set(true);
    driverObj.drive();
    return true;
  }

  resolveVisibleSteps(steps: readonly DriveStep[]): DriveStep[] {
    if (!isPlatformBrowser(this.platformId)) {
      return [];
    }

    return steps.filter((step) => {
      if (!step.element || typeof step.element !== 'string') {
        return true;
      }
      const el = document.querySelector(step.element);
      if (!el) {
        return false;
      }
      if (el.closest('[hidden]')) {
        return false;
      }
      const computed = getComputedStyle(el);
      return computed.display !== 'none' && computed.visibility !== 'hidden';
    });
  }

  private clearStartTimer(): void {
    if (this.startTimer !== null) {
      clearTimeout(this.startTimer);
      this.startTimer = null;
    }
  }

  private destroyActiveTour(): void {
    if (this.activeDriver) {
      const instance = this.activeDriver;
      this.activeDriver = null;
      this.isRunning.set(false);
      try {
        instance.destroy();
      } catch {
        // Ignorar errores de limpieza en entornos sin DOM completo
      }
    } else {
      this.isRunning.set(false);
    }
  }
}

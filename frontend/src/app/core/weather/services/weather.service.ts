import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, PLATFORM_ID, computed, inject, linkedSignal, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { injectApiEndpoint } from '@core/config/api.tokens';
import { map, of, tap } from 'rxjs';
import { ChiquinquiraWeather } from '../models/weather.model';

const WEATHER_CACHE_KEY = 'trout-chiquinquira-weather-v2';
const WEATHER_CACHE_TTL_MS = 10 * 60 * 1000;

interface WeatherRequest {
  force: boolean;
  tick: number;
}

@Injectable({
  providedIn: 'root',
})
export class WeatherService {
  private readonly http = inject(HttpClient, { optional: true });
  private readonly platformId = inject(PLATFORM_ID);
  private readonly apiUrl = injectApiEndpoint('weather');

  private readonly request = signal<WeatherRequest | undefined>(undefined);
  private tick = 0;

  private readonly weatherResource = rxResource<ChiquinquiraWeather, WeatherRequest | undefined>({
    params: () => (!isPlatformBrowser(this.platformId) || !this.http ? undefined : this.request()),
    stream: ({ params }) => {
      if (!params.force) {
        const cached = this.readCache();
        if (cached) {
          return of(cached);
        }
      }

      const options = params.force ? { params: new HttpParams().set('refresh', 'true') } : {};

      return this.http!.get<ChiquinquiraWeather>(`${this.apiUrl}/current`, options).pipe(
        map((response) => {
          if (!this.isValidWeather(response)) {
            throw new Error('Respuesta meteorológica inválida');
          }
          return response;
        }),
        tap((valid) => this.writeCache(valid)),
      );
    },
  });

  readonly weather = linkedSignal<ChiquinquiraWeather | null, ChiquinquiraWeather | null>({
    source: () =>
      this.weatherResource.hasValue() ? (this.weatherResource.value() ?? null) : null,
    computation: (next, previous) => next ?? previous?.value ?? null,
  });

  readonly isLoading = this.weatherResource.isLoading;
  readonly hasError = computed(() => this.weatherResource.error() !== undefined);

  load(force = false): void {
    if (!isPlatformBrowser(this.platformId) || !this.http) {
      return;
    }

    if (!force) {
      const current = this.weather();
      if (current && this.isFresh(current.fetchedAt)) {
        return;
      }
    }

    this.request.set({ force, tick: ++this.tick });
  }

  refresh(): void {
    this.load(true);
  }

  private isFresh(fetchedAt: string): boolean {
    const fetchedMs = Date.parse(fetchedAt);
    if (!Number.isFinite(fetchedMs)) {
      return false;
    }
    const elapsedMs = Date.now() - fetchedMs;
    return elapsedMs >= 0 && elapsedMs < WEATHER_CACHE_TTL_MS;
  }

  private isValidWeather(
    candidate: Partial<ChiquinquiraWeather> | null | undefined,
  ): candidate is ChiquinquiraWeather {
    return Boolean(
      candidate &&
        typeof candidate === 'object' &&
        typeof candidate.location === 'string' &&
        typeof candidate.temperatureC === 'number' &&
        typeof candidate.apparentTemperatureC === 'number' &&
        typeof candidate.humidityPct === 'number' &&
        typeof candidate.precipitationMm === 'number' &&
        typeof candidate.windSpeedKmh === 'number' &&
        typeof candidate.weatherCode === 'number' &&
        typeof candidate.isDay === 'boolean' &&
        typeof candidate.conditionLabel === 'string' &&
        typeof candidate.observedAt === 'string' &&
        typeof candidate.fetchedAt === 'string',
    );
  }

  private readCache(): ChiquinquiraWeather | null {
    try {
      const raw = sessionStorage.getItem(WEATHER_CACHE_KEY);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw) as Partial<ChiquinquiraWeather> | null;
      if (!this.isValidWeather(parsed) || !this.isFresh(parsed.fetchedAt)) {
        sessionStorage.removeItem(WEATHER_CACHE_KEY);
        return null;
      }
      return parsed;
    } catch {
      return null;
    }
  }

  private writeCache(weather: ChiquinquiraWeather): void {
    try {
      sessionStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(weather));
    } catch {
      // Ignorar errores de cuota o acceso restringido en sessionStorage
    }
  }
}

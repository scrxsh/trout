import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, TestRequest, provideHttpClientTesting } from '@angular/common/http/testing';
import { ApplicationRef, PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { API_BASE_URL } from '@core/config/api.tokens';
import { onTestFinished } from 'vitest';
import { ChiquinquiraWeather, resolveWeatherIcon } from '../models/weather.model';
import { WeatherService } from './weather.service';

const WEATHER_CACHE_KEY = 'trout-chiquinquira-weather-v2';
const WEATHER_API_URL = 'http://api.trout.test/api/v1/weather/current';

function buildWeatherResponse(overrides: Partial<ChiquinquiraWeather> = {}): ChiquinquiraWeather {
  return {
    location: 'Chiquinquirá, Colombia',
    temperatureC: 16,
    apparentTemperatureC: 15,
    humidityPct: 78,
    precipitationMm: 0.2,
    windSpeedKmh: 12,
    weatherCode: 2,
    isDay: true,
    conditionLabel: 'Parcialmente nublado',
    observedAt: '2026-12-11T17:45',
    fetchedAt: new Date().toISOString(),
    ...overrides,
  };
}

function createWeatherService(platformId: 'browser' | 'server' = 'browser') {
  sessionStorage.removeItem(WEATHER_CACHE_KEY);

  TestBed.configureTestingModule({
    providers: [
      { provide: PLATFORM_ID, useValue: platformId },
      { provide: API_BASE_URL, useValue: 'http://api.trout.test/api/v1' },
      provideHttpClient(),
      provideHttpClientTesting(),
    ],
  });

  const service = TestBed.inject(WeatherService);
  const httpTesting = TestBed.inject(HttpTestingController);
  const appRef = TestBed.inject(ApplicationRef);

  onTestFinished(() => {
    httpTesting.match(() => true).forEach((req) => {
      if (!req.cancelled) {
        req.flush({});
      }
    });
    httpTesting.verify();
    sessionStorage.removeItem(WEATHER_CACHE_KEY);
  });

  async function expectWeatherRequest(expectedRefresh = false): Promise<TestRequest> {
    let matched: TestRequest | undefined;
    await expect
      .poll(() => {
        matched = httpTesting.match((r) => r.url === WEATHER_API_URL)[0];
        return Boolean(matched);
      })
      .toBe(true);

    expect(matched!.request.method).toBe('GET');
    if (expectedRefresh) {
      expect(matched!.request.params.get('refresh')).toBe('true');
    } else {
      expect(matched!.request.params.has('refresh')).toBe(false);
    }
    return matched!;
  }

  return { service, httpTesting, appRef, expectWeatherRequest };
}

describe('resolveWeatherIcon', () => {
  it('resolves WMO weather codes and day/night variants to Material Symbols icons', () => {
    expect(resolveWeatherIcon(0, true)).toBe('sunny');
    expect(resolveWeatherIcon(0, false)).toBe('clear_night');
    expect(resolveWeatherIcon(1, true)).toBe('partly_cloudy_day');
    expect(resolveWeatherIcon(2, false)).toBe('partly_cloudy_night');
    expect(resolveWeatherIcon(3, true)).toBe('cloud');
    expect(resolveWeatherIcon(45, true)).toBe('foggy');
    expect(resolveWeatherIcon(53, true)).toBe('rainy_light');
    expect(resolveWeatherIcon(61, true)).toBe('rainy');
    expect(resolveWeatherIcon(65, true)).toBe('rainy_heavy');
    expect(resolveWeatherIcon(73, true)).toBe('ac_unit');
    expect(resolveWeatherIcon(95, true)).toBe('thunderstorm');
    expect(resolveWeatherIcon(999, true)).toBe('cloud');
  });
});

describe(WeatherService, () => {
  it('fetches current weather from Trout backend and caches it in sessionStorage', async () => {
    const { service, expectWeatherRequest } = createWeatherService();
    const expected = buildWeatherResponse();

    service.load();
    const req = await expectWeatherRequest(false);
    expect(service.isLoading()).toBe(true);

    req.flush(expected);

    await expect.poll(() => service.isLoading()).toBe(false);
    expect(service.hasError()).toBe(false);
    expect(service.weather()).toEqual(expected);
    expect(sessionStorage.getItem(WEATHER_CACHE_KEY)).toContain('Parcialmente nublado');
  });

  it('hydrates directly from fresh sessionStorage cache without an HTTP request', async () => {
    const { service, httpTesting, appRef } = createWeatherService();
    const cached = buildWeatherResponse({ temperatureC: 13, conditionLabel: 'Niebla', weatherCode: 45 });
    sessionStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(cached));

    service.load();
    await expect.poll(() => service.weather()).toEqual(cached);
    await appRef.whenStable();

    httpTesting.expectNone(WEATHER_API_URL);
    expect(service.isLoading()).toBe(false);
    expect(service.hasError()).toBe(false);
  });

  it('reuses fresh cache on load() and requests ?refresh=true on refresh()', async () => {
    const { service, httpTesting, appRef, expectWeatherRequest } = createWeatherService();

    service.load();
    const initialReq = await expectWeatherRequest(false);
    initialReq.flush(
      buildWeatherResponse({ temperatureC: 14, weatherCode: 3, conditionLabel: 'Nublado' }),
    );
    await expect.poll(() => service.isLoading()).toBe(false);

    service.load();
    await appRef.whenStable();
    httpTesting.expectNone(WEATHER_API_URL);

    service.refresh();
    const refreshReq = await expectWeatherRequest(true);
    refreshReq.flush(
      buildWeatherResponse({ temperatureC: 19, weatherCode: 0, isDay: true, conditionLabel: 'Despejado' }),
    );

    await expect.poll(() => service.weather()?.temperatureC).toBe(19);
    expect(service.weather()?.conditionLabel).toBe('Despejado');
    expect(service.weather()?.weatherCode).toBe(0);
  });

  it('sets hasError on failure and preserves previously loaded weather when refresh fails', async () => {
    const { service, expectWeatherRequest } = createWeatherService();

    service.load();
    const failReq = await expectWeatherRequest(false);
    failReq.flush('Upstream error', { status: 502, statusText: 'Bad Gateway' });

    await expect.poll(() => service.isLoading()).toBe(false);
    expect(service.hasError()).toBe(true);
    expect(service.weather()).toBeNull();

    service.refresh();
    const okReq = await expectWeatherRequest(true);
    okReq.flush(
      buildWeatherResponse({ temperatureC: 17, weatherCode: 61, conditionLabel: 'Lluvia' }),
    );

    await expect.poll(() => service.isLoading()).toBe(false);
    expect(service.hasError()).toBe(false);
    expect(service.weather()?.conditionLabel).toBe('Lluvia');

    service.refresh();
    const timeoutReq = await expectWeatherRequest(true);
    timeoutReq.flush('Timeout', { status: 504, statusText: 'Gateway Timeout' });

    await expect.poll(() => service.isLoading()).toBe(false);
    expect(service.hasError()).toBe(true);
    expect(service.weather()?.temperatureC).toBe(17);
  });

  it('skips HTTP requests during server-side rendering', async () => {
    const { service, httpTesting, appRef } = createWeatherService('server');

    service.load();
    service.refresh();
    await appRef.whenStable();

    httpTesting.expectNone(WEATHER_API_URL);
    expect(service.isLoading()).toBe(false);
    expect(service.weather()).toBeNull();
  });
});

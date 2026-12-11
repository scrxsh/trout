import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AuthService } from '@core/auth/services/auth.service';
import { API_BASE_URL } from '@core/config/api.tokens';
import { NotificationsService } from '@features/notifications';
import { ProfileModalService } from '@features/profile';
import { AppearancePreferencesService } from '@features/settings';
import { Navbar } from './navbar';

describe('Navbar', () => {
  let component: Navbar;
  let fixture: ComponentFixture<Navbar>;
  let notifications: NotificationsService;
  let appearancePrefs: AppearancePreferencesService;
  let profileModal: ProfileModalService;

  const resetThemeStorage = () => {
    localStorage.removeItem('trout-appearance-preferences');
    localStorage.removeItem('trout-notifications-prefs');
    localStorage.removeItem('trout-notifications-read-ids');
    localStorage.removeItem('trout-notifications-dismissed-ids');
    sessionStorage.removeItem('trout-chiquinquira-weather-v2');
    document.cookie = 'health-theme=; path=/; max-age=0';
    document.documentElement.classList.remove('dark', 'high-contrast');
  };

  beforeEach(async () => {
    resetThemeStorage();

    await TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [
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
      ],
    }).compileComponents();

    notifications = TestBed.inject(NotificationsService);
    appearancePrefs = TestBed.inject(AppearancePreferencesService);
    profileModal = TestBed.inject(ProfileModalService);
    appearancePrefs.initialize();
    notifications.restoreDefaults();
    notifications.close();
    profileModal.close();

    fixture = TestBed.createComponent(Navbar);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    notifications.close();
    profileModal.close();
    resetThemeStorage();
  });

  it('shows unread badge and opens Notifications modal when clicking bell icon', () => {
    expect(component).toBeTruthy();
    const el: HTMLElement = fixture.nativeElement;
    const bellBtn = el.querySelector<HTMLButtonElement>('button[aria-label="Notificaciones"]')!;

    expect(bellBtn.textContent).toContain(String(notifications.unreadCount()));
    bellBtn.click();
    fixture.detectChanges();

    expect(notifications.isOpen()).toBe(true);
    bellBtn.click();
    expect(notifications.isOpen()).toBe(false);
  });

  it('shows user initials and opens Profile modal when clicking profile button', () => {
    const el: HTMLElement = fixture.nativeElement;
    const profileBtn = el.querySelector<HTMLButtonElement>('button[aria-label="Perfil de usuario"]')!;

    expect(profileBtn.textContent?.trim()).toBe('CM');
    expect(profileBtn.getAttribute('title')).toContain('Carolina Martínez');

    profileBtn.click();
    fixture.detectChanges();
    expect(profileModal.isOpen()).toBe(true);
    expect(notifications.isOpen()).toBe(false);
  });

  it('toggles light/dark theme from navbar button and persists it across re-initialization', () => {
    const el: HTMLElement = fixture.nativeElement;
    const themeBtn = el.querySelector<HTMLButtonElement>('button[aria-label="Cambiar tema"]')!;

    themeBtn.click();
    fixture.detectChanges();
    expect(appearancePrefs.lightingMode()).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('trout-appearance-preferences')).toContain('"lightingMode":"dark"');

    // Simula recarga de servicio para verificar que no vuelve al tema previo
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const freshPrefs = TestBed.inject(AppearancePreferencesService);
    freshPrefs.initialize();
    expect(freshPrefs.lightingMode()).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    freshPrefs.toggleLightDark();
    expect(freshPrefs.lightingMode()).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });

  it('renders backend weather for Chiquinquirá, resolves icon in frontend, and refreshes with ?refresh=true on click', async () => {
    TestBed.resetTestingModule();
    sessionStorage.removeItem('trout-chiquinquira-weather-v2');

    await TestBed.configureTestingModule({
      imports: [Navbar],
      providers: [
        { provide: API_BASE_URL, useValue: 'http://api.trout.test/api/v1' },
        provideHttpClient(),
        provideHttpClientTesting(),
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
      ],
    }).compileComponents();

    const weatherEndpoint = 'http://api.trout.test/api/v1/weather/current';
    const httpTesting = TestBed.inject(HttpTestingController);
    const localFixture = TestBed.createComponent(Navbar);
    localFixture.detectChanges();

    const initialReq = httpTesting.expectOne(weatherEndpoint);
    initialReq.flush({
      location: 'Chiquinquirá, Colombia',
      temperatureC: 15,
      apparentTemperatureC: 14,
      humidityPct: 80,
      precipitationMm: 0.4,
      windSpeedKmh: 10,
      weatherCode: 61,
      isDay: true,
      conditionLabel: 'Lluvia',
      observedAt: '2026-12-11T17:45',
      fetchedAt: new Date().toISOString(),
    });
    localFixture.detectChanges();
    await localFixture.whenStable();

    const el: HTMLElement = localFixture.nativeElement;
    const weatherBtn = el.querySelector<HTMLButtonElement>('button[title*="Chiquinquirá"]')!;
    expect(weatherBtn).not.toBeNull();
    expect(weatherBtn.textContent).toContain('15°C · Lluvia');
    expect(weatherBtn.textContent).toContain('rainy');
    expect(weatherBtn.getAttribute('title')).toContain('Humedad 80%');
    expect(weatherBtn.getAttribute('title')).toContain('Viento 10 km/h');

    weatherBtn.click();
    localFixture.detectChanges();
    const refreshReq = httpTesting.expectOne((r) => r.url === weatherEndpoint);
    expect(refreshReq.request.params.get('refresh')).toBe('true');
    refreshReq.flush({
      location: 'Chiquinquirá, Colombia',
      temperatureC: 12,
      apparentTemperatureC: 11,
      humidityPct: 74,
      precipitationMm: 0,
      windSpeedKmh: 6,
      weatherCode: 0,
      isDay: false,
      conditionLabel: 'Despejado',
      observedAt: '2026-12-11T19:00',
      fetchedAt: new Date().toISOString(),
    });
    localFixture.detectChanges();
    await localFixture.whenStable();

    expect(weatherBtn.textContent).toContain('12°C · Despejado');
    expect(weatherBtn.textContent).toContain('clear_night');
    httpTesting.verify();
  });
});

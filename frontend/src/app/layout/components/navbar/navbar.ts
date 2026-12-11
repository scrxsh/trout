import { NgClass } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { AuthService } from '@core/auth/services/auth.service';
import { ThemeService } from '@core/theme/services/theme.service';
import { DemoTourService } from '@core/tour/demo-tour.service';
import { WeatherService, resolveWeatherIcon } from '@core/weather';
import { NotificationsService } from '@features/notifications';
import { ProfileModalService } from '@features/profile';
import { AppearancePreferencesService, SettingsModalService } from '@features/settings';
import { SupportModalService } from '@features/support';

@Component({
  selector: 'app-navbar',
  imports: [NgClass],
  templateUrl: './navbar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './navbar.css',
})
export class Navbar {
  private readonly themeService = inject(ThemeService);
  private readonly appearancePrefs = inject(AppearancePreferencesService);
  private readonly authService = inject(AuthService, { optional: true });
  protected readonly notifications = inject(NotificationsService);
  protected readonly profileModal = inject(ProfileModalService);
  private readonly settingsModal = inject(SettingsModalService);
  private readonly supportModal = inject(SupportModalService);
  private readonly demoTour = inject(DemoTourService);
  protected readonly weatherService = inject(WeatherService);

  shakeDarkMode = signal(false);
  shakeUser = signal(false);

  protected readonly weatherIcon = computed(() => {
    const w = this.weatherService.weather();
    return w ? resolveWeatherIcon(w.weatherCode, w.isDay) : 'cloud';
  });

  protected readonly weatherTooltip = computed(() => {
    const w = this.weatherService.weather();
    if (w) {
      const precip = w.precipitationMm > 0 ? ` · Precipitación ${w.precipitationMm} mm` : '';
      return `Chiquinquirá: ${w.temperatureC}°C (Sensación ${w.apparentTemperatureC}°C) · Humedad ${w.humidityPct}% · Viento ${w.windSpeedKmh} km/h${precip} — Clic para actualizar`;
    }
    if (this.weatherService.isLoading()) {
      return 'Consultando clima actual de Chiquinquirá...';
    }
    return 'No se pudo consultar el clima — Clic para reintentar';
  });

  protected readonly userInitials = computed(
    () => this.authService?.currentUser()?.initials ?? null,
  );
  protected readonly userTooltip = computed(() => {
    const user = this.authService?.currentUser();
    return user ? `${user.name} · ${user.email}` : 'Perfil de usuario';
  });

  constructor() {
    this.weatherService.load();
  }

  refreshWeather(): void {
    this.weatherService.refresh();
  }

  startShakeDarkMode(): void {
    this.shakeDarkMode.set(true);
  }

  startShakeUser(): void {
    this.shakeUser.set(true);
  }

  cambiarTema(): void {
    this.appearancePrefs.toggleLightDark();
    this.startShakeDarkMode();
  }

  isDarkMode(): boolean {
    const mode = this.appearancePrefs.lightingMode();
    return mode === 'dark' || mode === 'high-contrast' || this.themeService.isDark();
  }

  openNotifications(): void {
    this.settingsModal.close();
    this.supportModal.close();
    this.profileModal.close();
    this.notifications.toggle();
  }

  openProfile(): void {
    this.settingsModal.close();
    this.supportModal.close();
    this.notifications.close();
    this.profileModal.toggle();
    this.startShakeUser();
  }

  startDemoTour(): void {
    this.settingsModal.close();
    this.supportModal.close();
    this.notifications.close();
    this.profileModal.close();
    void this.demoTour.startForCurrentRoute();
  }
}

import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, Inject, PLATFORM_ID, computed, inject } from '@angular/core';
import { Chart, ChartConfiguration, ChartData, registerables } from 'chart.js';
import annotationPlugin from 'chartjs-plugin-annotation';
import { BaseChartDirective } from 'ng2-charts';

import { ThemeService } from '@core/theme/services/theme.service';
import { AppearancePreferencesService } from '@features/settings';
import { ChartCard, StatusBadge } from '@shared/index';
import { DashboardStateService } from '../../data-access/dashboard-state.service';

Chart.register(...registerables, annotationPlugin);

@Component({
  selector: 'app-perspectives',
  imports: [BaseChartDirective, ChartCard, StatusBadge],
  templateUrl: './perspectives.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './perspectives.css',
})
export class Perspectives {
  public readonly isBrowser: boolean;

  private readonly themeService = inject(ThemeService);
  private readonly appearancePrefs = inject(AppearancePreferencesService);
  protected readonly state = inject(DashboardStateService);

  public readonly projectionChartType = 'line' as const;
  public readonly polarChartType = 'polarArea' as const;
  public readonly ageChartType = 'bar' as const;

  protected readonly summary = this.state.perspectivesSummary;
  protected readonly scenarios = this.state.filteredPerspectives;
  protected readonly hasData = computed(() => this.state.filteredRecords().length > 0);

  private readonly isDarkOrHighContrast = computed(
    () => this.themeService.isDark() || this.appearancePrefs.lightingMode() === 'high-contrast',
  );

  public readonly projectionChartData = computed<ChartData<'line'>>(() => {
    const series = this.state.projectionSeries();
    return {
      labels: series.labels,
      datasets: [
        {
          label: 'Observado',
          data: series.observed,
          borderColor: '#1a4480',
          backgroundColor: 'rgba(26, 68, 128, 0.14)',
          pointBackgroundColor: '#1a4480',
          pointRadius: 4,
          tension: 0.32,
          fill: true,
        },
        {
          label: 'Proyección esperada',
          data: series.expected,
          borderColor: '#cf3a3a',
          backgroundColor: 'rgba(207, 58, 58, 0.10)',
          borderDash: [6, 4],
          pointBackgroundColor: '#cf3a3a',
          pointRadius: 4,
          tension: 0.3,
          fill: false,
        },
        {
          label: 'Con intervención',
          data: series.intervention,
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.14)',
          pointBackgroundColor: '#10b981',
          pointRadius: 4,
          tension: 0.3,
          fill: true,
        },
      ],
    };
  });

  public readonly projectionChartOptions = computed<ChartConfiguration<'line'>['options']>(() => {
    const highVis = this.isDarkOrHighContrast();
    const color = highVis ? '#f8fafc' : '#1b1b1b';
    const gridColor = highVis ? 'rgba(255, 255, 255, 0.14)' : 'rgba(27, 27, 27, 0.08)';
    const threshold = this.state.projectionSeries().threshold;

    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 950,
        easing: 'easeOutQuart',
      },
      scales: {
        x: {
          ticks: { color },
          grid: { color: gridColor },
        },
        y: {
          ticks: { color },
          grid: { color: gridColor },
          beginAtZero: true,
        },
      },
      plugins: {
        legend: {
          display: true,
          labels: { color, boxWidth: 12, usePointStyle: true },
        },
        annotation: {
          annotations: {
            umbralAlerta: {
              type: 'line',
              yMin: threshold,
              yMax: threshold,
              borderColor: '#cf3a3a',
              borderDash: [6, 4],
              borderWidth: 1.5,
              label: {
                display: true,
                content: 'Umbral de alerta',
                position: 'end',
                backgroundColor: 'rgba(207, 58, 58, 0.85)',
                color: '#ffffff',
                font: { size: 10, weight: 'bold' },
              },
            },
          },
        },
      },
    };
  });

  public readonly polarChartData = computed<ChartData<'polarArea'>>(() => {
    const series = this.state.territorialPolarSeries();
    return {
      labels: series.labels,
      datasets: [
        {
          label: 'Índice territorial (%)',
          data: series.values,
          backgroundColor: [
            'rgba(207, 58, 58, 0.72)',
            'rgba(26, 68, 128, 0.72)',
            'rgba(11, 86, 148, 0.72)',
            'rgba(217, 119, 6, 0.72)',
            'rgba(16, 185, 129, 0.72)',
          ],
          borderColor: ['#cf3a3a', '#1a4480', '#0b5694', '#d97706', '#10b981'],
          borderWidth: 1.5,
        },
      ],
    };
  });

  public readonly polarChartOptions = computed<ChartConfiguration<'polarArea'>['options']>(() => {
    const highVis = this.isDarkOrHighContrast();
    const color = highVis ? '#f8fafc' : '#1b1b1b';
    const gridColor = highVis ? 'rgba(255, 255, 255, 0.16)' : 'rgba(27, 27, 27, 0.10)';

    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 1000,
        easing: 'easeOutQuart',
        animateRotate: true,
        animateScale: true,
      },
      scales: {
        r: {
          grid: { color: gridColor },
          ticks: {
            display: false,
            backdropColor: 'transparent',
          },
          pointLabels: {
            display: true,
            color,
            font: { size: 11, family: 'Open Sans', weight: 600 },
          },
        },
      },
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
          labels: { color, boxWidth: 10, font: { size: 11 } },
        },
      },
    };
  });

  public readonly ageChartData = computed<ChartData<'bar'>>(() => {
    const series = this.state.ageGroupComparisonSeries();
    return {
      labels: series.labels,
      datasets: [
        {
          label: 'Virales',
          data: series.viral,
          backgroundColor: '#1a4480',
          borderRadius: 6,
        },
        {
          label: 'Bacterianas',
          data: series.bacterial,
          backgroundColor: '#cf3a3a',
          borderRadius: 6,
        },
        {
          label: 'Vectoriales',
          data: series.vectorial,
          backgroundColor: '#0b5694',
          borderRadius: 6,
        },
      ],
    };
  });

  public readonly ageChartOptions = computed<ChartConfiguration<'bar'>['options']>(() => {
    const highVis = this.isDarkOrHighContrast();
    const color = highVis ? '#f8fafc' : '#1b1b1b';
    const gridColor = highVis ? 'rgba(255, 255, 255, 0.12)' : 'rgba(27, 27, 27, 0.08)';

    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 950,
        easing: 'easeOutQuart',
      },
      scales: {
        x: {
          ticks: { color },
          grid: { display: false },
        },
        y: {
          ticks: { color },
          grid: { color: gridColor },
          beginAtZero: true,
        },
      },
      plugins: {
        legend: {
          display: true,
          labels: { color, boxWidth: 12 },
        },
      },
    };
  });

  constructor(@Inject(PLATFORM_ID) private platformId: object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    if (this.isBrowser) {
      Chart.defaults.font.family = 'Open Sans';
      Chart.defaults.font.size = 12;
    }
  }

  protected getAlertBadgeClass(level: string): string {
    switch (level) {
      case 'Critico':
        return 'bg-status-critical-container text-on-status-critical-container border border-status-critical/25';
      case 'Alto':
        return 'bg-status-warning-container text-on-status-warning-container border border-status-warning/25';
      case 'Moderado':
        return 'bg-status-info-container text-on-status-info-container border border-status-info/25';
      default:
        return 'bg-status-success-container text-on-status-success-container border border-status-success/25';
    }
  }
}

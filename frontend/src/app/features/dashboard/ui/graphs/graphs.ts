import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, Inject, PLATFORM_ID, computed, inject } from '@angular/core';
import { Chart, ChartConfiguration, ChartData, registerables } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

import { ThemeService } from '@core/theme/services/theme.service';
import { AppearancePreferencesService } from '@features/settings';
import { ChartCard } from '@shared/index';
import { DashboardStateService } from '../../data-access/dashboard-state.service';

Chart.register(...registerables);

const BARRIO_PALETTE = [
  '#1a4480',
  '#cf3a3a',
  '#284677',
  '#b83232',
  '#0b5694',
  '#9b2929',
  '#3b5d93',
];

@Component({
  selector: 'app-graphs',
  imports: [BaseChartDirective, ChartCard],
  templateUrl: './graphs.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './graphs.css',
})
export class Graphs {
  public readonly isBrowser: boolean;

  private readonly themeService = inject(ThemeService);
  private readonly appearancePrefs = inject(AppearancePreferencesService);
  protected readonly state = inject(DashboardStateService);

  public readonly barChartType = 'bar' as const;
  public readonly pieChartType = 'pie' as const;
  public readonly lineChartType = 'line' as const;

  protected readonly hasRecords = computed(() => this.state.filteredRecords().length > 0);

  private readonly isDarkOrHighContrast = computed(
    () => this.themeService.isDark() || this.appearancePrefs.lightingMode() === 'high-contrast',
  );

  public readonly barChartData = computed<ChartData<'bar'>>(() => {
    const series = this.state.barriosSeries();
    return {
      labels: series.labels,
      datasets: [
        {
          label: 'Casos registrados',
          data: series.values,
          backgroundColor: series.labels.map((_, idx) => BARRIO_PALETTE[idx % BARRIO_PALETTE.length]),
        },
      ],
    };
  });

  public readonly pieChartData = computed<ChartData<'pie'>>(() => {
    const series = this.state.diseasesSeries();
    return {
      labels: series.labels,
      datasets: [
        {
          data: series.values,
          backgroundColor: ['#284677', '#cf3a3a', '#0b5694', '#9b2929', '#3b5d93'],
        },
      ],
    };
  });

  public readonly lineChartData = computed<ChartData<'line'>>(() => {
    const series = this.state.monthlyTrendSeries();
    return {
      labels: series.labels,
      datasets: [
        {
          label: 'Casos en período',
          data: series.values,
          fill: true,
          backgroundColor: 'rgba(155, 41, 41, 0.14)',
          borderColor: '#9b2929',
          pointBackgroundColor: '#cf3a3a',
          pointRadius: 4,
          tension: 0.35,
        },
      ],
    };
  });

  public readonly barOptions = computed<ChartConfiguration<'bar'>['options']>(() => {
    const highVis = this.isDarkOrHighContrast();
    const color = highVis ? '#f8fafc' : '#1b1b1b';
    const gridColor = highVis ? 'rgba(255, 255, 255, 0.12)' : 'rgba(27, 27, 27, 0.08)';
    const values = this.state.barriosSeries().values;
    const suggestedMax = Math.max(20, ...values) + 30;

    return {
      indexAxis: 'y',
      scales: {
        x: {
          ticks: { color },
          grid: { color: gridColor },
          suggestedMax,
        },
        y: {
          ticks: { color },
          grid: { display: false },
        },
      },
      elements: {
        bar: {
          borderRadius: 7,
        },
      },
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 900,
        easing: 'easeOutQuart',
      },
      plugins: {
        legend: { display: false },
      },
    };
  });

  public readonly pieOptions = computed<ChartConfiguration<'pie'>['options']>(() => {
    const highVis = this.isDarkOrHighContrast();
    return {
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 900,
        easing: 'easeOutQuart',
        animateRotate: true,
        animateScale: true,
      },
      plugins: {
        legend: {
          display: false,
          labels: { color: highVis ? '#f8fafc' : '#1b1b1b' },
        },
      },
    };
  });

  public readonly lineOptions = computed<ChartConfiguration<'line'>['options']>(() => {
    const highVis = this.isDarkOrHighContrast();
    const color = highVis ? '#f8fafc' : '#1b1b1b';
    const gridColor = highVis ? 'rgba(255, 255, 255, 0.12)' : 'rgba(27, 27, 27, 0.08)';
    return {
      scales: {
        x: {
          ticks: { color },
          grid: { color: gridColor },
        },
        y: {
          ticks: { color },
          grid: { color: gridColor },
        },
      },
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 900,
        easing: 'easeOutQuart',
      },
      plugins: {
        legend: { display: false },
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
}

import { isPlatformBrowser, NgClass } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  Inject,
  PLATFORM_ID,
  computed,
  inject,
  input,
  output,
} from '@angular/core';
import { ThemeService } from '@core/theme/services/theme.service';
import { AppearancePreferencesService } from '@features/settings';
import { Chart, ChartConfiguration, ChartData, registerables } from 'chart.js';
import annotationPlugin from 'chartjs-plugin-annotation';
import { BaseChartDirective } from 'ng2-charts';
import {
  TrendFeatureWeight,
  TrendForecastSeries,
  TrendGranularity,
  TrendTopologyLayer,
} from '../../data-access/trends.model';

Chart.register(...registerables, annotationPlugin);

@Component({
  selector: 'app-forecast-chart',
  imports: [NgClass, BaseChartDirective],
  templateUrl: './forecast-chart.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'block',
  },
})
export class ForecastChart {
  readonly isBrowser: boolean;

  private readonly themeService = inject(ThemeService);
  private readonly appearancePrefs = inject(AppearancePreferencesService);

  readonly pathology = input.required<string>();
  readonly granularity = input.required<TrendGranularity>();
  readonly series = input.required<TrendForecastSeries>();
  readonly features = input.required<readonly TrendFeatureWeight[]>();
  readonly topology = input.required<readonly TrendTopologyLayer[]>();
  readonly diagnosisTitle = input.required<string>();
  readonly diagnosisDetail = input.required<string>();
  readonly contingencyNote = input.required<string>();

  readonly granularityChange = output<TrendGranularity>();

  readonly granularityOptions: readonly { value: TrendGranularity; label: string }[] = [
    { value: 'days', label: 'Días' },
    { value: 'weeks', label: 'Semanas' },
    { value: 'months', label: 'Meses' },
  ];

  private readonly isDarkOrHighContrast = computed(
    () => this.themeService.isDark() || this.appearancePrefs.lightingMode() === 'high-contrast',
  );

  readonly forecastChartType = 'line' as const;
  readonly featuresChartType = 'bar' as const;

  readonly forecastChartData = computed<ChartData<'line'>>(() => {
    const s = this.series();
    const highVis = this.isDarkOrHighContrast();
    const primaryColor = highVis ? '#8eb5ff' : '#1a4480';
    const secondaryColor = highVis ? '#ff8a87' : '#c63535';

    return {
      labels: s.labels,
      datasets: [
        {
          label: 'IC 95% Inferior',
          data: s.lowerBand,
          borderColor: 'transparent',
          backgroundColor: 'transparent',
          pointRadius: 0,
          tension: 0.35,
          fill: false,
        },
        {
          label: 'IC 95% Superior',
          data: s.upperBand,
          borderColor: 'transparent',
          backgroundColor: highVis ? 'rgba(255, 138, 135, 0.16)' : 'rgba(198, 53, 53, 0.12)',
          pointRadius: 0,
          tension: 0.35,
          fill: '-1',
        },
        {
          label: 'Histórico observado',
          data: s.observed,
          borderColor: primaryColor,
          backgroundColor: highVis ? 'rgba(142, 181, 255, 0.16)' : 'rgba(26, 68, 128, 0.14)',
          pointBackgroundColor: primaryColor,
          pointRadius: 4,
          pointHoverRadius: 6,
          tension: 0.35,
          fill: true,
        },
        {
          label: 'Proyección IA (LSTM)',
          data: s.forecast,
          borderColor: secondaryColor,
          backgroundColor: 'transparent',
          borderDash: [6, 4],
          pointBackgroundColor: secondaryColor,
          pointRadius: 4,
          pointHoverRadius: 6,
          tension: 0.35,
          fill: false,
        },
      ],
    };
  });

  readonly forecastChartOptions = computed<ChartConfiguration<'line'>['options']>(() => {
    const highVis = this.isDarkOrHighContrast();
    const textColor = highVis ? '#f1f5f9' : '#141b24';
    const gridColor = highVis ? 'rgba(255, 255, 255, 0.12)' : 'rgba(20, 27, 36, 0.08)';
    const s = this.series();
    const todayLabel = s.labels[s.todayIndex] ?? 'Hoy';

    return {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      animation: { duration: 750, easing: 'easeOutQuart' },
      scales: {
        x: {
          ticks: { color: textColor },
          grid: { color: gridColor },
        },
        y: {
          beginAtZero: true,
          ticks: { color: textColor },
          grid: { color: gridColor },
        },
      },
      plugins: {
        legend: {
          display: true,
          labels: {
            color: textColor,
            usePointStyle: true,
            boxWidth: 10,
            filter: (item) => !item.text.includes('IC 95%'),
          },
        },
        annotation: {
          annotations: {
            hoyLinea: {
              type: 'line',
              xMin: todayLabel,
              xMax: todayLabel,
              borderColor: highVis ? '#8eb5ff' : '#1a4480',
              borderDash: [5, 5],
              borderWidth: 1.5,
              label: {
                display: true,
                content: 'HOY (T-0)',
                position: 'start',
                backgroundColor: highVis ? '#284a7d' : '#d8e3f8',
                color: highVis ? '#d7e2ff' : '#102d5c',
                font: { size: 10, weight: 'bold' },
              },
            },
            umbralEpidemico: {
              type: 'line',
              yMin: s.alertThreshold,
              yMax: s.alertThreshold,
              borderColor: highVis ? '#ff8a87' : '#c63535',
              borderDash: [4, 4],
              borderWidth: 1.5,
              label: {
                display: true,
                content: `Umbral: ${s.alertThreshold}`,
                position: 'end',
                backgroundColor: 'rgba(198, 53, 53, 0.88)',
                color: '#ffffff',
                font: { size: 10, weight: 'bold' },
              },
            },
          },
        },
      },
    };
  });

  readonly featuresChartData = computed<ChartData<'bar'>>(() => {
    const list = this.features();
    const highVis = this.isDarkOrHighContrast();
    const palette = highVis
      ? ['#ff8a87', '#8eb5ff', '#8bc4ff', '#aeb8c7']
      : ['#c63535', '#1a4480', '#0b5694', '#5c687a'];

    return {
      labels: list.map((f) => f.label),
      datasets: [
        {
          label: 'Peso (%)',
          data: list.map((f) => f.weightPct),
          backgroundColor: list.map((_, idx) => palette[idx % palette.length]),
          borderRadius: 6,
          barThickness: 18,
        },
      ],
    };
  });

  readonly featuresChartOptions = computed<ChartConfiguration<'bar'>['options']>(() => {
    const highVis = this.isDarkOrHighContrast();
    const textColor = highVis ? '#f1f5f9' : '#141b24';
    const gridColor = highVis ? 'rgba(255, 255, 255, 0.12)' : 'rgba(20, 27, 36, 0.08)';

    return {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 700, easing: 'easeOutQuart' },
      scales: {
        x: {
          beginAtZero: true,
          max: 55,
          ticks: {
            color: textColor,
            callback: (val) => `${val}%`,
          },
          grid: { color: gridColor },
        },
        y: {
          ticks: { color: textColor, font: { size: 11, weight: 600 } },
          grid: { display: false },
        },
      },
      plugins: {
        legend: { display: false },
      },
    };
  });

  constructor(@Inject(PLATFORM_ID) private readonly platformId: object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    if (this.isBrowser) {
      Chart.defaults.font.family = 'Open Sans';
      Chart.defaults.font.size = 12;
    }
  }
}

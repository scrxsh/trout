import { DatePipe, isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, Inject, PLATFORM_ID, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Chart, ChartConfiguration, ChartData, registerables } from 'chart.js';
import annotationPlugin from 'chartjs-plugin-annotation';
import { BaseChartDirective } from 'ng2-charts';

import { ThemeService } from '@core/theme/services/theme.service';
import { AppearancePreferencesService } from '@features/settings';
import { FeaturedEvent } from './key-insights.models';

Chart.register(...registerables, annotationPlugin);

@Component({
  selector: 'app-key-insights',
  imports: [BaseChartDirective, RouterLink, DatePipe],
  templateUrl: './key-insights.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  styleUrl: './key-insights.css',
})
export class KeyInsights {
  private readonly themeService = inject(ThemeService);
  private readonly appearancePrefs = inject(AppearancePreferencesService);

  public isBrowser: boolean;
  public doughnutChartType = 'doughnut' as const;

  public doughnutData: ChartData<'doughnut'> = {
    labels: [
      'Zona Norte',
      'Zona Centro',
      'Zona Sur',
      'Zona Occidental',
      'Zona Oriental',
      'Area Rural',
    ],
    datasets: [
      {
        label: 'Pacientes',
        data: [320, 974, 847, 563, 291, 100],
        backgroundColor: ['#1a4480', '#cf3a3a', '#284677', '#b83232', '#0b5694', '#9b2929'],
        borderJoinStyle: 'round',
        hoverOffset: 4,
      },
    ],
  };

  public readonly chartOptions = computed<ChartConfiguration<'doughnut'>['options']>(() => {
    const highVis =
      this.themeService.isDark() || this.appearancePrefs.lightingMode() === 'high-contrast';
    const countColor = highVis ? '#f8fafc' : '#1a4480';

    return {
      responsive: true,
      cutout: '70%',
      maintainAspectRatio: false,
      animation: {
        duration: 900,
        easing: 'easeOutQuart',
      },
      plugins: {
        legend: { display: false },
        annotation: {
          annotations: {
            centerLabel: {
              type: 'label',
              xValue: '0',
              yValue: '0',
              content: ({ chart }) => {
                const data = chart.data.datasets[0]?.data as number[];
                const total = data.reduce((sum, value) => sum + value, 0);
                return [total.toLocaleString('es-CO'), 'Pacientes'];
              },
              font: {
                size: 20,
                family: 'Open Sans',
                weight: 700,
              },
              color: [countColor, '#cf3a3a'],
              textAlign: 'center',
              position: 'center',
            },
          },
        },
      },
    };
  });

  enfermedades = [
    'Influenza',
    'Tuberculosis',
    'Dengue',
    'Salmonelosis',
    'Neumonía bacteriana',
    'Sarampión',
    'Faringitis estreptocócica',
    'Hepatitis A',
    'Tos ferina',
    'Varicela',
  ];

  featuredEvents: FeaturedEvent[] = [
    { id: 1, date: '2026-10-07', description: 'Día mundial de la parálisis cerebral' },
    { id: 2, date: '2026-10-08', description: 'Día mundial de los cuidados paliativos' },
    { id: 3, date: '2026-11-10', description: 'Día mundial de la salud mental' },
    { id: 4, date: '2026-12-12', description: 'Día mundial de las enfermedades reumáticas' },
  ];

  constructor(@Inject(PLATFORM_ID) private platformId: object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    if (this.isBrowser) {
      Chart.defaults.font.family = 'Open Sans';
      Chart.defaults.font.size = 12;
    }
  }
}

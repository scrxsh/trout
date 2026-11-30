import { ChangeDetectionStrategy, Component, Inject, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ChartConfiguration, ChartData, Chart, registerables } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

import { ThemeService } from '@core/theme/services/theme.service';
import { ChartCard } from '@shared/index';
Chart.register(...registerables);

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

  public readonly barChartType = 'bar' as const;
  public readonly pieChartType = 'pie' as const;
  public readonly lineChartType = 'line' as const;

  public barChartData: ChartData<'bar'> = {
    labels: [
      'Urbanización Apallares',
      'Surinema',
      'La Magdalena',
      'Popular',
      'Sucre',
      'Cerros de la Alameda',
      'Nueva Colombia',
    ],
    datasets: [
      {
        data: [100, 250, 320, 180, 200, 200, 350],
        backgroundColor: [
          '#1a4480',
          '#cf3a3a',
          '#284677',
          '#b83232',
          '#0b5694',
          '#9b2929',
          '#3b5d93',
        ],
      },
    ],
  };

  public pieChartData: ChartData<'pie'> = {
    labels: [
      'Tos Ferina',
      'Gripa',
      'Dengue',
      'Tuberculosis',
      'Cólera',
      'Tétanos',
      'Salmonelosis',
      'Fiebre Tifoidea',
      'Brucelosis',
      'Rabia',
      'Zika',
      'Chikunguña',
      'Virus del Papiloma Humano (VPH)',
      'Hepatitis A',
    ],
    datasets: [
      {
        data: [100, 250, 50, 170, 180, 200, 60, 70, 90, 30, 140, 210, 360, 45],
        backgroundColor: ['#284677', '#cf3a3a', '#0b5694', '#9b2929'],
      },
    ],
  };

  public lineChartData: ChartData<'line'> = {
    labels: ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto'],
    datasets: [
      {
        data: [65, 59, 80, 81, 56, 55, 40, 82, 32],
        fill: true,
        borderColor: '#9b2929',
        tension: 0.1,
      },
    ],
  };

  private readonly maxBarValue =
    Math.max(...(this.barChartData.datasets[0].data as number[])) + 50;

  public readonly barOptions = computed<ChartConfiguration<'bar'>['options']>(() => {
    const color = this.themeService.isDark() ? '#ffffff' : '#000000';
    return {
      indexAxis: 'y',
      scales: {
        x: {
          ticks: { color },
        },
        y: {
          ticks: { color },
          suggestedMax: this.maxBarValue,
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
        duration: 1000,
        easing: 'easeOutQuart',
      },
      plugins: {
        legend: { display: false },
      },
    };
  });

  public readonly pieOptions = signal<ChartConfiguration<'pie'>['options']>({
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 1000,
      easing: 'easeOutQuart',
    },
    plugins: {
      legend: { display: false },
    },
  });

  public readonly lineOptions = computed<ChartConfiguration<'line'>['options']>(() => {
    const color = this.themeService.isDark() ? '#ffffff' : '#000000';
    return {
      scales: {
        x: {
          ticks: { color },
        },
        y: {
          ticks: { display: false },
        },
      },
      responsive: true,
      maintainAspectRatio: false,
      animation: {
        duration: 1000,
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

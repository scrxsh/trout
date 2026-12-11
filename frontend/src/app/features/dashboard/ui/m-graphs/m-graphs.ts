import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, Inject, PLATFORM_ID, computed, inject } from '@angular/core';
import { Chart, ChartConfiguration, ChartData, Plugin, registerables } from 'chart.js';
import annotationPlugin from 'chartjs-plugin-annotation';
import { BaseChartDirective } from 'ng2-charts';

import { ThemeService } from '@core/theme/services/theme.service';
import { AppearancePreferencesService } from '@features/settings';
import { ChartCard } from '@shared/index';
import { DashboardStateService } from '../../data-access/dashboard-state.service';
import { Table } from './table/table';

Chart.register(...registerables, annotationPlugin);

@Component({
  selector: 'app-m-graphs',
  imports: [BaseChartDirective, Table, ChartCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './m-graphs.html',
  styleUrl: './m-graphs.css',
})
export class MGraphs {
  public readonly isBrowser: boolean;

  private readonly themeService = inject(ThemeService);
  private readonly appearancePrefs = inject(AppearancePreferencesService);
  protected readonly state = inject(DashboardStateService);

  public readonly radarChartType = 'radar' as const;
  public readonly dChartType = 'doughnut' as const;

  private readonly isDarkOrHighContrast = computed(
    () => this.themeService.isDark() || this.appearancePrefs.lightingMode() === 'high-contrast',
  );

  public readonly radarChartData = computed<ChartData<'radar'>>(() => {
    const series = this.state.vulnerabilityRadarSeries();
    return {
      labels: series.labels,
      datasets: [
        {
          label: 'Virales',
          data: series.viral,
          fill: true,
          backgroundColor: 'rgba(40, 70, 119, 0.2)',
          borderColor: '#284677',
          pointBackgroundColor: '#284677',
          pointBorderColor: '#fff',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: '#284677',
        },
        {
          label: 'Bacterianas / Vectoriales',
          data: series.bacterial,
          fill: true,
          backgroundColor: 'rgba(207, 58, 58, 0.2)',
          borderColor: '#cf3a3a',
          pointBackgroundColor: '#cf3a3a',
          pointBorderColor: '#fff',
          pointHoverBackgroundColor: '#fff',
          pointHoverBorderColor: '#cf3a3a',
        },
      ],
    };
  });

  public readonly dChartData = computed<ChartData<'doughnut'>>(() => {
    const series = this.state.caseClassificationSeries();
    return {
      labels: series.labels,
      datasets: [
        {
          data: series.values,
          backgroundColor: ['#284677', '#cf3a3a', '#0b5694', '#9b2929'],
          borderWidth: 0.5,
        },
      ],
    };
  });

  public readonly radarOptions = computed<ChartConfiguration<'radar'>['options']>(() => {
    const isDark = this.isDarkOrHighContrast();
    const color = isDark ? '#f8fafc' : '#1b1b1b';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(0, 0, 0, 0.1)';

    return {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          grid: { color: gridColor },
          angleLines: { color: gridColor },
          ticks: {
            display: false,
          },
          pointLabels: {
            color,
            font: {
              size: 13,
              family: 'Open Sans',
              weight: 600,
            },
          },
        },
      },
      elements: {
        line: {
          borderWidth: 3,
        },
      },
      animation: {
        duration: 950,
        easing: 'easeOutQuart',
      },
      plugins: {
        legend: {
          display: true,
          labels: { color },
        },
      },
    };
  });

  public readonly dOptions = computed<ChartConfiguration<'doughnut'>['options']>(() => {
    this.isDarkOrHighContrast();
    return {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
      layout: {
        padding: {
          right: 170,
        },
      },
      animation: {
        duration: 950,
        easing: 'easeOutQuart',
        animateRotate: true,
        animateScale: true,
      },
      plugins: {
        legend: { display: false },
        annotation: {
          annotations: {},
        },
      },
    };
  });

  public customTablePlugin: Plugin<'doughnut'> = {
    id: 'customCanvasTable',
    afterDraw: (chart) => {
      const { ctx, chartArea, data } = chart;
      if (!data.labels || !data.datasets.length) return;

      const dataset = data.datasets[0];
      const labels = data.labels as string[];
      const values = dataset.data as number[];
      const colors = dataset.backgroundColor as string[];
      const textColor = this.isDarkOrHighContrast() ? '#f8fafc' : '#1b1b1b';

      const tableX = chartArea.right + 16;
      let tableY = chartArea.top + chartArea.height / 2 - (labels.length * 28) / 2;

      ctx.save();
      ctx.textBaseline = 'middle';

      labels.forEach((label, i) => {
        const val = values[i] ?? 0;
        const color = colors[i] ?? '#000';

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(tableX, tableY, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = textColor;
        ctx.font = '400 12px "Open Sans"';
        ctx.textAlign = 'left';
        ctx.fillText(label, tableX + 14, tableY);

        ctx.font = '600 12px "Open Sans"';
        ctx.fillText(val.toString(), tableX + 115, tableY);

        tableY += 28;
      });

      ctx.restore();
    },
  };
  public chartPlugins = [this.customTablePlugin];

  constructor(@Inject(PLATFORM_ID) private platformId: object) {
    this.isBrowser = isPlatformBrowser(this.platformId);
    if (this.isBrowser) {
      Chart.defaults.font.family = 'Open Sans';
      Chart.defaults.font.size = 12;
    }
  }
}

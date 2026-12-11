import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, Inject, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { Chart, ChartConfiguration, ChartData, ChartType, registerables } from 'chart.js';
import { BaseChartDirective } from 'ng2-charts';

import { ThemeService } from '@core/theme/services/theme.service';
import { AppearancePreferencesService } from '@features/settings';
import { ChartCard, StatusBadge } from '@shared/index';
import { DashboardStateService } from '../../data-access/dashboard-state.service';
import { DashboardReportItem, DashboardReportStatus } from '../../data-access/dashboard.model';

Chart.register(...registerables);

type ReportStatusFilter = 'Todos' | DashboardReportStatus;

@Component({
  selector: 'app-reports',
  imports: [BaseChartDirective, ChartCard, StatusBadge],
  templateUrl: './reports.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './reports.css',
})
export class Reports {
  public readonly isBrowser: boolean;

  private readonly themeService = inject(ThemeService);
  private readonly appearancePrefs = inject(AppearancePreferencesService);
  protected readonly state = inject(DashboardStateService);

  public readonly complianceChartType: ChartType = 'bar';
  public readonly typeChartType = 'doughnut' as const;

  protected readonly statusFilter = signal<ReportStatusFilter>('Todos');
  protected readonly statusOptions: readonly ReportStatusFilter[] = [
    'Todos',
    'Publicado',
    'En revisión',
    'Programado',
  ];
  protected readonly selectedReportId = signal<number | null>(null);

  protected readonly summary = this.state.reportsSummary;

  protected readonly displayedReports = computed<readonly DashboardReportItem[]>(() => {
    const status = this.statusFilter();
    const base = this.state.filteredReports();
    if (status === 'Todos') {
      return base;
    }
    return base.filter((report) => report.estado === status);
  });

  protected readonly selectedReport = computed<DashboardReportItem | null>(() => {
    const id = this.selectedReportId();
    if (id === null) {
      return null;
    }
    return this.displayedReports().find((report) => report.id === id) ?? null;
  });

  private readonly isDarkOrHighContrast = computed(
    () => this.themeService.isDark() || this.appearancePrefs.lightingMode() === 'high-contrast',
  );

  public readonly complianceChartData = computed<ChartConfiguration['data']>(() => {
    const series = this.state.reportsComplianceSeries();
    return {
      labels: series.labels,
      datasets: [
        {
          type: 'bar',
          label: 'Publicados',
          data: series.published,
          backgroundColor: '#1a4480',
          borderRadius: 6,
          stack: 'reportes',
          yAxisID: 'y',
        },
        {
          type: 'bar',
          label: 'En revisión / Prog.',
          data: series.inReview,
          backgroundColor: '#cf3a3a',
          borderRadius: 6,
          stack: 'reportes',
          yAxisID: 'y',
        },
        {
          type: 'line',
          label: '% Cumplimiento',
          data: series.compliancePct,
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.16)',
          pointBackgroundColor: '#10b981',
          pointRadius: 4,
          tension: 0.35,
          yAxisID: 'y1',
        },
      ],
    };
  });

  public readonly complianceChartOptions = computed<ChartConfiguration['options']>(() => {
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
          stacked: true,
          ticks: { color },
          grid: { display: false },
        },
        y: {
          stacked: true,
          beginAtZero: true,
          ticks: { color, stepSize: 1 },
          grid: { color: gridColor },
          title: {
            display: true,
            text: 'Reportes',
            color,
            font: { size: 11, weight: 'bold' },
          },
        },
        y1: {
          position: 'right',
          beginAtZero: true,
          max: 100,
          ticks: { color: '#10b981' },
          grid: { drawOnChartArea: false },
          title: {
            display: true,
            text: '% Cumplimiento',
            color: '#10b981',
            font: { size: 11, weight: 'bold' },
          },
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

  public readonly typeChartData = computed<ChartData<'doughnut'>>(() => {
    const series = this.state.reportsByTypeSeries();
    return {
      labels: series.labels,
      datasets: [
        {
          data: series.values,
          backgroundColor: ['#1a4480', '#cf3a3a', '#0b5694', '#10b981'],
          borderWidth: 1,
        },
      ],
    };
  });

  public readonly typeChartOptions = computed<ChartConfiguration<'doughnut'>['options']>(() => {
    const highVis = this.isDarkOrHighContrast();
    const color = highVis ? '#f8fafc' : '#1b1b1b';

    return {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '66%',
      animation: {
        duration: 950,
        easing: 'easeOutQuart',
        animateRotate: true,
        animateScale: true,
      },
      plugins: {
        legend: {
          display: true,
          position: 'bottom',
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

  protected togglePreview(id: number): void {
    this.selectedReportId.update((current) => (current === id ? null : id));
  }

  protected resetAllFilters(): void {
    this.statusFilter.set('Todos');
    this.state.clearFilters();
  }

  protected getStatusBadgeClass(status: DashboardReportStatus): string {
    switch (status) {
      case 'Publicado':
        return 'bg-status-success-container text-on-status-success-container border border-status-success/25';
      case 'En revisión':
        return 'bg-status-warning-container text-on-status-warning-container border border-status-warning/25';
      case 'Programado':
        return 'bg-primary-container text-on-primary-container border border-primary/20';
    }
  }

  protected exportCsv(): void {
    if (!this.isBrowser) {
      return;
    }
    const headers = [
      'Codigo',
      'Titulo',
      'Tipo',
      'Barrio',
      'Semana',
      'Fecha',
      'Estado',
      'Casos',
      'CumplimientoPct',
      'Responsable',
    ];
    const rows = this.displayedReports().map((r) => [
      r.codigo,
      `"${r.titulo.replace(/"/g, '""')}"`,
      r.tipo,
      `"${r.barrio}"`,
      r.semanaEp,
      r.fecha,
      r.estado,
      String(r.casosRegistrados),
      String(r.cumplimientoPct),
      `"${r.responsable}"`,
    ]);
    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    this.triggerDownload(csvContent, 'text/csv;charset=utf-8;', 'reportes-salud-chiquinquira.csv');
  }

  protected downloadReportJson(report: DashboardReportItem): void {
    if (!this.isBrowser) {
      return;
    }
    const payload = JSON.stringify(report, null, 2);
    this.triggerDownload(payload, 'application/json;charset=utf-8;', `${report.codigo.toLowerCase()}.json`);
  }

  private triggerDownload(content: string, mimeType: string, filename: string): void {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}

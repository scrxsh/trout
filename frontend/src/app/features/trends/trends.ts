import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { SkeletonLoader } from '@shared/index';
import {
  NEURAL_TOPOLOGY_LAYERS,
  TRENDS_DATASETS,
  TRENDS_PATHOLOGIES,
} from './data-access/trends-model.data';
import { TrendGranularity } from './data-access/trends.model';
import { ForecastChart } from './ui/forecast-chart/forecast-chart';
import { MatrixTable } from './ui/matrix-table/matrix-table';
import { MetricCards } from './ui/metric-cards/metric-cards';
import { TrendsHeader } from './ui/trends-header/trends-header';

@Component({
  selector: 'app-trends',
  imports: [TrendsHeader, MetricCards, ForecastChart, MatrixTable, SkeletonLoader],
  templateUrl: './trends.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './trends.css',
})
export class Trends {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private retrainTimer: ReturnType<typeof setTimeout> | null = null;

  readonly pathologies = TRENDS_PATHOLOGIES;
  readonly selectedPathology = signal<string>(this.pathologies[0]);
  readonly selectedGranularity = signal<TrendGranularity>('weeks');
  readonly isRetraining = signal(false);
  readonly modelVersion = signal(1);
  readonly statusMessage = signal<string | null>(null);

  readonly activeDataset = computed(
    () => TRENDS_DATASETS[this.selectedPathology()] ?? TRENDS_DATASETS[this.pathologies[0]],
  );

  readonly metrics = computed(() => this.activeDataset().metrics);
  readonly features = computed(() => this.activeDataset().features);
  readonly topology = NEURAL_TOPOLOGY_LAYERS;
  readonly projectionRows = computed(() => this.activeDataset().projectionRows);
  readonly forecastSeries = computed(
    () => this.activeDataset().seriesByGranularity[this.selectedGranularity()],
  );

  constructor() {
    this.destroyRef.onDestroy(() => {
      if (this.retrainTimer) {
        clearTimeout(this.retrainTimer);
      }
    });
  }

  retrainModel(): void {
    if (this.isRetraining()) {
      return;
    }
    this.statusMessage.set(null);
    this.isRetraining.set(true);

    this.retrainTimer = setTimeout(() => {
      this.isRetraining.set(false);
      this.modelVersion.update((v) => v + 1);
      this.statusMessage.set(
        `Modelo actualizado (v4.${this.modelVersion()}) para ${this.selectedPathology()}.`,
      );
    }, 650);
  }

  exportReport(): void {
    const rows = this.projectionRows();
    const header = [
      'Sector',
      'Patologia',
      'CasosActuales',
      'Inferencia14D',
      'Tendencia',
      'Riesgo',
      'Accion',
    ].join(',');
    const body = rows.map((r) =>
      [
        r.sector,
        r.primaryDisease,
        r.currentCases,
        r.forecast14Days,
        r.trendText,
        r.riskLabel,
        r.recommendedAction,
      ]
        .map((cell) => `"${String(cell).replaceAll('"', '""')}"`)
        .join(','),
    );
    const csv = [header, ...body].join('\n');

    if (isPlatformBrowser(this.platformId) && typeof URL.createObjectURL === 'function') {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `proyeccion-trout-${this.selectedGranularity()}.csv`;
      anchor.click();
      URL.revokeObjectURL(url);
    }

    this.statusMessage.set('Informe predictivo CSV exportado.');
  }
}

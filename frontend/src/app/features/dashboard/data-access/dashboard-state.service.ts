import { Injectable, computed, signal } from '@angular/core';
import {
  DASHBOARD_BASE_RISK_FACTORS,
  DASHBOARD_PERSPECTIVE_SCENARIOS,
  DASHBOARD_RECORDS,
  DASHBOARD_REPORTS,
} from './dashboard-mock.data';
import {
  DASHBOARD_BARRIO_LIST,
  DASHBOARD_MONTH_LABELS,
  DASHBOARD_PERIOD_OPTIONS,
  DashboardBarrio,
  DashboardKpiSnapshot,
  DashboardPeriodId,
  DashboardPeriodOption,
  DashboardPerspectiveScenario,
  DashboardRecord,
  DashboardReportItem,
  DashboardReportType,
  DashboardRiskFactor,
  DashboardTabId,
} from './dashboard.model';

const WEEKLY_LABELS = ['SE-45', 'SE-46', 'SE-47', 'SE-48'] as const;
const WEEKLY_FACTORS = [0.21, 0.24, 0.27, 0.28] as const;

const REPORT_TYPES: readonly DashboardReportType[] = [
  'Epidemiológico',
  'Vigilancia',
  'Inmunización',
  'Ambiental',
];

@Injectable({
  providedIn: 'root',
})
export class DashboardStateService {
  // TODO(backend): conectar estos signals a endpoints GET /api/v1/dashboard/* cuando exista integración de backend.
  readonly activeTab = signal<DashboardTabId>('analytics');
  readonly selectedPeriod = signal<DashboardPeriodId>('ultimo_mes');
  readonly selectedBarrio = signal<DashboardBarrio>('Todos');
  readonly searchQuery = signal<string>('');
  readonly showFilters = signal<boolean>(false);

  readonly activeFiltersCount = computed(() => {
    let count = 0;
    if (this.selectedPeriod() !== 'ultimo_mes') {
      count++;
    }
    if (this.selectedBarrio() !== 'Todos') {
      count++;
    }
    if (this.searchQuery().trim().length > 0) {
      count++;
    }
    return count;
  });

  readonly hasActiveFilters = computed(() => this.activeFiltersCount() > 0);

  readonly selectedPeriodOption = computed<DashboardPeriodOption>(
    () =>
      DASHBOARD_PERIOD_OPTIONS.find((opt) => opt.id === this.selectedPeriod()) ??
      DASHBOARD_PERIOD_OPTIONS[0],
  );

  readonly activeMonthIndices = computed<readonly number[]>(() => {
    const count = this.selectedPeriodOption().monthsCount;
    const start = Math.max(0, DASHBOARD_MONTH_LABELS.length - count);
    return Array.from({ length: count }, (_, idx) => start + idx);
  });

  readonly filteredRecords = computed<readonly DashboardRecord[]>(() => {
    const months = new Set(this.activeMonthIndices());
    const barrio = this.selectedBarrio();
    const term = this.searchQuery().trim().toLowerCase();

    return DASHBOARD_RECORDS.filter((record) => {
      if (!months.has(record.mesIndex)) {
        return false;
      }
      if (barrio !== 'Todos' && record.barrio !== barrio) {
        return false;
      }
      if (!term) {
        return true;
      }
      return (
        record.enfermedad.toLowerCase().includes(term) ||
        record.barrio.toLowerCase().includes(term) ||
        record.categoria.toLowerCase().includes(term) ||
        record.mesLabel.toLowerCase().includes(term)
      );
    });
  });

  readonly kpis = computed<DashboardKpiSnapshot>(() => {
    const records = this.filteredRecords();
    const totalCases = records.reduce((acc, item) => acc + item.casos, 0);
    const totalHosp = records.reduce((acc, item) => acc + item.hospitalizados, 0);
    const avgRisk =
      records.length > 0
        ? records.reduce((acc, item) => acc + item.riesgo, 0) / records.length
        : 0;

    const healthIndex = records.length > 0 ? Math.max(54, Math.min(96, 100 - avgRisk * 0.34)) : 0;
    const activeCases = Math.max(records.length > 0 ? 1 : 0, Math.round(totalCases * 0.042 + totalHosp * 0.4));
    const priorityAlerts = Math.max(0, Math.min(9, Math.round(avgRisk / 24)));
    const occupancyPenalty = Math.min(82, Math.round(totalHosp * 0.18 + avgRisk * 0.55));
    const availableBedPct = records.length > 0 ? Math.max(5.5, Math.min(48, 52 - occupancyPenalty * 0.55)) : 0;
    const bedSegmentsActive = Math.max(1, Math.min(5, Math.round((100 - availableBedPct) / 20)));

    const periodTrendMap: Record<DashboardPeriodId, string> = {
      ultimo_mes: '+8.4% respecto al mes previo',
      ultimos_3_meses: '+11.2% en el trimestre reciente',
      ultimo_semestre: '+6.7% frente al semestre previo',
      ultimo_anio: '+12.4% acumulado anual',
    };

    const byBarrio = DASHBOARD_BARRIO_LIST.map((b) =>
      records.filter((r) => r.barrio === b).reduce((acc, r) => acc + r.casos, 0),
    );
    const maxBarrio = Math.max(1, ...byBarrio);
    const sparklineHeights = byBarrio.map((val) =>
      val === 0 ? 16 : Math.max(24, Math.min(100, Math.round((val / maxBarrio) * 100))),
    );

    const barrioLabel =
      this.selectedBarrio() === 'Todos' ? 'todos los barrios' : this.selectedBarrio();

    return {
      totalReportsLabel: totalCases.toLocaleString('es-CO'),
      totalReportsTrend:
        records.length > 0 ? periodTrendMap[this.selectedPeriod()] : 'Sin registros en este filtro',
      sparklineHeights,
      healthIndexValue: healthIndex.toFixed(1),
      healthIndexPercent: Number(healthIndex.toFixed(1)),
      healthIndexTrend:
        records.length > 0 ? `Monitoreo activo en ${barrioLabel}` : 'Sin datos disponibles',
      activeCasesLabel: activeCases.toLocaleString('es-CO'),
      activeCasesTrend: `${priorityAlerts} ${priorityAlerts === 1 ? 'alerta prioritaria' : 'alertas prioritarias'}`,
      bedAvailabilityLabel: `${availableBedPct.toFixed(1)}%`,
      bedSegmentsActive,
      bedAvailabilityTrend:
        availableBedPct < 14
          ? 'Casi a plena capacidad en Urgencias'
          : 'Capacidad hospitalaria estable',
    };
  });

  readonly barriosSeries = computed(() => {
    const months = new Set(this.activeMonthIndices());
    const term = this.searchQuery().trim().toLowerCase();
    const barrioFilter = this.selectedBarrio();

    const targetBarrios =
      barrioFilter === 'Todos' ? [...DASHBOARD_BARRIO_LIST] : [barrioFilter];

    const values = targetBarrios.map((b) =>
      DASHBOARD_RECORDS.filter((r) => {
        if (!months.has(r.mesIndex) || r.barrio !== b) {
          return false;
        }
        if (!term) {
          return true;
        }
        return (
          r.enfermedad.toLowerCase().includes(term) ||
          r.barrio.toLowerCase().includes(term) ||
          r.categoria.toLowerCase().includes(term)
        );
      }).reduce((acc, r) => acc + r.casos, 0),
    );

    return {
      labels: targetBarrios,
      values,
    };
  });

  readonly diseasesSeries = computed(() => {
    const totals = new Map<string, number>();
    for (const record of this.filteredRecords()) {
      totals.set(record.enfermedad, (totals.get(record.enfermedad) ?? 0) + record.casos);
    }

    const sorted = Array.from(totals.entries()).sort((a, b) => b[1] - a[1]);
    return {
      labels: sorted.map(([name]) => name),
      values: sorted.map(([, val]) => val),
    };
  });

  readonly monthlyTrendSeries = computed(() => {
    const months = this.activeMonthIndices();
    const records = this.filteredRecords();

    if (months.length === 1) {
      const monthTotal = records.reduce((acc, r) => acc + r.casos, 0);
      return {
        labels: [...WEEKLY_LABELS],
        values: WEEKLY_FACTORS.map((factor) => Math.round(monthTotal * factor)),
      };
    }

    const labels = months.map((idx) => DASHBOARD_MONTH_LABELS[idx]);
    const values = months.map((idx) =>
      records.filter((r) => r.mesIndex === idx).reduce((acc, r) => acc + r.casos, 0),
    );

    return { labels, values };
  });

  readonly vulnerabilityRadarSeries = computed(() => {
    const records = this.filteredRecords();
    const viralCases = records
      .filter((r) => r.categoria === 'Viral')
      .reduce((acc, r) => acc + r.casos, 0);
    const otherCases = records
      .filter((r) => r.categoria !== 'Viral')
      .reduce((acc, r) => acc + r.casos, 0);
    const avgRisk =
      records.length > 0
        ? records.reduce((acc, r) => acc + r.riesgo, 0) / records.length
        : 60;

    const viralScale = records.length > 0 ? 0.72 + (viralCases / Math.max(1, viralCases + otherCases)) * 0.45 : 0;
    const bactScale = records.length > 0 ? 0.72 + (otherCases / Math.max(1, viralCases + otherCases)) * 0.45 : 0;
    const riskBoost = avgRisk / 68;

    const baseViral = [82, 68, 86, 56, 74, 64, 78];
    const baseBact = [68, 86, 72, 82, 62, 84, 72];

    return {
      labels: ['Contacto', 'Higiene', 'Vacunación', 'Ambiente', 'Inmunidad', 'Superficies', 'Hacinamiento'],
      viral: baseViral.map((v) => Math.min(98, Math.round(v * viralScale * riskBoost * 0.92))),
      bacterial: baseBact.map((v) => Math.min(98, Math.round(v * bactScale * riskBoost * 0.92))),
    };
  });

  readonly caseClassificationSeries = computed(() => {
    const total = this.filteredRecords().reduce((acc, r) => acc + r.casos, 0);
    return {
      labels: ['Probable', 'Sospechoso', 'A confirmar', 'Falso positivo'],
      values: [
        Math.round(total * 0.31),
        Math.round(total * 0.44),
        Math.round(total * 0.18),
        Math.round(total * 0.07),
      ],
    };
  });

  readonly riskFactors = computed<readonly DashboardRiskFactor[]>(() => {
    const records = this.filteredRecords();
    const term = this.searchQuery().trim().toLowerCase();
    const barrio = this.selectedBarrio();
    const avgRisk =
      records.length > 0
        ? records.reduce((acc, r) => acc + r.riesgo, 0) / records.length
        : 64;
    const scale = Math.max(0.7, Math.min(1.12, avgRisk / 66));

    const adjusted = DASHBOARD_BASE_RISK_FACTORS.map((factor) => {
      const barrioMatch = barrio !== 'Todos' && factor.barrioPrincipal === barrio ? 1.07 : 1;
      const percent = Math.min(96, Math.max(12, Math.round(factor.percent * scale * barrioMatch)));
      return { ...factor, percent };
    });

    if (!term) {
      return adjusted;
    }

    const filtered = adjusted.filter(
      (factor) =>
        factor.description.toLowerCase().includes(term) ||
        factor.state.toLowerCase().includes(term) ||
        factor.barrioPrincipal.toLowerCase().includes(term) ||
        factor.categoriaPrincipal.toLowerCase().includes(term),
    );
    return filtered.length > 0 ? filtered : adjusted;
  });

  readonly filteredPerspectives = computed<readonly DashboardPerspectiveScenario[]>(() => {
    const barrio = this.selectedBarrio();
    const term = this.searchQuery().trim().toLowerCase();
    const horizonMultiplierMap: Record<DashboardPeriodId, number> = {
      ultimo_mes: 1,
      ultimos_3_meses: 1.08,
      ultimo_semestre: 1.15,
      ultimo_anio: 1.22,
    };
    const factor = horizonMultiplierMap[this.selectedPeriod()];

    return DASHBOARD_PERSPECTIVE_SCENARIOS.filter((scenario) => {
      if (barrio !== 'Todos' && scenario.barrio !== barrio) {
        return false;
      }
      if (!term) {
        return true;
      }
      return (
        scenario.enfermedad.toLowerCase().includes(term) ||
        scenario.barrio.toLowerCase().includes(term) ||
        scenario.categoria.toLowerCase().includes(term) ||
        scenario.nivelAlerta.toLowerCase().includes(term) ||
        scenario.recomendacion.toLowerCase().includes(term)
      );
    }).map((scenario) => ({
      ...scenario,
      casosActuales: Math.round(scenario.casosActuales * factor),
      proyeccion30d: Math.round(scenario.proyeccion30d * factor),
    }));
  });

  readonly projectionSeries = computed(() => {
    const months = this.activeMonthIndices();
    const records = this.filteredRecords();

    let obsLabels: string[];
    let obsValues: number[];

    if (months.length === 1) {
      const monthTotal = records.reduce((acc, r) => acc + r.casos, 0);
      obsLabels = [...WEEKLY_LABELS];
      obsValues = WEEKLY_FACTORS.map((factor) => Math.round(monthTotal * factor));
    } else {
      const sliceMonths = months.slice(-6);
      obsLabels = sliceMonths.map((idx) => DASHBOARD_MONTH_LABELS[idx].slice(0, 3));
      obsValues = sliceMonths.map((idx) =>
        records.filter((r) => r.mesIndex === idx).reduce((acc, r) => acc + r.casos, 0),
      );
    }

    const scenarios = this.filteredPerspectives();
    const avgTrend =
      scenarios.length > 0
        ? scenarios.reduce((acc, s) => acc + s.tendenciaPct, 0) / scenarios.length
        : 12;

    const lastObs = obsValues[obsValues.length - 1] ?? 0;
    const expected15 = Math.max(0, Math.round(lastObs * (1 + (avgTrend / 100) * 0.55)));
    const expected30 = Math.max(0, Math.round(lastObs * (1 + avgTrend / 100)));
    const intervention15 = Math.max(0, Math.round(lastObs * 0.91));
    const intervention30 = Math.max(0, Math.round(lastObs * 0.78));

    const paddingNulls = obsValues.slice(0, -1).map(() => null);
    const observed: (number | null)[] = [...obsValues, null, null];
    const expected: (number | null)[] = [...paddingNulls, lastObs, expected15, expected30];
    const intervention: (number | null)[] = [
      ...paddingNulls,
      lastObs,
      intervention15,
      intervention30,
    ];
    const threshold = Math.max(10, Math.round(lastObs * 1.18));

    return {
      labels: [...obsLabels, '+15 días', '+30 días'],
      observed,
      expected,
      intervention,
      threshold,
    };
  });

  readonly territorialPolarSeries = computed(() => {
    const factors = this.riskFactors();
    return {
      labels: ['Hacinamiento', 'Acueducto', 'Vacunación', 'Vectorial', 'Urgencias'],
      values: factors.map((f) => f.percent),
    };
  });

  readonly ageGroupComparisonSeries = computed(() => {
    const records = this.filteredRecords();
    const viralTotal = records
      .filter((r) => r.categoria === 'Viral')
      .reduce((acc, r) => acc + r.casos, 0);
    const bacterialTotal = records
      .filter((r) => r.categoria === 'Bacteriana')
      .reduce((acc, r) => acc + r.casos, 0);
    const vectorialTotal = records
      .filter((r) => r.categoria === 'Vectorial')
      .reduce((acc, r) => acc + r.casos, 0);

    const viralWeights = [0.24, 0.19, 0.23, 0.18, 0.16];
    const bacterialWeights = [0.21, 0.15, 0.22, 0.24, 0.18];
    const vectorialWeights = [0.16, 0.25, 0.29, 0.19, 0.11];

    return {
      labels: ['0-11 años', '12-25 años', '26-44 años', '45-64 años', '65+ años'],
      viral: viralWeights.map((w) => Math.round(viralTotal * w)),
      bacterial: bacterialWeights.map((w) => Math.round(bacterialTotal * w)),
      vectorial: vectorialWeights.map((w) => Math.round(vectorialTotal * w)),
    };
  });

  readonly perspectivesSummary = computed(() => {
    const scenarios = this.filteredPerspectives();
    const projection30d = scenarios.reduce((acc, s) => acc + s.proyeccion30d, 0);
    const variationPct =
      scenarios.length > 0
        ? scenarios.reduce((acc, s) => acc + s.tendenciaPct, 0) / scenarios.length
        : 0;
    const confidencePct =
      scenarios.length > 0
        ? Math.round(scenarios.reduce((acc, s) => acc + s.confianzaPct, 0) / scenarios.length)
        : 0;
    const avgFactorRisk =
      this.riskFactors().reduce((acc, f) => acc + f.percent, 0) /
      Math.max(1, this.riskFactors().length);

    return {
      projection30d,
      variationPct: Number(variationPct.toFixed(1)),
      confidencePct,
      averageRiskPct: Math.round(avgFactorRisk),
      targetCoveragePct: Math.min(96, Math.max(78, 92 - Math.round(avgFactorRisk * 0.08))),
    };
  });

  readonly filteredReports = computed<readonly DashboardReportItem[]>(() => {
    const months = new Set(this.activeMonthIndices());
    const barrio = this.selectedBarrio();
    const term = this.searchQuery().trim().toLowerCase();

    return DASHBOARD_REPORTS.filter((report) => {
      if (!months.has(report.mesIndex)) {
        return false;
      }
      if (barrio !== 'Todos' && report.barrio !== barrio) {
        return false;
      }
      if (!term) {
        return true;
      }
      return (
        report.codigo.toLowerCase().includes(term) ||
        report.titulo.toLowerCase().includes(term) ||
        report.tipo.toLowerCase().includes(term) ||
        report.barrio.toLowerCase().includes(term) ||
        report.estado.toLowerCase().includes(term) ||
        report.responsable.toLowerCase().includes(term) ||
        report.resumen.toLowerCase().includes(term)
      );
    });
  });

  readonly reportsComplianceSeries = computed(() => {
    const months = this.activeMonthIndices();
    const reports = this.filteredReports();

    if (months.length === 1) {
      const labels = [...WEEKLY_LABELS];
      const published = labels.map(
        (sem) => reports.filter((r) => r.semanaEp === sem && r.estado === 'Publicado').length,
      );
      const inReview = labels.map(
        (sem) => reports.filter((r) => r.semanaEp === sem && r.estado !== 'Publicado').length,
      );
      const compliancePct = labels.map((sem) => {
        const subset = reports.filter((r) => r.semanaEp === sem);
        if (subset.length === 0) {
          return 0;
        }
        return Math.round(subset.reduce((acc, r) => acc + r.cumplimientoPct, 0) / subset.length);
      });
      return { labels, published, inReview, compliancePct };
    }

    const labels = months.map((idx) => DASHBOARD_MONTH_LABELS[idx].slice(0, 3));
    const published = months.map(
      (idx) => reports.filter((r) => r.mesIndex === idx && r.estado === 'Publicado').length,
    );
    const inReview = months.map(
      (idx) => reports.filter((r) => r.mesIndex === idx && r.estado !== 'Publicado').length,
    );
    const compliancePct = months.map((idx) => {
      const subset = reports.filter((r) => r.mesIndex === idx);
      if (subset.length === 0) {
        return 0;
      }
      return Math.round(subset.reduce((acc, r) => acc + r.cumplimientoPct, 0) / subset.length);
    });

    return { labels, published, inReview, compliancePct };
  });

  readonly reportsByTypeSeries = computed(() => {
    const reports = this.filteredReports();
    return {
      labels: [...REPORT_TYPES],
      values: REPORT_TYPES.map((type) => reports.filter((r) => r.tipo === type).length),
    };
  });

  readonly reportsSummary = computed(() => {
    const reports = this.filteredReports();
    const publishedCount = reports.filter((r) => r.estado === 'Publicado').length;
    const avgCompliancePct =
      reports.length > 0
        ? Math.round(reports.reduce((acc, r) => acc + r.cumplimientoPct, 0) / reports.length)
        : 0;
    const consolidatedCases = reports.reduce((acc, r) => acc + r.casosRegistrados, 0);

    return {
      total: reports.length,
      publishedCount,
      avgCompliancePct,
      consolidatedCases,
    };
  });

  setTab(tab: DashboardTabId): void {
    this.activeTab.set(tab);
  }

  setPeriod(period: DashboardPeriodId): void {
    this.selectedPeriod.set(period);
  }

  setBarrio(barrio: DashboardBarrio): void {
    this.selectedBarrio.set(barrio);
  }

  setSearch(term: string): void {
    this.searchQuery.set(term);
  }

  toggleFilters(): void {
    this.showFilters.update((open) => !open);
  }

  clearFilters(): void {
    this.selectedPeriod.set('ultimo_mes');
    this.selectedBarrio.set('Todos');
    this.searchQuery.set('');
  }

  resetAll(): void {
    this.activeTab.set('analytics');
    this.showFilters.set(false);
    this.clearFilters();
  }
}

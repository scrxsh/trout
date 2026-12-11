export type TrendGranularity = 'days' | 'weeks' | 'months';

export interface TrendMetricCard {
  id: string;
  label: string;
  icon: string;
  iconClass: string;
  value: string;
  valueClass: string;
  badge: string;
  badgeClass: string;
  description: string;
  progressWidth: string;
  barClass: string;
}

export interface TrendFeatureWeight {
  label: string;
  icon: string;
  iconClass: string;
  weightPct: number;
  weightText: string;
  valueClass: string;
  progressWidth: string;
  barClass: string;
}

export interface TrendTopologyLayer {
  name: string;
  nameClass: string;
  detail: string;
}

export interface TerritorialProjectionRow {
  sector: string;
  primaryDisease: string;
  currentCases: string;
  forecast14Days: string;
  forecastClass: string;
  trendIcon: string;
  trendText: string;
  trendClass: string;
  riskLabel: 'CRÍTICO' | 'MODERADO' | 'CONTROLADO' | 'BAJO';
  riskClass: string;
  recommendedAction: string;
  actionClass: string;
}

export interface TrendForecastSeries {
  labels: string[];
  observed: (number | null)[];
  forecast: (number | null)[];
  upperBand: (number | null)[];
  lowerBand: (number | null)[];
  todayIndex: number;
  alertThreshold: number;
  peakLabel: string;
}

export interface TrendPathologyDataset {
  pathology: string;
  f1Score: string;
  windowLabel: string;
  metrics: readonly TrendMetricCard[];
  features: readonly TrendFeatureWeight[];
  diagnosisTitle: string;
  diagnosisDetail: string;
  contingencyNote: string;
  projectionRows: readonly TerritorialProjectionRow[];
  seriesByGranularity: Record<TrendGranularity, TrendForecastSeries>;
}

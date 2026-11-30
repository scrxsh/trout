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

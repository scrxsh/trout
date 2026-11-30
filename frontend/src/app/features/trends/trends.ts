import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
  TerritorialProjectionRow,
  TrendFeatureWeight,
  TrendGranularity,
  TrendMetricCard,
  TrendTopologyLayer,
} from './data-access/trends.model';
import { ForecastChart } from './ui/forecast-chart/forecast-chart';
import { MatrixTable } from './ui/matrix-table/matrix-table';
import { MetricCards } from './ui/metric-cards/metric-cards';
import { TrendsHeader } from './ui/trends-header/trends-header';

@Component({
  selector: 'app-trends',
  imports: [TrendsHeader, MetricCards, ForecastChart, MatrixTable],
  templateUrl: './trends.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './trends.css',
})
export class Trends {
  readonly pathologies: readonly string[] = [
    'Infección Respiratoria Aguda (IRA)',
    'Dengue & Arbovirosis',
    'Gastroenteritis Viral',
    'Neumonía en Adultos Mayores',
  ];

  readonly selectedPathology = signal<string>(this.pathologies[0]);
  readonly selectedGranularity = signal<TrendGranularity>('days');

  readonly metrics: readonly TrendMetricCard[] = [
    {
      id: 'outbreak-risk',
      label: 'Riesgo de Brote Inminente',
      icon: 'warning',
      iconClass: 'text-secondary',
      value: '+34.8%',
      valueClass: 'text-secondary',
      badge: 'Alto Riesgo',
      badgeClass: 'text-secondary bg-secondary-container/20 dark:text-on-secondary-container dark:bg-secondary-container/40',
      description: 'Pico estimado en 9 días para la Comuna Norte y Sector La Pola.',
      progressWidth: '78%',
      barClass: 'bg-secondary',
    },
    {
      id: 'r0-number',
      label: 'Número Básico R0 Proyectado',
      icon: 'timeline',
      iconClass: 'text-primary',
      value: '1.42',
      valueClass: 'text-primary',
      badge: 'Expansivo (>1.0)',
      badgeClass: 'text-on-primary-container bg-primary-container',
      description: 'Aceleración detectada por combinación de lluvias y temperaturas bajas (11°C).',
      progressWidth: '65%',
      barClass: 'bg-primary',
    },
    {
      id: 'bed-occupancy',
      label: 'Ocupación Estimada Camas',
      icon: 'local_hospital',
      iconClass: 'text-tertiary',
      value: '88.5%',
      valueClass: 'text-tertiary',
      badge: 'Capacidad Crítica',
      badgeClass: 'text-tertiary bg-tertiary-container/15 dark:text-on-tertiary-container dark:bg-tertiary-container/40',
      description: 'Saturación probable en Hospital Regional de Chiquinquirá para el 18 de Abril.',
      progressWidth: '88.5%',
      barClass: 'bg-tertiary',
    },
    {
      id: 'reliability',
      label: 'Confiabilidad Inferencia',
      icon: 'neurology',
      iconClass: 'text-primary',
      value: '98.2%',
      valueClass: 'text-primary',
      badge: 'Óptima',
      badgeClass: 'text-emerald-800 bg-emerald-100 dark:text-emerald-200 dark:bg-emerald-950/60',
      description: 'Basado en 14,280 muestras territoriales validadas por SIVIGILA Boyacá.',
      progressWidth: '98%',
      barClass: 'bg-primary',
    },
  ];

  readonly features: readonly TrendFeatureWeight[] = [
    {
      label: 'Precipitación Pluvial acumulada',
      icon: 'rainy',
      iconClass: 'text-secondary',
      weightText: '38.2%',
      valueClass: 'text-secondary',
      progressWidth: '38.2%',
      barClass: 'bg-secondary',
    },
    {
      label: 'Reportes Ciudadanos en Red Social',
      icon: 'groups',
      iconClass: 'text-primary',
      weightText: '27.4%',
      valueClass: 'text-primary',
      progressWidth: '27.4%',
      barClass: 'bg-primary',
    },
    {
      label: 'Variación Térmica Diurna (Boyacá)',
      icon: 'thermostat',
      iconClass: 'text-tertiary',
      weightText: '19.1%',
      valueClass: 'text-tertiary',
      progressWidth: '19.1%',
      barClass: 'bg-tertiary',
    },
    {
      label: 'Patrón Estacional 2021-2025',
      icon: 'history_edu',
      iconClass: 'text-outline',
      weightText: '15.3%',
      valueClass: 'text-outline',
      progressWidth: '15.3%',
      barClass: 'bg-outline',
    },
  ];

  readonly topology: readonly TrendTopologyLayer[] = [
    { name: 'Capa Entrada', nameClass: 'text-primary', detail: '12 Nodos Sensoriales' },
    { name: 'Capas Ocultas (LSTM)', nameClass: 'text-tertiary', detail: '3 Capas x 128 Unidades (Dropout 0.2)' },
    { name: 'Mecanismo Atención', nameClass: 'text-secondary', detail: 'Multi-Head Self-Attention (4 cabezas)' },
    { name: 'Capa Salida', nameClass: 'text-on-surface', detail: 'Densidad Probabilística de Casos' },
  ];

  readonly projectionRows: readonly TerritorialProjectionRow[] = [
    {
      sector: 'Zona A • Centro / Nororiental',
      primaryDisease: 'Infección Respiratoria Aguda',
      currentCases: '84 casos',
      forecast14Days: '128 casos (±12)',
      forecastClass: 'text-secondary',
      trendIcon: 'trending_up',
      trendText: '+52.3%',
      trendClass: 'text-secondary',
      riskLabel: 'CRÍTICO',
      riskClass: 'bg-secondary-container/20 text-secondary dark:bg-secondary-container/40 dark:text-on-secondary-container',
      recommendedAction: 'Activar Cerco',
      actionClass: 'text-primary',
    },
    {
      sector: 'Zona C • Occidental / Río Chiquinquirá',
      primaryDisease: 'Dengue Clásico / Vectores',
      currentCases: '32 casos',
      forecast14Days: '39 casos (±5)',
      forecastClass: 'text-tertiary',
      trendIcon: 'trending_up',
      trendText: '+21.8%',
      trendClass: 'text-tertiary',
      riskLabel: 'MODERADO',
      riskClass: 'bg-primary-container text-on-primary-container',
      recommendedAction: 'Fumigación',
      actionClass: 'text-primary',
    },
    {
      sector: 'Zona B • Barrio Obrero / Jardín Norte',
      primaryDisease: 'Gastroenteritis Aguda',
      currentCases: '14 casos',
      forecast14Days: '11 casos (±3)',
      forecastClass: 'text-emerald-700 dark:text-emerald-300',
      trendIcon: 'trending_down',
      trendText: '-21.4%',
      trendClass: 'text-emerald-600 dark:text-emerald-400',
      riskLabel: 'CONTROLADO',
      riskClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200',
      recommendedAction: 'Monitoreo',
      actionClass: 'text-outline',
    },
    {
      sector: 'Zona D • Periferia Rural / Veredas',
      primaryDisease: 'Zoonosis y Parasitosis',
      currentCases: '9 casos',
      forecast14Days: '10 casos (±2)',
      forecastClass: 'text-outline',
      trendIcon: 'remove',
      trendText: 'Estable',
      trendClass: 'text-outline',
      riskLabel: 'BAJO',
      riskClass: 'bg-surface-container text-outline',
      recommendedAction: 'Brigada',
      actionClass: 'text-outline',
    },
  ];
}

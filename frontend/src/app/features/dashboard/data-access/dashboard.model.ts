export type DashboardTabId = 'analytics' | 'perspectivas' | 'reportes';

export type DashboardPeriodId =
  | 'ultimo_mes'
  | 'ultimos_3_meses'
  | 'ultimo_semestre'
  | 'ultimo_anio';

export const DASHBOARD_BARRIO_LIST = [
  'Urbanización Apallares',
  'Surinema',
  'La Magdalena',
  'Popular',
  'Sucre',
  'Cerros de la Alameda',
  'Nueva Colombia',
] as const;

export type DashboardBarrioName = (typeof DASHBOARD_BARRIO_LIST)[number];
export type DashboardBarrio = 'Todos' | DashboardBarrioName;

export type DashboardDiseaseCategory = 'Viral' | 'Bacteriana' | 'Vectorial';
export type DashboardReportType = 'Epidemiológico' | 'Vigilancia' | 'Inmunización' | 'Ambiental';
export type DashboardReportStatus = 'Publicado' | 'En revisión' | 'Programado';
export type DashboardRiskState = 'Crítico' | 'Alto' | 'Moderado' | 'En control' | 'Bajo';

export interface DashboardTabItem {
  readonly id: DashboardTabId;
  readonly label: string;
  readonly icon: string;
}

export interface DashboardPeriodOption {
  readonly id: DashboardPeriodId;
  readonly label: string;
  readonly monthsCount: number;
  readonly description: string;
}

export interface DashboardRecord {
  readonly id: number;
  readonly mesIndex: number;
  readonly mesLabel: string;
  readonly barrio: DashboardBarrioName;
  readonly enfermedad: string;
  readonly categoria: DashboardDiseaseCategory;
  readonly casos: number;
  readonly recuperados: number;
  readonly hospitalizados: number;
  readonly riesgo: number;
}

export interface DashboardRiskFactor {
  readonly id: number;
  readonly description: string;
  readonly icon: string;
  readonly state: DashboardRiskState;
  readonly percent: number;
  readonly barrioPrincipal: DashboardBarrioName;
  readonly categoriaPrincipal: DashboardDiseaseCategory;
}

export interface DashboardPerspectiveScenario {
  readonly id: number;
  readonly barrio: DashboardBarrioName;
  readonly enfermedad: string;
  readonly categoria: DashboardDiseaseCategory;
  readonly casosActuales: number;
  readonly proyeccion30d: number;
  readonly tendenciaPct: number;
  readonly confianzaPct: number;
  readonly nivelAlerta: 'Critico' | 'Alto' | 'Moderado' | 'Bajo';
  readonly recomendacion: string;
}

export interface DashboardReportItem {
  readonly id: number;
  readonly codigo: string;
  readonly titulo: string;
  readonly tipo: DashboardReportType;
  readonly barrio: DashboardBarrioName;
  readonly mesIndex: number;
  readonly semanaEp: string;
  readonly fecha: string;
  readonly estado: DashboardReportStatus;
  readonly casosRegistrados: number;
  readonly cumplimientoPct: number;
  readonly responsable: string;
  readonly resumen: string;
}

export interface DashboardKpiSnapshot {
  readonly totalReportsLabel: string;
  readonly totalReportsTrend: string;
  readonly sparklineHeights: readonly number[];
  readonly healthIndexValue: string;
  readonly healthIndexPercent: number;
  readonly healthIndexTrend: string;
  readonly activeCasesLabel: string;
  readonly activeCasesTrend: string;
  readonly bedAvailabilityLabel: string;
  readonly bedSegmentsActive: number;
  readonly bedAvailabilityTrend: string;
}

export const DASHBOARD_TABS: readonly DashboardTabItem[] = [
  { id: 'analytics', label: 'Analytics', icon: 'monitoring' },
  { id: 'perspectivas', label: 'Perspectivas', icon: 'insights' },
  { id: 'reportes', label: 'Reportes', icon: 'description' },
];

export const DASHBOARD_PERIOD_OPTIONS: readonly DashboardPeriodOption[] = [
  { id: 'ultimo_mes', label: 'Último mes', monthsCount: 1, description: 'Últimos 30 días' },
  { id: 'ultimos_3_meses', label: 'Últimos 3 meses', monthsCount: 3, description: 'Trimestre reciente' },
  { id: 'ultimo_semestre', label: 'Último semestre', monthsCount: 6, description: 'Últimos 6 meses' },
  { id: 'ultimo_anio', label: 'Último año', monthsCount: 12, description: 'Acumulado 12 meses' },
];

export const DASHBOARD_BARRIOS: readonly DashboardBarrio[] = [
  'Todos',
  ...DASHBOARD_BARRIO_LIST,
];

export const DASHBOARD_MONTH_LABELS: readonly string[] = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

import {
  DASHBOARD_BARRIO_LIST,
  DASHBOARD_MONTH_LABELS,
  DashboardDiseaseCategory,
  DashboardPerspectiveScenario,
  DashboardRecord,
  DashboardReportItem,
  DashboardRiskFactor,
} from './dashboard.model';

interface DiseaseTemplate {
  readonly nombre: string;
  readonly categoria: DashboardDiseaseCategory;
  readonly baseCasos: number;
  readonly riesgoBase: number;
}

const DISEASE_TEMPLATES: readonly DiseaseTemplate[] = [
  { nombre: 'Gripa', categoria: 'Viral', baseCasos: 24, riesgoBase: 62 },
  { nombre: 'Dengue', categoria: 'Vectorial', baseCasos: 18, riesgoBase: 79 },
  { nombre: 'Tos Ferina', categoria: 'Bacteriana', baseCasos: 11, riesgoBase: 58 },
  { nombre: 'Sarampión', categoria: 'Viral', baseCasos: 16, riesgoBase: 86 },
  { nombre: 'Zika', categoria: 'Vectorial', baseCasos: 13, riesgoBase: 67 },
  { nombre: 'Chikunguña', categoria: 'Vectorial', baseCasos: 15, riesgoBase: 71 },
  { nombre: 'Salmonelosis', categoria: 'Bacteriana', baseCasos: 9, riesgoBase: 52 },
  { nombre: 'Tuberculosis', categoria: 'Bacteriana', baseCasos: 12, riesgoBase: 68 },
  { nombre: 'Hepatitis A', categoria: 'Viral', baseCasos: 7, riesgoBase: 44 },
  { nombre: 'Virus del Papiloma Humano (VPH)', categoria: 'Viral', baseCasos: 14, riesgoBase: 49 },
];

const BARRIO_WEIGHT: Record<(typeof DASHBOARD_BARRIO_LIST)[number], number> = {
  'Urbanización Apallares': 0.85,
  Surinema: 1.15,
  'La Magdalena': 1.28,
  Popular: 0.96,
  Sucre: 1.05,
  'Cerros de la Alameda': 1.08,
  'Nueva Colombia': 1.36,
};

const MONTH_SEASONALITY: readonly number[] = [
  0.92, 0.88, 1.05, 1.12, 0.98, 0.94, 0.86, 1.16, 1.04, 1.14, 1.22, 1.31,
];

function buildRecords(): DashboardRecord[] {
  const records: DashboardRecord[] = [];
  let nextId = 1;

  for (let mesIndex = 0; mesIndex < DASHBOARD_MONTH_LABELS.length; mesIndex++) {
    const mesLabel = DASHBOARD_MONTH_LABELS[mesIndex];
    const season = MONTH_SEASONALITY[mesIndex];

    for (let bIdx = 0; bIdx < DASHBOARD_BARRIO_LIST.length; bIdx++) {
      const barrio = DASHBOARD_BARRIO_LIST[bIdx];
      const bWeight = BARRIO_WEIGHT[barrio];

      for (let dIdx = 0; dIdx < DISEASE_TEMPLATES.length; dIdx++) {
        const disease = DISEASE_TEMPLATES[dIdx];
        const wave = 0.82 + (((mesIndex * 3 + bIdx * 5 + dIdx * 7) % 11) * 0.04);
        const casos = Math.max(2, Math.round(disease.baseCasos * bWeight * season * wave));
        const hospitalizados = Math.max(0, Math.round(casos * (disease.riesgoBase > 75 ? 0.16 : 0.07)));
        const recuperados = Math.max(0, casos - hospitalizados - Math.round(casos * 0.12));
        const riesgo = Math.min(96, Math.round(disease.riesgoBase * (0.88 + (bWeight - 0.85) * 0.25)));

        records.push({
          id: nextId++,
          mesIndex,
          mesLabel,
          barrio,
          enfermedad: disease.nombre,
          categoria: disease.categoria,
          casos,
          recuperados,
          hospitalizados,
          riesgo,
        });
      }
    }
  }

  return records;
}

export const DASHBOARD_RECORDS: readonly DashboardRecord[] = buildRecords();

export const DASHBOARD_BASE_RISK_FACTORS: readonly DashboardRiskFactor[] = [
  {
    id: 1,
    description: 'Hacinamiento domiciliario',
    icon: 'home_work',
    state: 'Crítico',
    percent: 88,
    barrioPrincipal: 'Nueva Colombia',
    categoriaPrincipal: 'Viral',
  },
  {
    id: 2,
    description: 'Disponibilidad de acueducto potable',
    icon: 'water_drop',
    state: 'Alto',
    percent: 76,
    barrioPrincipal: 'La Magdalena',
    categoriaPrincipal: 'Bacteriana',
  },
  {
    id: 3,
    description: 'Adherencia al esquema de vacunación',
    icon: 'vaccines',
    state: 'Moderado',
    percent: 62,
    barrioPrincipal: 'Surinema',
    categoriaPrincipal: 'Viral',
  },
  {
    id: 4,
    description: 'Retraso en la atención del hospital',
    icon: 'schedule',
    state: 'En control',
    percent: 45,
    barrioPrincipal: 'Popular',
    categoriaPrincipal: 'Bacteriana',
  },
  {
    id: 5,
    description: 'Criaderos estacionales y contaminación aérea',
    icon: 'air_purifier_gen',
    state: 'Bajo',
    percent: 28,
    barrioPrincipal: 'Cerros de la Alameda',
    categoriaPrincipal: 'Vectorial',
  },
];

export const DASHBOARD_PERSPECTIVE_SCENARIOS: readonly DashboardPerspectiveScenario[] = [
  {
    id: 1,
    barrio: 'Nueva Colombia',
    enfermedad: 'Sarampión',
    categoria: 'Viral',
    casosActuales: 48,
    proyeccion30d: 64,
    tendenciaPct: 33.3,
    confianzaPct: 91,
    nivelAlerta: 'Critico',
    recomendacion: 'Reforzar barrido de vacunación infantil y cercos epidemiológicos escolares.',
  },
  {
    id: 2,
    barrio: 'La Magdalena',
    enfermedad: 'Dengue',
    categoria: 'Vectorial',
    casosActuales: 42,
    proyeccion30d: 53,
    tendenciaPct: 26.2,
    confianzaPct: 88,
    nivelAlerta: 'Alto',
    recomendacion: 'Fumigación focalizada y control de reservorios domiciliarios en microcuenca.',
  },
  {
    id: 3,
    barrio: 'Surinema',
    enfermedad: 'Gripa',
    categoria: 'Viral',
    casosActuales: 57,
    proyeccion30d: 65,
    tendenciaPct: 14.0,
    confianzaPct: 86,
    nivelAlerta: 'Alto',
    recomendacion: 'Habilitar puntos de tamizaje respiratorio y entrega de tapabocas en centros comunitarios.',
  },
  {
    id: 4,
    barrio: 'Cerros de la Alameda',
    enfermedad: 'Chikunguña',
    categoria: 'Vectorial',
    casosActuales: 31,
    proyeccion30d: 36,
    tendenciaPct: 16.1,
    confianzaPct: 82,
    nivelAlerta: 'Moderado',
    recomendacion: 'Campaña puerta a puerta de eliminación de inservibles y abatización preventiva.',
  },
  {
    id: 5,
    barrio: 'Sucre',
    enfermedad: 'Tuberculosis',
    categoria: 'Bacteriana',
    casosActuales: 26,
    proyeccion30d: 29,
    tendenciaPct: 11.5,
    confianzaPct: 84,
    nivelAlerta: 'Moderado',
    recomendacion: 'Seguimiento estricto de adherencia al tratamiento acortado estrictamente supervisado.',
  },
  {
    id: 6,
    barrio: 'Popular',
    enfermedad: 'Tos Ferina',
    categoria: 'Bacteriana',
    casosActuales: 22,
    proyeccion30d: 19,
    tendenciaPct: -13.6,
    confianzaPct: 89,
    nivelAlerta: 'Bajo',
    recomendacion: 'Mantener cobertura DPT en gestantes y controles de crecimiento y desarrollo.',
  },
  {
    id: 7,
    barrio: 'Urbanización Apallares',
    enfermedad: 'Salmonelosis',
    categoria: 'Bacteriana',
    casosActuales: 15,
    proyeccion30d: 12,
    tendenciaPct: -20.0,
    confianzaPct: 90,
    nivelAlerta: 'Bajo',
    recomendacion: 'Continuar inspecciones sanitarias a manipuladores de alimentos y puestos escolares.',
  },
  {
    id: 8,
    barrio: 'Nueva Colombia',
    enfermedad: 'Zika',
    categoria: 'Vectorial',
    casosActuales: 34,
    proyeccion30d: 40,
    tendenciaPct: 17.6,
    confianzaPct: 81,
    nivelAlerta: 'Alto',
    recomendacion: 'Priorizar seguimiento prenatal y entrega de toldillos impregnados.',
  },
];

export const DASHBOARD_REPORTS: readonly DashboardReportItem[] = [
  {
    id: 1,
    codigo: 'SIV-2026-48',
    titulo: 'Boletín de Contención Sarampión Zona Norte',
    tipo: 'Epidemiológico',
    barrio: 'Nueva Colombia',
    mesIndex: 11,
    semanaEp: 'SE-48',
    fecha: '2026-12-03',
    estado: 'Publicado',
    casosRegistrados: 48,
    cumplimientoPct: 96,
    responsable: 'Dra. Camila Rojas',
    resumen: 'Cobertura de bloqueo vacunal del 94% en manzanas priorizadas con seguimiento diario.',
  },
  {
    id: 2,
    codigo: 'SIV-2026-47',
    titulo: 'Vigilancia Entomológica y Control de Dengue',
    tipo: 'Vigilancia',
    barrio: 'La Magdalena',
    mesIndex: 11,
    semanaEp: 'SE-47',
    fecha: '2026-12-02',
    estado: 'Publicado',
    casosRegistrados: 42,
    cumplimientoPct: 92,
    responsable: 'Ing. Mateo Vargas',
    resumen: 'Reducción del índice aédico en 11% tras inspección de 210 viviendas en sector sur.',
  },
  {
    id: 3,
    codigo: 'INM-2026-46',
    titulo: 'Jornada Extramural Esquema Regular y Gripa',
    tipo: 'Inmunización',
    barrio: 'Surinema',
    mesIndex: 11,
    semanaEp: 'SE-46',
    fecha: '2026-12-01',
    estado: 'En revisión',
    casosRegistrados: 57,
    cumplimientoPct: 84,
    responsable: 'Enf. Laura Méndez',
    resumen: 'Consolidado semanal de biológicos aplicados en adultos mayores y primera infancia.',
  },
  {
    id: 4,
    codigo: 'AMB-2026-45',
    titulo: 'Muestreo de Calidad de Agua y Acueducto',
    tipo: 'Ambiental',
    barrio: 'Popular',
    mesIndex: 11,
    semanaEp: 'SE-45',
    fecha: '2026-11-28',
    estado: 'Programado',
    casosRegistrados: 19,
    cumplimientoPct: 78,
    responsable: 'Ing. Sofía Castro',
    resumen: 'Control fisicoquímico y bacteriológico programado en 18 puntos de la red local.',
  },
  {
    id: 5,
    codigo: 'SIV-2026-44',
    titulo: 'Seguimiento Cohorte Respiratoria Aguda',
    tipo: 'Epidemiológico',
    barrio: 'Sucre',
    mesIndex: 10,
    semanaEp: 'SE-44',
    fecha: '2026-11-18',
    estado: 'Publicado',
    casosRegistrados: 39,
    cumplimientoPct: 91,
    responsable: 'Dr. Andrés León',
    resumen: 'Estabilidad en hospitalizaciones pediátricas y refuerzo de rutas de triage rápido.',
  },
  {
    id: 6,
    codigo: 'VIG-2026-42',
    titulo: 'Control Vectorial en Periferia Urbana',
    tipo: 'Vigilancia',
    barrio: 'Cerros de la Alameda',
    mesIndex: 10,
    semanaEp: 'SE-42',
    fecha: '2026-11-08',
    estado: 'Publicado',
    casosRegistrados: 31,
    cumplimientoPct: 89,
    responsable: 'Ing. Mateo Vargas',
    resumen: 'Monitoreo de ovitrampas con descenso sostenido en sectores de ladera.',
  },
  {
    id: 7,
    codigo: 'INM-2026-39',
    titulo: 'Cierre de Brechas VPH y Tétanos Escolar',
    tipo: 'Inmunización',
    barrio: 'Urbanización Apallares',
    mesIndex: 9,
    semanaEp: 'SE-39',
    fecha: '2026-10-21',
    estado: 'Publicado',
    casosRegistrados: 18,
    cumplimientoPct: 95,
    responsable: 'Enf. Laura Méndez',
    resumen: 'Meta escolar alcanzada al 95% en tres instituciones educativas de la zona.',
  },
  {
    id: 8,
    codigo: 'AMB-2026-36',
    titulo: 'Evaluación de Inocuidad Alimentaria',
    tipo: 'Ambiental',
    barrio: 'La Magdalena',
    mesIndex: 8,
    semanaEp: 'SE-36',
    fecha: '2026-09-14',
    estado: 'Publicado',
    casosRegistrados: 27,
    cumplimientoPct: 88,
    responsable: 'Ing. Sofía Castro',
    resumen: 'Inspección a 46 establecimientos con capacitación sanitaria y actas favorables.',
  },
  {
    id: 9,
    codigo: 'SIV-2026-31',
    titulo: 'Informe Semestral de Tendencias Virales',
    tipo: 'Epidemiológico',
    barrio: 'Surinema',
    mesIndex: 7,
    semanaEp: 'SE-31',
    fecha: '2026-08-10',
    estado: 'Publicado',
    casosRegistrados: 64,
    cumplimientoPct: 93,
    responsable: 'Dra. Camila Rojas',
    resumen: 'Evaluación del pico respiratorio de mitad de año y tiempos de respuesta clínica.',
  },
  {
    id: 10,
    codigo: 'VIG-2026-25',
    titulo: 'Búsqueda Activa Institucional Hepatitis A',
    tipo: 'Vigilancia',
    barrio: 'Sucre',
    mesIndex: 5,
    semanaEp: 'SE-25',
    fecha: '2026-06-19',
    estado: 'En revisión',
    casosRegistrados: 21,
    cumplimientoPct: 82,
    responsable: 'Dr. Andrés León',
    resumen: 'Verificación de fichas de notificación SIVIGILA y saneamiento en hogares infantiles.',
  },
  {
    id: 11,
    codigo: 'INM-2026-17',
    titulo: 'Semana de Vacunación de las Américas',
    tipo: 'Inmunización',
    barrio: 'Nueva Colombia',
    mesIndex: 3,
    semanaEp: 'SE-17',
    fecha: '2026-04-25',
    estado: 'Publicado',
    casosRegistrados: 53,
    cumplimientoPct: 97,
    responsable: 'Enf. Laura Méndez',
    resumen: 'Jornada intensiva con cobertura histórica en esquemas de menores de 5 años.',
  },
  {
    id: 12,
    codigo: 'AMB-2026-09',
    titulo: 'Diagnóstico Temprano de Calidad del Aire',
    tipo: 'Ambiental',
    barrio: 'Cerros de la Alameda',
    mesIndex: 1,
    semanaEp: 'SE-09',
    fecha: '2026-02-27',
    estado: 'Publicado',
    casosRegistrados: 24,
    cumplimientoPct: 90,
    responsable: 'Ing. Sofía Castro',
    resumen: 'Medición de material particulado PM2.5 y correlación con consultas respiratorias.',
  },
];

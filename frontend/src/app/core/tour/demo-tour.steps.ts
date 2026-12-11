import type { DriveStep } from 'driver.js';

export type TourRouteKey =
  | 'login'
  | 'register'
  | 'inicio'
  | 'dashboard'
  | 'geo'
  | 'alertas'
  | 'noticias'
  | 'noticia-detalle'
  | 'social'
  | 'tendencias';

export interface RouteTourConfig {
  overviewTitle: string;
  overviewDescription: string;
  steps: DriveStep[];
}

export const DEMO_TOUR_STEPS: Record<TourRouteKey, RouteTourConfig> = {
  login: {
    overviewTitle: 'Acceso a Trout',
    overviewDescription:
      'Ingresa con tu cuenta institucional para consultar alertas tempranas, mapas epidemiológicos y tableros.',
    steps: [
      {
        element: '[data-tour="auth-brand"]',
        popover: {
          title: 'Plataforma Trout Chiquinquirá',
          description:
            'Entorno seguro para la vigilancia epidemiológica comunitaria y seguimiento territorial.',
          side: 'right',
          align: 'center',
        },
      },
      {
        element: '#email',
        popover: {
          title: 'Correo electrónico',
          description: 'Escribe el correo institucional con el que fuiste registrado en el sistema.',
          side: 'bottom',
          align: 'start',
        },
      },
      {
        element: '#password',
        popover: {
          title: 'Contraseña y visibilidad',
          description:
            'Ingresa tu clave personal. Puedes verificar lo que escribes usando el botón del ojo.',
          side: 'bottom',
          align: 'start',
        },
      },
      {
        element: '[data-tour="login-submit"]',
        popover: {
          title: 'Iniciar sesión',
          description: 'Valida tus credenciales con autenticación JWT para entrar al panel.',
          side: 'top',
          align: 'center',
        },
      },
      {
        element: '[data-tour="auth-preferences"]',
        popover: {
          title: 'Preferencias visuales',
          description:
            'Cambia entre tema claro, oscuro o alto contraste y ajusta el tamaño de lectura antes de entrar.',
          side: 'left',
          align: 'start',
        },
      },
    ],
  },

  register: {
    overviewTitle: 'Registro en Trout',
    overviewDescription:
      'Crea tu perfil institucional verificando tus datos de contacto y una contraseña segura.',
    steps: [
      {
        element: '[data-tour="auth-brand"]',
        popover: {
          title: 'Red Sanitaria Colaborativa',
          description:
            'Únete para reportar incidentes, seguir alertas tempranas y acceder a boletines locales.',
          side: 'right',
          align: 'center',
        },
      },
      {
        element: '#nombre',
        popover: {
          title: 'Identificación personal',
          description: 'Completa tu nombre y apellido para asociar tus reportes en la comunidad.',
          side: 'bottom',
          align: 'start',
        },
      },
      {
        element: '#reg-email',
        popover: {
          title: 'Contacto verificado',
          description: 'Registra tu correo electrónico y teléfono para recibir avisos prioritarios.',
          side: 'bottom',
          align: 'start',
        },
      },
      {
        element: '#reg-password-requirements',
        popover: {
          title: 'Seguridad en tiempo real',
          description:
            'Verifica que tu contraseña cumpla longitud, mayúsculas, minúsculas y números antes de enviarla.',
          side: 'top',
          align: 'center',
        },
      },
      {
        element: '[data-tour="register-submit"]',
        popover: {
          title: 'Finalizar registro',
          description: 'Acepta los términos de servicio y crea tu cuenta en el sistema.',
          side: 'top',
          align: 'center',
        },
      },
    ],
  },

  inicio: {
    overviewTitle: 'Centro de Salud Comunitaria',
    overviewDescription:
      'Vista principal con accesos rápidos, métricas territoriales vivas y últimas novedades sanitarias.',
    steps: [
      {
        element: '[data-tour="home-hero"]',
        popover: {
          title: 'Resumen de bienvenida',
          description:
            'Desde aquí accedes directamente al Dashboard analítico o al mapa sanitario en tiempo real.',
          side: 'bottom',
          align: 'start',
        },
      },
      {
        element: '[data-tour="home-metrics"]',
        popover: {
          title: 'Pulso territorial activo',
          description:
            'Consulta alertas activas, prioritarias y boletines publicados sin cambiar de vista.',
          side: 'left',
          align: 'center',
        },
      },
      {
        element: '[data-tour="sidebar-nav"]',
        popover: {
          title: 'Navegación por módulos',
          description:
            'Muévete entre Inicio, Dashboard, Mapa, Alertas, Noticias, Pulso Social y Tendencias.',
          side: 'right',
          align: 'start',
        },
      },
      {
        element: '[data-tour="navbar-actions"]',
        popover: {
          title: 'Tema, notificaciones y perfil',
          description:
            'Alterna el modo visual, revisa notificaciones recientes o abre el menú de tu perfil y guía.',
          side: 'bottom',
          align: 'end',
        },
      },
      {
        element: 'app-floating-cards',
        popover: {
          title: 'Accesos directos',
          description: 'Tarjetas de entrada rápida hacia las tareas sanitarias más frecuentes.',
          side: 'top',
          align: 'center',
        },
      },
      {
        element: 'app-content-row',
        popover: {
          title: 'Actualidad y alertas recientes',
          description:
            'Combina los últimos boletines informativos y alertas comunitarias en un mismo vistazo.',
          side: 'top',
          align: 'center',
        },
      },
    ],
  },

  dashboard: {
    overviewTitle: 'Tablero Epidemiológico',
    overviewDescription:
      'Analiza indicadores clínicos, comparativas por patología y reportes detallados por pestañas.',
    steps: [
      {
        element: 'app-last-report',
        popover: {
          title: 'Último corte epidemiológico',
          description: 'Muestra la fecha del último informe consolidado y acciones principales.',
          side: 'bottom',
          align: 'start',
        },
      },
      {
        element: 'app-bar',
        popover: {
          title: 'Pestañas y filtros del tablero',
          description:
            'Cambia entre Análisis, Perspectivas y Reportes o despliega los filtros ocultos cuando los necesites.',
          side: 'bottom',
          align: 'center',
        },
      },
      {
        element: 'app-kpis',
        popover: {
          title: 'Indicadores clave (KPIs)',
          description: 'Resumen numérico de casos activos, recuperación y capacidad asistencial.',
          side: 'bottom',
          align: 'center',
        },
      },
      {
        element: 'app-graphs',
        popover: {
          title: 'Gráficas interactivas',
          description: 'Series estadísticas y distribuciones reactivas al tema y período elegido.',
          side: 'top',
          align: 'center',
        },
      },
      {
        element: 'app-m-graphs',
        popover: {
          title: 'Desglose por sector',
          description: 'Cruza métricas territoriales detalladas junto a su tabla comparativa.',
          side: 'top',
          align: 'center',
        },
      },
      {
        element: 'app-perspectives',
        popover: {
          title: 'Perspectivas epidemiológicas',
          description: 'Análisis comparativo de escenarios y evolución poblacional.',
          side: 'top',
          align: 'center',
        },
      },
      {
        element: 'app-reports',
        popover: {
          title: 'Centro de reportes',
          description: 'Consulta, filtra y gestiona los reportes sanitarios generados en el periodo.',
          side: 'top',
          align: 'center',
        },
      },
    ],
  },

  geo: {
    overviewTitle: 'Vigilancia Geográfica',
    overviewDescription:
      'Explora focos activos, densidad de calor y sedes médicas sobre el mapa de Chiquinquirá.',
    steps: [
      {
        element: '[data-tour="geo-header"]',
        popover: {
          title: 'Control de vigilancia territorial',
          description:
            'Abre filtros por patología o ventana temporal, sincroniza datos o exporta el resumen.',
          side: 'bottom',
          align: 'start',
        },
      },
      {
        element: '[data-tour="geo-controls"]',
        popover: {
          title: 'Buscador de barrios y capas',
          description:
            'Escribe un sector (Centro, Norte, Sucre) para enfocarlo o despliega Capas para alternar focos, sedes y calor.',
          side: 'bottom',
          align: 'center',
        },
      },
      {
        element: '#mapa',
        popover: {
          title: 'Mapa de calor y puntos críticos',
          description:
            'Haz clic en los marcadores compactos o centros médicos para ver detalles y casos activos.',
          side: 'right',
          align: 'center',
        },
      },
      {
        element: 'app-aside-heatmap',
        popover: {
          title: 'Distribución por zonas y hospitales',
          description:
            'Pulsa "Detalles" en cualquier zona para centrar el mapa y revisar la ocupación hospitalaria cercana.',
          side: 'left',
          align: 'center',
        },
      },
    ],
  },

  alertas: {
    overviewTitle: 'Alertas y Prevención',
    overviewDescription:
      'Prioriza emergencias sanitarias, filtra el registro territorial y crea o edita alertas.',
    steps: [
      {
        element: '[data-tour="alerts-header"]',
        popover: {
          title: 'Estado global y creación',
          description:
            'Visualiza totales, alertas activas o críticas y crea una nueva alerta con el botón principal.',
          side: 'bottom',
          align: 'start',
        },
      },
      {
        element: '[data-tour="alerts-featured"]',
        popover: {
          title: 'Alertas destacadas',
          description:
            'Avisos de máxima prioridad que permanecen visibles en la parte superior del módulo.',
          side: 'bottom',
          align: 'center',
        },
      },
      {
        element: '[data-tour="alerts-toolbar"]',
        popover: {
          title: 'Búsqueda y filtros sobrios',
          description:
            'Busca por palabra clave o abre el panel de filtros para acotar por tipo y estado.',
          side: 'bottom',
          align: 'center',
        },
      },
      {
        element: '[data-testid="alerts-grid"]',
        popover: {
          title: 'Cuadrícula compacta 3×3',
          description:
            'Cada tarjeta muestra severidad, estado y acciones rápidas para editar o eliminar.',
          side: 'top',
          align: 'center',
        },
      },
    ],
  },

  noticias: {
    overviewTitle: 'Feed Epidemiológico',
    overviewDescription:
      'Consulta comunicados oficiales, boletines preventivos y notas territoriales de Chiquinquirá.',
    steps: [
      {
        element: '[data-tour="feed-header"]',
        popover: {
          title: 'Boletines y comunicados',
          description: 'Cabecera editorial con el conteo total de publicaciones disponibles.',
          side: 'bottom',
          align: 'start',
        },
      },
      {
        element: '[data-tour="feed-featured"]',
        popover: {
          title: 'Portada y notas principales',
          description:
            'Selecciona la noticia destacada o cualquiera de los boletines secundarios para leer el detalle completo.',
          side: 'top',
          align: 'center',
        },
      },
      {
        element: '[data-tour="feed-more"]',
        popover: {
          title: 'Archivo de boletines',
          description: 'Explora noticias adicionales ordenadas cronológicamente.',
          side: 'top',
          align: 'center',
        },
      },
    ],
  },

  'noticia-detalle': {
    overviewTitle: 'Lectura del Boletín',
    overviewDescription:
      'Revisa el contenido completo de la nota epidemiológica o regresa al listado principal.',
    steps: [
      {
        element: '[data-tour="news-detail-back"]',
        popover: {
          title: 'Regresar al feed',
          description: 'Vuelve en un clic al listado general de noticias y boletines.',
          side: 'bottom',
          align: 'start',
        },
      },
      {
        element: '[data-tour="news-detail-article"]',
        popover: {
          title: 'Artículo completo',
          description: 'Aquí se muestran fecha de publicación, resumen y cuerpo completo de la nota.',
          side: 'top',
          align: 'center',
        },
      },
    ],
  },

  social: {
    overviewTitle: 'Pulso Social Comunitario',
    overviewDescription:
      'Participa en reportes ciudadanos, encuestas comunitarias y sigue entidades verificadas.',
    steps: [
      {
        element: '[data-tour="social-header"]',
        popover: {
          title: 'Pulso comunitario y filtros',
          description:
            'Despliega el botón Filtros para buscar temas o reportes específicos dentro de la comunidad.',
          side: 'bottom',
          align: 'start',
        },
      },
      {
        element: '[data-tour="social-feed"]',
        popover: {
          title: 'Publicaciones y encuestas',
          description:
            'Redacta un nuevo reporte ciudadano, vota en encuestas y marca publicaciones de interés.',
          side: 'right',
          align: 'start',
        },
      },
      {
        element: '[data-tour="social-aside"]',
        popover: {
          title: 'Tendencias y autoridades',
          description:
            'Filtra por etiquetas en tendencia o sigue entidades sanitarias oficiales.',
          side: 'left',
          align: 'start',
        },
      },
    ],
  },

  tendencias: {
    overviewTitle: 'Red Neuronal y Tendencias',
    overviewDescription:
      'Proyecciones predictivas con Chart.js, intervalos de confianza y pesos de variables clínicas.',
    steps: [
      {
        element: 'app-trends-header',
        popover: {
          title: 'Selector de patología y reentrenamiento',
          description:
            'Elige la patología a modelar o ejecuta "Reentrenar modelo" para recalcular métricas y series.',
          side: 'bottom',
          align: 'start',
        },
      },
      {
        element: 'app-metric-cards',
        popover: {
          title: 'Desempeño del modelo',
          description: 'Consulta precisión F1, error estimado y ventana predictiva activa.',
          side: 'bottom',
          align: 'center',
        },
      },
      {
        element: 'app-forecast-chart',
        popover: {
          title: 'Curva predictiva y pesos (Chart.js)',
          description:
            'Inspecciona el pronóstico con bandas de confianza del 95%, umbral epidémico y pesos de variables.',
          side: 'top',
          align: 'center',
        },
      },
      {
        element: 'app-matrix-table',
        popover: {
          title: 'Proyección tabular y exportación',
          description:
            'Revisa los valores proyectados por horizonte temporal y descarga el reporte en formato CSV.',
          side: 'top',
          align: 'center',
        },
      },
    ],
  },
};

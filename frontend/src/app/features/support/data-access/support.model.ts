export type SupportSectionId = 'faq' | 'ticket' | 'status' | 'contact';

export type SupportTicketPriority = 'Baja' | 'Media' | 'Alta';

export interface SupportFaqItem {
  readonly id: string;
  readonly category: string;
  readonly question: string;
  readonly answer: string;
}

export interface SupportTicket {
  readonly id: string;
  readonly category: string;
  readonly priority: SupportTicketPriority;
  readonly subject: string;
  readonly detail: string;
  readonly createdAt: string;
}

export interface SupportNavItem {
  readonly id: SupportSectionId;
  readonly label: string;
  readonly icon: string;
}

export const SUPPORT_NAV_ITEMS: readonly SupportNavItem[] = [
  { id: 'faq', label: 'Preguntas frecuentes', icon: 'quiz' },
  { id: 'ticket', label: 'Reportar problema', icon: 'bug_report' },
  { id: 'status', label: 'Estado y diagnóstico', icon: 'monitor_heart' },
  { id: 'contact', label: 'Contacto y guías', icon: 'support_agent' },
];

export const SUPPORT_TICKET_CATEGORIES: readonly string[] = [
  'Dashboard y gráficos',
  'Mapa sanitario',
  'Alertas y reportes',
  'Cuenta y acceso',
  'Sugerencia visual',
];

export const SUPPORT_FAQS: readonly SupportFaqItem[] = [
  {
    id: 'faq-dashboard',
    category: 'Dashboard',
    question: '¿Cómo funcionan los filtros y vistas de Perspectivas y Reportes?',
    answer:
      'En la barra superior del Dashboard puedes cambiar entre Analytics, Perspectivas y Reportes y combinar Período, Barrio y Búsqueda (Ctrl+K) para recalcular métricas y gráficos en vivo.',
  },
  {
    id: 'faq-heatmap',
    category: 'Mapa',
    question: '¿Cómo interpreto el mapa de calor territorial?',
    answer:
      'En Vigilancia (/geo) las zonas más cálidas concentran mayor densidad de reportes recientes; puedes activar o ocultar capas de puntos críticos y sedes desde el panel lateral.',
  },
  {
    id: 'faq-alerts',
    category: 'Alertas',
    question: '¿Qué diferencia hay entre alertas Críticas, Advertencia e Informativas?',
    answer:
      'Las alertas Críticas requieren atención inmediata en red hospitalaria, las de Advertencia activan seguimiento preventivo por sector y las Informativas comunican campañas o boletines.',
  },
  {
    id: 'faq-appearance',
    category: 'Apariencia',
    question: '¿Dónde ajusto el tema oscuro, alto contraste o daltonismo?',
    answer:
      'Abre Configuración desde la barra lateral (o desde el enlace rápido en Contacto y guías) y selecciona Claro, Oscuro, Alto contraste, tamaño de texto y perfil de visión del color.',
  },
  {
    id: 'faq-shortcuts',
    category: 'Atajos',
    question: '¿Qué atajos de teclado están disponibles en Trout?',
    answer:
      'Usa Ctrl+K (o Cmd+K) dentro del Dashboard para ir directo al buscador y Esc para cerrar cualquier modal flotante como Configuración o Soporte.',
  },
  {
    id: 'faq-roles',
    category: 'Acceso',
    question: '¿Qué pasa si olvido mi contraseña o necesito permisos adicionales?',
    answer:
      'Los cambios de rol (ADMIN, DOCTOR, CITIZEN) y restablecimiento de credenciales son gestionados por la coordinación técnica del Semillero SISLA a través del canal de contacto.',
  },
];

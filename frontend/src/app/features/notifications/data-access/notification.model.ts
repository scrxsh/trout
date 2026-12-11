export type NotificationSectionId = 'inbox' | 'urgent' | 'preferences';
export type NotificationFilterId = 'all' | 'unread' | 'critical';
export type NotificationSeverity = 'Critica' | 'Advertencia' | 'Informativa';

export interface NotificationItem {
  readonly id: string;
  readonly title: string;
  readonly message: string;
  readonly severity: NotificationSeverity;
  readonly category: string;
  readonly dateLabel: string;
  readonly route: string;
  readonly read: boolean;
  readonly source: 'alert' | 'system';
}

export interface NotificationPreferences {
  readonly showBadge: boolean;
  readonly animateBell: boolean;
  readonly criticalOnlyToast: boolean;
  readonly browserNotifications: boolean;
}

export interface NotificationNavItem {
  readonly id: NotificationSectionId;
  readonly label: string;
  readonly icon: string;
}

export const NOTIFICATION_NAV_ITEMS: readonly NotificationNavItem[] = [
  { id: 'inbox', label: 'Bandeja', icon: 'inbox' },
  { id: 'urgent', label: 'Prioritarias', icon: 'emergency_home' },
  { id: 'preferences', label: 'Preferencias', icon: 'tune' },
];

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  showBadge: true,
  animateBell: true,
  criticalOnlyToast: false,
  browserNotifications: false,
};

export const DEFAULT_SYSTEM_NOTIFICATIONS: readonly Omit<NotificationItem, 'read'>[] = [
  {
    id: 'sys-measles-north',
    title: 'Vigilancia activa por Sarampión',
    message: 'Incremento del 15 % reportado en barrios del norte. Revisa acciones prioritarias.',
    severity: 'Critica',
    category: 'Vigilancia',
    dateLabel: 'Hoy · 08:40',
    route: '/alertas',
    source: 'system',
  },
  {
    id: 'sys-sivigila-se48',
    title: 'Boletín epidemiológico SE-48 listo',
    message: 'Consolidado semanal de Nueva Colombia y La Magdalena disponible en Reportes.',
    severity: 'Informativa',
    category: 'Reportes',
    dateLabel: 'Hoy · 07:15',
    route: '/dashboard',
    source: 'system',
  },
  {
    id: 'sys-dengue-prevention',
    title: 'Control de criaderos en La Magdalena',
    message: 'Programa jornada preventiva tras descenso inicial del índice aédico.',
    severity: 'Advertencia',
    category: 'Campo',
    dateLabel: 'Ayer · 17:30',
    route: '/geo',
    source: 'system',
  },
];

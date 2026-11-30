export interface AlertTypeStyle {
  border: string;
  dot: string;
  badgeBg: string;
  text: string;
  iconBg: string;
  icon: string;
}

export const DEFAULT_ALERT_TYPE_STYLE: AlertTypeStyle = {
  border: 'border-outline',
  dot: 'bg-outline',
  badgeBg: 'bg-outline',
  text: 'text-on-surface',
  iconBg: 'bg-surface-container',
  icon: 'info',
};

/** Visual styles keyed by alert severity (`Critica`, `Advertencia`, `Informativa`). */
export const ALERT_TYPE_STYLES: Record<string, AlertTypeStyle> = {
  Critica: {
    border: 'border-[#f73e44]',
    dot: 'bg-[#f73e44]',
    badgeBg: 'bg-red-500',
    text: 'text-[#f73e44]',
    iconBg: 'bg-[#f73e44]/10',
    icon: 'e911_emergency',
  },
  Advertencia: {
    border: 'border-yellow-500',
    dot: 'bg-yellow-500',
    badgeBg: 'bg-yellow-500',
    text: 'text-yellow-500',
    iconBg: 'bg-yellow-500/10',
    icon: 'bolt',
  },
  Informativa: {
    border: 'border-green-500',
    dot: 'bg-green-500',
    badgeBg: 'bg-green-500',
    text: 'text-green-500',
    iconBg: 'bg-green-500/10',
    icon: 'info',
  },
};

/** Badge color classes keyed by alert status (`Activa`, `Programada`, `Resuelta`, `Completada`). */
export const ALERT_STATUS_STYLES: Record<string, string> = {
  Activa: 'bg-red-100 text-red-700',
  Programada: 'bg-cyan-100 text-cyan-700',
  Resuelta: 'bg-gray-100 text-gray-600',
  Completada: 'bg-emerald-100 text-emerald-700',
};

export function getAlertTypeStyle(tipo: string): AlertTypeStyle {
  return ALERT_TYPE_STYLES[tipo] ?? DEFAULT_ALERT_TYPE_STYLE;
}

export function getAlertStatusStyle(estado: string): string {
  return ALERT_STATUS_STYLES[estado] ?? 'bg-surface-container text-on-surface';
}

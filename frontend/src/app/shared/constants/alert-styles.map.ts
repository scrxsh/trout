export interface AlertTypeStyle {
  border: string;
  dot: string;
  badgeBg: string;
  text: string;
  iconBg: string;
  icon: string;
  modalAccentBar: string;
  modalHeaderBg: string;
  modalIconBox: string;
  modalSegmentActive: string;
  modalSubmitBtn: string;
}

export const DEFAULT_ALERT_TYPE_STYLE: AlertTypeStyle = {
  border: 'border-l-outline',
  dot: 'bg-outline',
  badgeBg: 'bg-surface-container-high text-on-surface border border-outline-variant/45',
  text: 'text-on-surface',
  iconBg: 'bg-surface-container',
  icon: 'info',
  modalAccentBar: 'bg-primary',
  modalHeaderBg: 'bg-surface',
  modalIconBox: 'bg-primary-container text-on-primary-container',
  modalSegmentActive: 'bg-primary text-on-primary font-bold shadow-xs',
  modalSubmitBtn: 'bg-primary text-on-primary',
};

/** Material 3 semantic status styles keyed by alert severity (`Critica`, `Advertencia`, `Informativa`). */
export const ALERT_TYPE_STYLES: Record<string, AlertTypeStyle> = {
  Critica: {
    border: 'border-l-status-critical',
    dot: 'bg-status-critical',
    badgeBg:
      'bg-status-critical-container text-on-status-critical-container border border-status-critical/30',
    text: 'text-status-critical',
    iconBg: 'bg-status-critical-container',
    icon: 'e911_emergency',
    modalAccentBar: 'bg-status-critical',
    modalHeaderBg: 'bg-status-critical-container/45',
    modalIconBox: 'bg-status-critical text-on-status-critical',
    modalSegmentActive: 'bg-status-critical text-on-status-critical font-bold shadow-xs',
    modalSubmitBtn: 'bg-status-critical text-on-status-critical',
  },
  Advertencia: {
    border: 'border-l-status-warning',
    dot: 'bg-status-warning',
    badgeBg:
      'bg-status-warning-container text-on-status-warning-container border border-status-warning/30',
    text: 'text-status-warning',
    iconBg: 'bg-status-warning-container',
    icon: 'bolt',
    modalAccentBar: 'bg-status-warning',
    modalHeaderBg: 'bg-status-warning-container/45',
    modalIconBox: 'bg-status-warning text-on-status-warning',
    modalSegmentActive: 'bg-status-warning text-on-status-warning font-bold shadow-xs',
    modalSubmitBtn: 'bg-status-warning text-on-status-warning',
  },
  Informativa: {
    border: 'border-l-status-info',
    dot: 'bg-status-info',
    badgeBg:
      'bg-status-info-container text-on-status-info-container border border-status-info/30',
    text: 'text-status-info',
    iconBg: 'bg-status-info-container',
    icon: 'info',
    modalAccentBar: 'bg-status-info',
    modalHeaderBg: 'bg-status-info-container/45',
    modalIconBox: 'bg-status-info text-on-status-info',
    modalSegmentActive: 'bg-status-info text-on-status-info font-bold shadow-xs',
    modalSubmitBtn: 'bg-status-info text-on-status-info',
  },
};

/** Material 3 tonal badge color classes keyed by alert status (`Activa`, `Programada`, `Resuelta`, `Completada`). */
export const ALERT_STATUS_STYLES: Record<string, string> = {
  Activa:
    'bg-status-critical-container text-on-status-critical-container border border-status-critical/30',
  Programada: 'bg-primary-container text-on-primary-container border border-primary/20',
  Resuelta: 'bg-surface-container-high text-on-surface-variant border border-outline-variant/45',
  Completada:
    'bg-status-success-container text-on-status-success-container border border-status-success/30',
};

export function getAlertTypeStyle(tipo: string): AlertTypeStyle {
  return ALERT_TYPE_STYLES[tipo] ?? DEFAULT_ALERT_TYPE_STYLE;
}

export function getAlertStatusStyle(estado: string): string {
  return ALERT_STATUS_STYLES[estado] ?? 'bg-surface-container text-on-surface';
}

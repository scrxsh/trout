export type LightingMode = 'light' | 'dark' | 'high-contrast';
export type InterfaceDensity = 'compact' | 'comfortable' | 'spacious';
export type FontScalePx = 14 | 16 | 18 | 20;
export type ColorVisionMode =
  | 'normal'
  | 'protanopia'
  | 'deuteranopia'
  | 'tritanopia'
  | 'achromatopsia';

export type SettingsSectionId =
  | 'appearance'
  | 'surveillance'
  | 'notifications'
  | 'geo'
  | 'users'
  | 'security';

export interface ColorPreset {
  readonly hex: string;
  readonly name: string;
  readonly contrast: string;
}

export interface ColorVisionOption {
  readonly id: ColorVisionMode;
  readonly label: string;
  readonly badge: string;
  readonly sampleColors: {
    readonly alert: string;
    readonly warning: string;
    readonly safe: string;
    readonly base: string;
  };
}

export interface AppearancePreferences {
  readonly lightingMode: LightingMode;
  readonly density: InterfaceDensity;
  readonly primaryColor: string;
  readonly secondaryColor: string;
  readonly accentColor: string;
  readonly fontScale: FontScalePx;
  readonly colorVision: ColorVisionMode;
  readonly contrastRatio: number;
}

export const PRIMARY_COLOR_PRESETS: readonly ColorPreset[] = [
  { hex: '#1a4480', name: 'Azul Vitality', contrast: '11.2:1' },
  { hex: '#002d62', name: 'Azul Profundo', contrast: '13.4:1' },
  { hex: '#004880', name: 'Azul Clínico', contrast: '9.8:1' },
  { hex: '#2c5282', name: 'Azul Pizarra', contrast: '8.1:1' },
  { hex: '#0b5694', name: 'Azul Territorial', contrast: '7.6:1' },
];

export const SECONDARY_COLOR_PRESETS: readonly ColorPreset[] = [
  { hex: '#cf3a3a', name: 'Carmesí Epidemiológico', contrast: '5.8:1' },
  { hex: '#b42629', name: 'Rojo Alerta', contrast: '6.9:1' },
  { hex: '#910515', name: 'Carmín Crítico', contrast: '9.2:1' },
  { hex: '#e53e3e', name: 'Coral Vivo', contrast: '4.9:1' },
  { hex: '#d9480f', name: 'Ámbar Crítico', contrast: '5.2:1' },
];

export const ACCENT_COLOR_PRESETS: readonly ColorPreset[] = [
  { hex: '#0b5694', name: 'Azul Quirúrgico', contrast: '7.4:1' },
  { hex: '#395e9b', name: 'Acero Clínico', contrast: '6.5:1' },
  { hex: '#0f766e', name: 'Verde Salud', contrast: '5.4:1' },
  { hex: '#b45309', name: 'Ámbar Preventivo', contrast: '5.1:1' },
  { hex: '#5c0008', name: 'Borgoña SIVIGILA', contrast: '13.8:1' },
];

export const COLOR_VISION_OPTIONS: readonly ColorVisionOption[] = [
  {
    id: 'normal',
    label: 'Normal',
    badge: 'Normal',
    sampleColors: {
      alert: '#cf3a3a',
      warning: '#d97706',
      safe: '#059669',
      base: '#1a4480',
    },
  },
  {
    id: 'protanopia',
    label: 'Protanopia (rojo)',
    badge: 'Protanopia',
    sampleColors: {
      alert: '#b45309',
      warning: '#eab308',
      safe: '#0284c7',
      base: '#1e3a8a',
    },
  },
  {
    id: 'deuteranopia',
    label: 'Deuteranopia (verde)',
    badge: 'Deuteranopia',
    sampleColors: {
      alert: '#be185d',
      warning: '#d97706',
      safe: '#0d9488',
      base: '#1d4ed8',
    },
  },
  {
    id: 'tritanopia',
    label: 'Tritanopia (azul-amarillo)',
    badge: 'Tritanopia',
    sampleColors: {
      alert: '#dc2626',
      warning: '#ea580c',
      safe: '#0f766e',
      base: '#334155',
    },
  },
  {
    id: 'achromatopsia',
    label: 'Monocromático',
    badge: 'Monocromático',
    sampleColors: {
      alert: '#18181b',
      warning: '#52525b',
      safe: '#71717a',
      base: '#09090b',
    },
  },
];

export const FONT_SCALE_OPTIONS: readonly { readonly px: FontScalePx; readonly label: string }[] = [
  { px: 14, label: 'Compacta' },
  { px: 16, label: 'Estándar' },
  { px: 18, label: 'Aumentada' },
  { px: 20, label: 'Máxima' },
];

export const DEFAULT_APPEARANCE_PREFERENCES: AppearancePreferences = {
  lightingMode: 'light',
  density: 'comfortable',
  primaryColor: '#1a4480',
  secondaryColor: '#cf3a3a',
  accentColor: '#0b5694',
  fontScale: 16,
  colorVision: 'normal',
  contrastRatio: 8.2,
};

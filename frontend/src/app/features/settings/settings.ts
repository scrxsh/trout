import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  closeNativeDialog,
  isBackdropClickOutsideDialog,
  openNativeDialog,
} from '@shared/index';
import {
  ACCENT_COLOR_PRESETS,
  COLOR_VISION_OPTIONS,
  ColorVisionMode,
  FONT_SCALE_OPTIONS,
  InterfaceDensity,
  LightingMode,
  PRIMARY_COLOR_PRESETS,
  SECONDARY_COLOR_PRESETS,
  SettingsSectionId,
} from './data-access/appearance-preferences.model';
import { AppearancePreferencesService } from './data-access/appearance-preferences.service';
import { SettingsModalService } from './data-access/settings-modal.service';
import { SETTINGS_NAV_ITEMS, SettingsNav } from './ui/settings-nav/settings-nav';

interface PlannedSectionMeta {
  readonly id: Exclude<SettingsSectionId, 'appearance'>;
  readonly title: string;
  readonly icon: string;
  readonly capabilities: readonly string[];
}

const PLANNED_SECTIONS: readonly PlannedSectionMeta[] = [
  {
    id: 'surveillance',
    title: 'Vigilancia',
    icon: 'tune',
    capabilities: [
      'Ruta inicial tras iniciar sesión (/inicio, /dashboard, /geo o /alertas).',
      'Estado inicial del Sidebar (recordar, expandido o colapsado).',
      'Frecuencia de actualización automática de indicadores.',
    ],
  },
  {
    id: 'notifications',
    title: 'Notificaciones',
    icon: 'notifications_active',
    capabilities: [
      'Filtros predeterminados en /alertas (Activas o Todas).',
      'Avisos del navegador mediante Web Notifications API.',
      'Control manual de animaciones y alertas críticas.',
    ],
  },
  {
    id: 'geo',
    title: 'Zonas',
    icon: 'map',
    capabilities: [
      'Municipio y sector predeterminado del mapa.',
      'Estilo de mapa sincronizado con modo claro u oscuro.',
      'Capas activas iniciales (Puntos críticos, Sedes, Densidad).',
    ],
  },
  {
    id: 'users',
    title: 'Usuarios y permisos',
    icon: 'manage_accounts',
    capabilities: [
      'Listado de usuarios para rol ADMIN (GET /api/v1/users/all).',
      'Jerarquía de roles (ADMIN > DOCTOR > CITIZEN).',
      'Gestión futura de permisos por usuario.',
    ],
  },
  {
    id: 'security',
    title: 'Seguridad',
    icon: 'verified_user',
    capabilities: [
      'Detalle de sesión JWT activa (correo, rol y expiración).',
      'Exportar / importar preferencias en JSON.',
      'Diagnóstico rápido de conectividad con la API.',
    ],
  },
];

@Component({
  selector: 'app-settings',
  imports: [SettingsNav],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'close()',
  },
})
export class Settings {
  private readonly dialogRef = viewChild<ElementRef<HTMLDialogElement>>('dialogEl');
  protected readonly prefs = inject(AppearancePreferencesService);
  private readonly settingsModal = inject(SettingsModalService);

  constructor() {
    afterNextRender(() => {
      openNativeDialog(this.dialogRef()?.nativeElement);
    });
  }

  protected readonly activeSection = signal<SettingsSectionId>('appearance');

  protected readonly primaryPresets = PRIMARY_COLOR_PRESETS;
  protected readonly secondaryPresets = SECONDARY_COLOR_PRESETS;
  protected readonly accentPresets = ACCENT_COLOR_PRESETS;
  protected readonly fontScaleOptions = FONT_SCALE_OPTIONS;
  protected readonly colorVisionOptions = COLOR_VISION_OPTIONS;

  protected readonly densityOptions: readonly {
    readonly id: InterfaceDensity;
    readonly label: string;
  }[] = [
    { id: 'compact', label: 'Compacta' },
    { id: 'comfortable', label: 'Cómoda' },
    { id: 'spacious', label: 'Amplia' },
  ];

  protected readonly activeSectionLabel = computed(
    () =>
      SETTINGS_NAV_ITEMS.find((item) => item.id === this.activeSection())?.label ?? 'Apariencia',
  );

  protected readonly selectedPrimaryPreset = computed(
    () =>
      this.primaryPresets.find((p) => p.hex === this.prefs.primaryColor()) ??
      this.primaryPresets[0],
  );

  protected readonly selectedSecondaryPreset = computed(
    () =>
      this.secondaryPresets.find((p) => p.hex === this.prefs.secondaryColor()) ??
      this.secondaryPresets[0],
  );

  protected readonly selectedAccentPreset = computed(
    () =>
      this.accentPresets.find((p) => p.hex === this.prefs.accentColor()) ?? this.accentPresets[0],
  );

  protected readonly selectedColorVision = computed(
    () =>
      this.colorVisionOptions.find((opt) => opt.id === this.prefs.colorVision()) ??
      this.colorVisionOptions[0],
  );

  protected readonly plannedSection = computed(
    () => PLANNED_SECTIONS.find((item) => item.id === this.activeSection()) ?? null,
  );

  protected close(): void {
    closeNativeDialog(this.dialogRef()?.nativeElement);
    this.settingsModal.close();
  }

  protected onDialogCancel(event: Event): void {
    event.preventDefault();
    this.close();
  }

  protected onDialogClose(): void {
    if (this.settingsModal.isOpen()) {
      this.settingsModal.close();
    }
  }

  protected onDialogClick(event: MouseEvent): void {
    if (isBackdropClickOutsideDialog(event, this.dialogRef()?.nativeElement)) {
      this.close();
    }
  }

  protected selectLighting(mode: LightingMode): void {
    this.prefs.setLightingMode(mode);
  }

  protected onColorVisionChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value as ColorVisionMode;
    this.prefs.setColorVision(value);
  }

  protected onContrastRangeChange(event: Event): void {
    const value = Number((event.target as HTMLInputElement).value);
    if (!Number.isNaN(value)) {
      this.prefs.setContrastRatio(value);
    }
  }
}

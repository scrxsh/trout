import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { SettingsSectionId } from '../../data-access/appearance-preferences.model';

export interface SettingsNavItem {
  readonly id: SettingsSectionId;
  readonly label: string;
  readonly icon: string;
  readonly group: 'general' | 'security';
}

export const SETTINGS_NAV_ITEMS: readonly SettingsNavItem[] = [
  { id: 'appearance', label: 'Apariencia', icon: 'palette', group: 'general' },
  { id: 'surveillance', label: 'Vigilancia', icon: 'tune', group: 'general' },
  { id: 'notifications', label: 'Notificaciones', icon: 'notifications_active', group: 'general' },
  { id: 'geo', label: 'Zonas', icon: 'map', group: 'general' },
  { id: 'users', label: 'Usuarios y permisos', icon: 'manage_accounts', group: 'security' },
  { id: 'security', label: 'Seguridad', icon: 'verified_user', group: 'security' },
];

@Component({
  selector: 'app-settings-nav',
  imports: [],
  templateUrl: './settings-nav.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SettingsNav {
  readonly activeSection = input.required<SettingsSectionId>();
  readonly sectionChange = output<SettingsSectionId>();

  protected readonly generalItems = SETTINGS_NAV_ITEMS.filter((item) => item.group === 'general');
  protected readonly securityItems = SETTINGS_NAV_ITEMS.filter(
    (item) => item.group === 'security',
  );

  protected selectSection(id: SettingsSectionId): void {
    this.sectionChange.emit(id);
  }
}

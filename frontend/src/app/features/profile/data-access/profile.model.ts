export type ProfileSectionId = 'account' | 'session' | 'shortcuts';

export interface ProfileNavItem {
  readonly id: ProfileSectionId;
  readonly label: string;
  readonly icon: string;
}

export const PROFILE_NAV_ITEMS: readonly ProfileNavItem[] = [
  { id: 'account', label: 'Mi cuenta', icon: 'person' },
  { id: 'session', label: 'Sesión y rol', icon: 'verified_user' },
  { id: 'shortcuts', label: 'Accesos rápidos', icon: 'apps' },
];

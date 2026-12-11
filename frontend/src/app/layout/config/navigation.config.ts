export interface NavItem {
  readonly label: string;
  readonly mobileLabel: string;
  readonly route: string;
  readonly icon: string;
}

export const SIDEBAR_NAV_ITEMS: readonly NavItem[] = [
  { label: 'Inicio', mobileLabel: 'Inicio', route: '/inicio', icon: 'home' },
  { label: 'Dashboard', mobileLabel: 'Panel', route: '/dashboard', icon: 'dashboard' },
  { label: 'Vigilancia', mobileLabel: 'Mapa', route: '/geo', icon: 'map' },
  { label: 'Tendencias', mobileLabel: 'Tendencias', route: '/tendencias', icon: 'trending_up' },
  { label: 'Alertas', mobileLabel: 'Alertas', route: '/alertas', icon: 'emergency_home' },
  { label: 'Feed', mobileLabel: 'Feed', route: '/noticias', icon: 'newsmode' },
  { label: 'Social', mobileLabel: 'Social', route: '/social', icon: 'groups' },
];

const BY_ROUTE = new Map<string, NavItem>(SIDEBAR_NAV_ITEMS.map((item) => [item.route, item]));

function pickNavItems(routes: readonly string[]): readonly NavItem[] {
  return routes
    .map((route) => BY_ROUTE.get(route))
    .filter((item): item is NavItem => item !== undefined);
}

export const PRIMARY_MOBILE_NAV_ITEMS: readonly NavItem[] = pickNavItems([
  '/inicio',
  '/geo',
  '/alertas',
  '/dashboard',
]);

export const SECONDARY_MOBILE_NAV_ITEMS: readonly NavItem[] = pickNavItems([
  '/tendencias',
  '/noticias',
  '/social',
]);

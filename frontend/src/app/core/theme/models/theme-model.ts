export type Theme = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export interface ThemeConfig {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
}

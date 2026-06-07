/**
 * Palette et thèmes (dark + light).
 *
 * Toutes les valeurs sont extraites au plus près des prototypes HTML.
 * On expose deux objets `Theme` (un par mode) avec des tokens SÉMANTIQUES :
 * les composants ne référencent jamais une couleur brute, seulement un token
 * (ex. `theme.surface`, `theme.accent`), ce qui garantit la cohérence dark/light.
 */

/** Couleurs « de marque », communes aux deux thèmes. */
export const Palette = {
  // Accent or
  gold: '#d89c50',
  goldLight: '#e8b565',
  goldDark: '#c2873e',
  // États
  success: '#4ca576',
  successAlt: '#5fa67e',
  danger: '#b85746',
  dangerSoft: '#d97a5b',
  // Mode menstrues (violet)
  menstrues: '#b08dc2',
  menstruesLight: '#c9a6db',
  // Localisation utilisateur (carte)
  userBlue: '#3a84e8',
} as const;

export interface Theme {
  /** 'dark' | 'light' — utile pour adapter la StatusBar et quelques calculs. */
  mode: 'dark' | 'light';

  // Fonds
  background: string;
  /** Variante de fond plus chaude (écrans Réglages / fiche détail). */
  backgroundWarm: string;

  // Surfaces (cartes)
  surface: string;
  surfaceStrong: string;
  surfaceBorder: string;

  // Texte
  text: string;
  textSecondary: string;
  textTertiary: string;
  textMuted: string;

  // Accent or (repris de la palette mais ajustable par thème si besoin)
  accent: string;
  accentLight: string;
  accentDark: string;
  /** Fond doux doré pour les éléments « en cours / sélectionné ». */
  accentSoft: string;
  accentBorder: string;

  // États
  success: string;
  successAlt: string;
  danger: string;
  menstrues: string;
  menstruesLight: string;

  // Barre de navigation flottante (verre dépoli)
  navBackground: string;
  navBorder: string;
  /** Teinte du blur expo-blur : 'dark' | 'light'. */
  navBlurTint: 'dark' | 'light';

  // Divers
  separator: string;
  /** Bordure des cercles « état » (checkboxes des prières). */
  ring: string;
}

/** Thème sombre — fond #0d0e12. */
export const DarkTheme: Theme = {
  mode: 'dark',

  background: '#0d0e12',
  backgroundWarm: '#0d0e12',

  surface: 'rgba(255,255,255,0.04)',
  surfaceStrong: 'rgba(255,255,255,0.06)',
  surfaceBorder: 'rgba(255,255,255,0.07)',

  text: 'rgba(255,255,255,0.95)',
  textSecondary: 'rgba(255,255,255,0.55)',
  textTertiary: 'rgba(255,255,255,0.4)',
  textMuted: 'rgba(255,255,255,0.28)',

  accent: Palette.gold,
  accentLight: Palette.goldLight,
  accentDark: Palette.goldDark,
  accentSoft: 'rgba(216,156,80,0.12)',
  accentBorder: 'rgba(216,156,80,0.25)',

  success: Palette.success,
  successAlt: Palette.successAlt,
  danger: Palette.danger,
  menstrues: Palette.menstrues,
  menstruesLight: Palette.menstruesLight,

  navBackground: 'rgba(30,32,40,0.75)',
  navBorder: 'rgba(255,255,255,0.12)',
  navBlurTint: 'dark',

  separator: 'rgba(255,255,255,0.06)',
  ring: 'rgba(255,255,255,0.18)',
};

/** Thème clair — fond #f7f3ec (crème). */
export const LightTheme: Theme = {
  mode: 'light',

  background: '#f7f3ec',
  backgroundWarm: '#f3ede1',

  surface: 'rgba(255,255,255,0.6)',
  surfaceStrong: 'rgba(255,255,255,0.8)',
  surfaceBorder: 'rgba(60,45,30,0.1)',

  text: '#2a2118',
  textSecondary: 'rgba(60,45,30,0.6)',
  textTertiary: 'rgba(60,45,30,0.5)',
  textMuted: 'rgba(60,45,30,0.4)',

  accent: Palette.gold,
  accentLight: Palette.goldLight,
  accentDark: Palette.goldDark,
  accentSoft: 'rgba(216,156,80,0.16)',
  accentBorder: 'rgba(216,156,80,0.4)',

  success: Palette.success,
  successAlt: Palette.successAlt,
  danger: Palette.danger,
  menstrues: Palette.menstrues,
  menstruesLight: Palette.menstruesLight,

  navBackground: 'rgba(255,248,238,0.6)',
  navBorder: 'rgba(255,255,255,0.6)',
  navBlurTint: 'light',

  separator: 'rgba(60,45,30,0.08)',
  ring: 'rgba(60,45,30,0.2)',
};

export const Themes = { dark: DarkTheme, light: LightTheme } as const;
export type ThemeName = keyof typeof Themes;

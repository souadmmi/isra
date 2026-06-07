/**
 * Espacements, rayons et constantes de mise en page.
 * Valeurs extraites des prototypes (cartes en 14-18px de rayon, paddings 12-22px…).
 */

/** Échelle d'espacement (en points). */
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

/** Rayons d'arrondi. */
export const Radius = {
  sm: 8,
  md: 12,
  lg: 14,
  xl: 16,
  xxl: 18,
  pill: 100,
  round: 999,
} as const;

/**
 * Hauteur réservée en bas de chaque écran pour ne pas passer sous la barre
 * de navigation flottante (pilule + safe area). Les écrans ajoutent leur
 * propre `paddingBottom` à partir de cette valeur.
 */
export const BottomNavHeight = 64;
export const BottomNavInset = BottomNavHeight + 24;

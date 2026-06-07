/**
 * Polices de l'application.
 *
 * - Amiri  : textes arabes (noms des prières en grand) + phrases contextuelles en italique.
 * - Outfit : toute la typographie latine (du Thin 100 au SemiBold 600).
 *
 * Les clés correspondent EXACTEMENT aux noms exportés par @expo-google-fonts,
 * ce qui permet de charger l'objet tel quel dans `useFonts` (voir useAppFonts).
 */
import {
  Amiri_400Regular,
  Amiri_400Regular_Italic,
  Amiri_700Bold,
} from '@expo-google-fonts/amiri';
import {
  Outfit_100Thin,
  Outfit_200ExtraLight,
  Outfit_300Light,
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
} from '@expo-google-fonts/outfit';

/** Carte des fichiers de police à passer à `useFonts`. */
export const FontAssets = {
  Amiri_400Regular,
  Amiri_400Regular_Italic,
  Amiri_700Bold,
  Outfit_100Thin,
  Outfit_200ExtraLight,
  Outfit_300Light,
  Outfit_400Regular,
  Outfit_500Medium,
  Outfit_600SemiBold,
};

/**
 * Noms de familles à utiliser dans `fontFamily`.
 * On centralise ici pour ne jamais écrire une chaîne magique dans les composants.
 */
export const Font = {
  // Latin — Outfit
  thin: 'Outfit_100Thin',
  extraLight: 'Outfit_200ExtraLight',
  light: 'Outfit_300Light',
  regular: 'Outfit_400Regular',
  medium: 'Outfit_500Medium',
  semibold: 'Outfit_600SemiBold',
  // Arabe — Amiri
  arabic: 'Amiri_400Regular',
  arabicBold: 'Amiri_700Bold',
  // Serif italique (phrases contextuelles façon Cormorant) — Amiri italic
  serifItalic: 'Amiri_400Regular_Italic',
} as const;

export type FontKey = keyof typeof Font;

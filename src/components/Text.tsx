/**
 * Texte thématisé. Encapsule la police Outfit/Amiri + la couleur du thème
 * pour ne jamais écrire `fontFamily`/`color` à la main dans les écrans.
 *
 * Les variantes couvrent les rôles récurrents des prototypes. La couleur peut
 * être surchargée via la prop `color` (utile sur les ambiances en surimpression).
 */
import { Text as RNText, type TextProps as RNTextProps, type TextStyle } from 'react-native';

import { Font } from '@/theme/fonts';
import { useTheme } from '@/theme/useTheme';

export type TextVariant =
  | 'title' // titres d'écran (Outfit Light, grand)
  | 'heading' // sous-titres de section
  | 'body'
  | 'bodyStrong'
  | 'label' // étiquettes MAJUSCULES espacées
  | 'caption'
  | 'arabic' // nom arabe (Amiri Bold)
  | 'arabicLight'
  | 'serifItalic'; // phrase contextuelle (Amiri italic)

interface TextProps extends RNTextProps {
  variant?: TextVariant;
  /** 'primary' (défaut) | 'secondary' | 'tertiary' | 'accent' | une couleur libre. */
  color?: 'primary' | 'secondary' | 'tertiary' | 'accent' | (string & {});
}

const VARIANTS: Record<TextVariant, TextStyle> = {
  title: { fontFamily: Font.light, fontSize: 22, letterSpacing: -0.5 },
  heading: { fontFamily: Font.medium, fontSize: 16 },
  body: { fontFamily: Font.regular, fontSize: 14 },
  bodyStrong: { fontFamily: Font.medium, fontSize: 14 },
  label: {
    fontFamily: Font.medium,
    fontSize: 11,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  caption: { fontFamily: Font.regular, fontSize: 11 },
  arabic: { fontFamily: Font.arabicBold, fontSize: 18 },
  arabicLight: { fontFamily: Font.arabic, fontSize: 14 },
  serifItalic: { fontFamily: Font.serifItalic, fontSize: 14 },
};

export function Text({ variant = 'body', color = 'primary', style, ...rest }: TextProps) {
  const theme = useTheme();

  const resolvedColor =
    color === 'primary'
      ? theme.text
      : color === 'secondary'
        ? theme.textSecondary
        : color === 'tertiary'
          ? theme.textTertiary
          : color === 'accent'
            ? theme.accent
            : color;

  return <RNText style={[VARIANTS[variant], { color: resolvedColor }, style]} {...rest} />;
}

/**
 * Bouton réutilisable.
 *
 * - `primary`   : dégradé or (#d89c50 → #c2873e), texte blanc, ombre dorée.
 * - `secondary` : surface translucide bordée.
 * - `ghost`     : contour seul (boutons « J'ai déjà prié », etc.).
 *
 * Le bouton primaire utilise expo-linear-gradient conformément aux prototypes.
 */
import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Pressable, StyleSheet, View, type ViewStyle } from 'react-native';

import { Font } from '@/theme/fonts';
import { Radius, Spacing } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';
import { Text } from './Text';

type Variant = 'primary' | 'secondary' | 'ghost';

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  /** Couleur du texte (override, utile sur ambiances). */
  textColor?: string;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  loading,
  style,
  textColor,
}: ButtonProps) {
  const theme = useTheme();
  const isPrimary = variant === 'primary';

  const content = (
    <View style={styles.inner}>
      {loading ? (
        <ActivityIndicator color={isPrimary ? '#fff' : theme.accent} />
      ) : (
        <Text
          style={[styles.label, { color: textColor ?? (isPrimary ? '#fff' : theme.text) }]}>
          {label}
        </Text>
      )}
    </View>
  );

  return (
    <Pressable
      onPress={disabled || loading ? undefined : onPress}
      style={({ pressed }) => [{ opacity: pressed || disabled ? 0.75 : 1 }, style]}>
      {isPrimary ? (
        <LinearGradient
          colors={[theme.accent, theme.accentDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.base, styles.primaryShadow]}>
          {content}
        </LinearGradient>
      ) : (
        <View
          style={[
            styles.base,
            {
              backgroundColor: variant === 'secondary' ? theme.surface : 'transparent',
              borderColor: variant === 'ghost' ? theme.surfaceBorder : theme.surfaceBorder,
              borderWidth: 1,
            },
          ]}>
          {content}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: Radius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryShadow: {
    shadowColor: '#d89c50',
    shadowOpacity: 0.35,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  inner: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  label: { fontFamily: Font.semibold, fontSize: 14 },
});

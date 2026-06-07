/**
 * Carte de base : surface translucide + bordure fine, arrondi 18px.
 * Reprend le style récurrent des prototypes (`.card`, `.score-chip`, etc.).
 */
import { View, type ViewProps } from 'react-native';

import { Radius, Spacing } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';

interface CardProps extends ViewProps {
  /** Surface plus marquée (ex. carte active). */
  strong?: boolean;
  padded?: boolean;
}

export function Card({ strong, padded = true, style, children, ...rest }: CardProps) {
  const theme = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: strong ? theme.surfaceStrong : theme.surface,
          borderColor: theme.surfaceBorder,
          borderWidth: 1,
          borderRadius: Radius.xxl,
          padding: padded ? Spacing.lg : 0,
        },
        style,
      ]}
      {...rest}>
      {children}
    </View>
  );
}

/**
 * Petite icône carrée représentant l'ambiance d'une prière (dégradé vertical).
 * Utilisée dans les listes de l'accueil et du tracker.
 */
import { LinearGradient } from 'expo-linear-gradient';
import { type StyleProp, type ViewStyle } from 'react-native';

import { PRAYERS, type PrayerKey } from '@/theme/prayers';

interface PrayerIconProps {
  prayer: PrayerKey;
  size?: number;
  radius?: number;
  style?: StyleProp<ViewStyle>;
}

export function PrayerIcon({ prayer, size = 32, radius = 10, style }: PrayerIconProps) {
  const { iconGradient } = PRAYERS[prayer];
  return (
    <LinearGradient
      colors={iconGradient.colors as [string, string, ...string[]]}
      locations={iconGradient.locations as [number, number, ...number[]]}
      start={{ x: 0.5, y: 0 }}
      end={{ x: 0.5, y: 1 }}
      style={[{ width: size, height: size, borderRadius: radius }, style]}
    />
  );
}

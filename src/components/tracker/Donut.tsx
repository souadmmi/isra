/** Donut de complétion (anneau de progression + % au centre). */
import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Text } from '@/components/Text';
import { Font } from '@/theme/fonts';
import { useTheme } from '@/theme/useTheme';

export function Donut({ pct, size = 92, label = 'complétion' }: { pct: number; size?: number; label?: string }) {
  const theme = useTheme();
  const r = 42;
  const c = 2 * Math.PI * r;
  const dash = (Math.max(0, Math.min(100, pct)) / 100) * c;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Circle cx="50" cy="50" r={r} fill="none" stroke={theme.surfaceBorder} strokeWidth={6} />
        <Circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={theme.accent}
          strokeWidth={6}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
          transform="rotate(-90 50 50)"
        />
      </Svg>
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontFamily: Font.extraLight, fontSize: 22, letterSpacing: -1 }} color="accent">
          {pct}%
        </Text>
        <Text style={{ fontFamily: Font.medium, fontSize: 7.5, letterSpacing: 0.5, textTransform: 'uppercase', marginTop: 2 }} color="tertiary">
          {label}
        </Text>
      </View>
    </View>
  );
}

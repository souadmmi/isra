/** Rangée de points de série (vue Semaine) — vert/rouge/or/violet, reliés. */
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import { Palette } from '@/theme/colors';
import { useTheme } from '@/theme/useTheme';
import type { WeekDay } from '@/services/tracker/tracker';

type Kind = 'success' | 'fail' | 'today' | 'pause' | 'future';

function kindOf(dot: WeekDay['dot']): Kind {
  if (dot === 'full') return 'success';
  if (dot === 'today') return 'today';
  if (dot === 'pause') return 'pause';
  if (dot === 'future') return 'future';
  return 'fail';
}

const active = (k: Kind) => k === 'success' || k === 'today';

export function StreakDots({ days }: { days: WeekDay[] }) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      {days.map((d, i) => {
        const k = kindOf(d.dot);
        const prev = days[i - 1] ? kindOf(days[i - 1].dot) : null;
        const next = days[i + 1] ? kindOf(days[i + 1].dot) : null;
        const connectPrev = prev && active(prev) && active(k);
        const connectNext = next && active(k) && active(next);
        return (
          <View key={i} style={styles.day}>
            <View style={styles.zone}>
              {connectPrev && <View style={[styles.line, { right: '50%', width: '50%' }]} />}
              {connectNext && <View style={[styles.line, { left: '50%', width: '100%' }]} />}
              {k === 'today' && <View style={styles.todayRing} />}
              <View style={dotStyle(k, theme.accent)} />
            </View>
            <Text
              style={styles.label}
              color={k === 'today' ? 'accent' : k === 'pause' ? Palette.menstruesLight : 'tertiary'}>
              {d.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

function dotStyle(k: Kind, accent: string) {
  const base = { borderRadius: 999, zIndex: 2 } as const;
  if (k === 'success') return { ...base, width: 7, height: 7, backgroundColor: Palette.successAlt };
  if (k === 'fail') return { ...base, width: 7, height: 7, backgroundColor: Palette.danger };
  if (k === 'pause') return { ...base, width: 7, height: 7, backgroundColor: Palette.menstrues, opacity: 0.6 };
  if (k === 'future') return { ...base, width: 4, height: 4, backgroundColor: 'rgba(150,150,150,0.4)' };
  return { ...base, width: 9, height: 9, backgroundColor: accent };
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', height: 36, paddingHorizontal: 6 },
  day: { flex: 1, alignItems: 'center', gap: 7 },
  zone: { height: 10, width: '100%', alignItems: 'center', justifyContent: 'center' },
  line: { position: 'absolute', top: 4.5, height: 1.5, backgroundColor: 'rgba(95,166,126,0.6)', zIndex: 1 },
  todayRing: { position: 'absolute', width: 15, height: 15, borderRadius: 8, backgroundColor: 'rgba(216,156,80,0.22)' },
  label: { fontSize: 10, letterSpacing: 0.8, textTransform: 'uppercase' },
});

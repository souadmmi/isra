/** Retard moyen par prière : barres colorées (vert/or/rouge). Vues Sem. + Mois. */
import { StyleSheet, View } from 'react-native';

import { PrayerIcon } from '@/components/PrayerIcon';
import { Text } from '@/components/Text';
import { Card } from '@/components/Card';
import { formatDelay } from '@/services/tracker/tracker';
import { Palette } from '@/theme/colors';
import { PRAYER_ORDER, PRAYERS, type PrayerKey } from '@/theme/prayers';
import { useTheme } from '@/theme/useTheme';

function tone(min: number): { color: string; bar: [string, string] } {
  if (min <= 15) return { color: Palette.successAlt, bar: ['#4ca576', '#5fa67e'] };
  if (min <= 45) return { color: '#e0a55c', bar: ['#d89c50', '#e0a55c'] };
  return { color: Palette.dangerSoft, bar: ['#b85746', '#d97a5b'] };
}

export function DelayBars({ data }: { data: Record<PrayerKey, number | null> }) {
  const theme = useTheme();
  return (
    <Card padded={false} style={{ padding: 14, gap: 12 }}>
      {PRAYER_ORDER.map((key) => {
        const min = data[key];
        const has = min != null;
        const t = tone(min ?? 0);
        const width = has ? Math.min(100, (Math.abs(min!) / 90) * 100) : 0;
        return (
          <View key={key} style={styles.row}>
            <PrayerIcon prayer={key} size={24} radius={7} />
            <Text variant="bodyStrong" style={styles.name}>
              {PRAYERS[key].name}
            </Text>
            <View style={[styles.track, { backgroundColor: theme.surfaceBorder }]}>
              {has && <View style={[styles.bar, { width: `${width}%`, backgroundColor: t.bar[1] }]} />}
            </View>
            <Text style={[styles.value, { color: has ? t.color : theme.textTertiary }]}>
              {has ? formatDelay(min) : '—'}
            </Text>
          </View>
        );
      })}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  name: { width: 56, fontSize: 12 },
  track: { flex: 1, height: 4, borderRadius: 2, overflow: 'hidden' },
  bar: { height: '100%', borderRadius: 2 },
  value: { width: 56, textAlign: 'right', fontSize: 12, fontWeight: '500' },
});

/**
 * Heatmap 5 prières × 7 jours (vue Semaine). Cellules cliquables : bascule vers
 * la vue Jour avec la prière surlignée.
 */
import { Pressable, StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import { Radius } from '@/theme/layout';
import { PRAYER_ORDER, type PrayerKey } from '@/theme/prayers';
import { Palette } from '@/theme/colors';
import { useTheme } from '@/theme/useTheme';
import type { HeatState, WeekDay } from '@/services/tracker/tracker';

const ROW_LABEL: Record<PrayerKey, string> = {
  fajr: 'Fajr',
  dhuhr: 'Dhuhr',
  asr: 'Asr',
  maghrib: 'Magh.',
  isha: 'Isha',
};

function Dot({ state, isToday }: { state: HeatState; isToday: boolean }) {
  const theme = useTheme();
  if (state === 'pending') {
    return <View style={[styles.ring, { borderColor: theme.ring }]} />;
  }
  const color =
    state === 'done' ? '#0f4d2b' : state === 'missed' ? '#920000' : Palette.menstrues;
  return (
    <View
      style={[
        styles.dot,
        { backgroundColor: color, opacity: state === 'pause' ? 0.55 : 1 },
        isToday && state !== 'pause' && { borderWidth: 2, borderColor: 'rgba(255,255,255,0.25)' },
      ]}
    />
  );
}

interface HeatmapProps {
  days: WeekDay[];
  onSelectCell: (day: WeekDay, prayer: PrayerKey) => void;
}

export function Heatmap({ days, onSelectCell }: HeatmapProps) {
  const theme = useTheme();
  return (
    <View style={[styles.wrap, { backgroundColor: theme.surface, borderColor: theme.surfaceBorder }]}>
      {/* Entête jours */}
      <View style={[styles.headRow, { borderColor: theme.separator }]}>
        <View style={styles.nameCol} />
        {days.map((d, i) => (
          <Text key={i} style={styles.headLabel} color={d.isToday ? 'accent' : 'tertiary'}>
            {d.label}
          </Text>
        ))}
      </View>

      {/* Lignes par prière */}
      {PRAYER_ORDER.map((p, ri) => (
        <View key={p} style={[styles.row, ri > 0 && { borderTopWidth: 1, borderTopColor: theme.separator }]}>
          <Text style={[styles.nameCol, styles.rowName]} color="secondary">
            {ROW_LABEL[p]}
          </Text>
          {days.map((d, i) => (
            <Pressable key={i} style={styles.cell} onPress={() => onSelectCell(d, p)}>
              <Dot state={d.heat[p]} isToday={d.isToday} />
            </Pressable>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderWidth: 1, borderRadius: Radius.xl, overflow: 'hidden' },
  headRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 10, paddingBottom: 8, borderBottomWidth: 1 },
  nameCol: { width: 44 },
  rowName: { fontSize: 10 },
  headLabel: { flex: 1, textAlign: 'center', fontSize: 9, letterSpacing: 1, textTransform: 'uppercase' },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 7 },
  cell: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 4 },
  dot: { width: 9, height: 9, borderRadius: 5 },
  ring: { width: 8, height: 8, borderRadius: 4, borderWidth: 1.5 },
});

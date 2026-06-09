/**
 * Calendrier mensuel avec cercles à 5 secteurs (un par prière, coloré si faite).
 * Reproduit le `calendar-card` du prototype tracker (vue Mois).
 */
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Text } from '@/components/Text';
import { Card } from '@/components/Card';
import { Icon } from '@/components/Icon';
import { Palette } from '@/theme/colors';
import { Radius } from '@/theme/layout';
import { PRAYER_ORDER, type PrayerKey } from '@/theme/prayers';
import { useResolvedThemeName, useTheme } from '@/theme/useTheme';
import type { MonthDay, MonthSummary } from '@/services/tracker/tracker';

// Couleurs des secteurs (depuis le prototype).
const SECTOR_COLORS: Record<PrayerKey, string> = {
  fajr: '#6b3a8a',
  dhuhr: '#4a9ed4',
  asr: '#d4a05a',
  maghrib: '#b8281c',
  isha: '#2a2f5a',
};

/** Chemin d'un secteur (1/5 du disque), précalculé. */
function sectorPath(index: number): string {
  const cx = 12, cy = 12, r = 9.5;
  const sa = ((-90 + index * 72) * Math.PI) / 180;
  const ea = ((-90 + (index + 1) * 72) * Math.PI) / 180;
  const x1 = (cx + r * Math.cos(sa)).toFixed(2);
  const y1 = (cy + r * Math.sin(sa)).toFixed(2);
  const x2 = (cx + r * Math.cos(ea)).toFixed(2);
  const y2 = (cy + r * Math.sin(ea)).toFixed(2);
  return `M ${cx},${cy} L ${x1},${y1} A ${r},${r} 0 0,1 ${x2},${y2} Z`;
}
const SECTOR_PATHS = [0, 1, 2, 3, 4].map(sectorPath);

const WEEKDAYS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

function DayCircle({ day, ringColor, ishaColor }: { day: MonthDay; ringColor: string; ishaColor: string }) {
  return (
    <Svg width="100%" height="100%" viewBox="0 0 24 24" style={StyleSheet.absoluteFill}>
      <Circle cx="12" cy="12" r="9.5" fill="none" stroke={ringColor} strokeWidth={0.6} />
      {PRAYER_ORDER.map((key, i) => {
        if (day.isPause) {
          return <Path key={key} d={SECTOR_PATHS[i]} fill={Palette.menstrues} opacity={0.4} />;
        }
        if (!day.doneByPrayer[key]) return null;
        const fill = key === 'isha' ? ishaColor : SECTOR_COLORS[key];
        return <Path key={key} d={SECTOR_PATHS[i]} fill={fill} />;
      })}
    </Svg>
  );
}

interface CalendarMonthProps {
  month: MonthSummary;
  onPrev: () => void;
  onNext: () => void;
  onSelectDay?: (day: MonthDay) => void;
}

export function CalendarMonth({ month, onPrev, onNext, onSelectDay }: CalendarMonthProps) {
  const theme = useTheme();
  const themeName = useResolvedThemeName();
  const ringColor = theme.surfaceBorder;
  const ishaColor = themeName === 'dark' ? '#2a2f5a' : '#1a1f3a';

  return (
    <Card padded={false} style={{ padding: 16 }}>
      {/* Entête mois + navigation */}
      <View style={styles.header}>
        <Text variant="heading" style={{ fontStyle: 'italic' }}>
          {month.monthLabel}
        </Text>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <Pressable onPress={onPrev} style={styles.navBtn} hitSlop={8}>
            <Icon name="chevron-left" size={16} color={theme.textSecondary} />
          </Pressable>
          <Pressable onPress={onNext} style={styles.navBtn} hitSlop={8}>
            <Icon name="chevron-right" size={16} color={theme.textSecondary} />
          </Pressable>
        </View>
      </View>

      {/* Jours de la semaine */}
      <View style={styles.weekdays}>
        {WEEKDAYS.map((w, i) => (
          <Text key={i} style={styles.weekday} color="tertiary">
            {w}
          </Text>
        ))}
      </View>

      {/* Grille */}
      <View style={{ gap: 6 }}>
        {month.weeks.map((week, wi) => (
          <View key={wi} style={styles.week}>
            {week.map((day, di) => {
              if (!day) return <View key={di} style={styles.cell} />;
              return (
                <Pressable
                  key={di}
                  style={[styles.cell, day.isToday && { backgroundColor: theme.accentSoft, borderRadius: 8 }]}
                  onPress={() => onSelectDay?.(day)}>
                  {!day.isFuture && <DayCircle day={day} ringColor={ringColor} ishaColor={ishaColor} />}
                  <Text
                    style={[styles.num, day.isFuture && { opacity: 0.3 }]}
                    color={day.isToday ? 'accent' : day.isPause ? Palette.menstruesLight : 'primary'}>
                    {day.dayNum}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}
      </View>

      {/* Pied : total */}
      <View style={[styles.footer, { borderTopColor: theme.separator }]}>
        <Text variant="caption" color="secondary">
          <Text variant="caption" color="accent" style={{ fontWeight: '600' }}>
            {month.doneTotal}
          </Text>{' '}
          / {month.eligibleTotal} ce mois-ci
        </Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  navBtn: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  weekdays: { flexDirection: 'row', marginBottom: 8 },
  weekday: { flex: 1, textAlign: 'center', fontSize: 9, letterSpacing: 0.5, textTransform: 'uppercase' },
  week: { flexDirection: 'row', gap: 4 },
  cell: { flex: 1, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  num: { fontSize: 9, fontWeight: '500' },
  footer: { marginTop: 14, paddingTop: 12, borderTopWidth: 1 },
});

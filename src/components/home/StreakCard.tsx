/**
 * Carte « série hebdomadaire » : nombre de jours d'affilée + points par jour
 * (vert = réussi, rouge = manqué, or = aujourd'hui) reliés par un trait quand
 * les jours réussis se suivent. Reproduit la `streak-card` du prototype `home`.
 */
import { StyleSheet, View } from 'react-native';

import { Text } from '@/components/Text';
import { Font } from '@/theme/fonts';
import { Palette } from '@/theme/colors';
import { Radius } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';

export type StreakDayState = 'success' | 'fail' | 'today' | 'future' | 'pause';

export interface StreakDay {
  label: string;
  state: StreakDayState;
}

export interface WeekStreak {
  days: StreakDay[];
  streak: number;
}

const LINE_TOP = 6; // centre vertical de la zone des points

function isActive(state: StreakDay['state']) {
  return state === 'success' || state === 'today';
}

export function StreakCard({ week }: { week: WeekStreak }) {
  const theme = useTheme();

  return (
    <View
      style={[
        styles.card,
        { backgroundColor: theme.accentSoft, borderColor: theme.accentBorder },
      ]}>
      {/* Entête : nombre + étiquette */}
      <View style={styles.top}>
        <View style={styles.headline}>
          <Text style={styles.number}>{week.streak}</Text>
          <Text style={[styles.unit, { color: theme.textSecondary }]}>jours d'affilée</Text>
        </View>
        <View style={[styles.tag, { borderColor: theme.accentBorder }]}>
          <Text style={styles.tagText}>Cette semaine</Text>
        </View>
      </View>

      {/* Points par jour */}
      <View style={styles.days}>
        {week.days.map((day, i) => {
          const prev = week.days[i - 1];
          const nextDay = week.days[i + 1];
          const connectFromPrev = !!prev && isActive(prev.state) && isActive(day.state);
          const connectNext = !!nextDay && isActive(day.state) && isActive(nextDay.state);

          return (
            <View key={i} style={styles.day}>
              <View style={styles.dotZone}>
                {connectFromPrev && (
                  <View style={[styles.line, { right: '50%', width: '50%' }]} />
                )}
                {connectNext && <View style={[styles.line, { left: '50%', width: '100%' }]} />}
                {day.state === 'today' && <View style={styles.todayRing} />}
                <View style={dotStyle(day.state, theme.accent)} />
              </View>
              <Text
                style={[
                  styles.dayLabel,
                  {
                    color:
                      day.state === 'today'
                        ? theme.accent
                        : theme.textTertiary,
                  },
                ]}>
                {day.label}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function dotStyle(state: StreakDay['state'], accent: string) {
  const base = { borderRadius: 999, zIndex: 2 } as const;
  switch (state) {
    case 'success':
      return { ...base, width: 5, height: 5, backgroundColor: Palette.successAlt };
    case 'fail':
      return { ...base, width: 5, height: 5, backgroundColor: Palette.danger };
    case 'today':
      return { ...base, width: 6, height: 6, backgroundColor: accent };
    default:
      return { ...base, width: 3, height: 3, backgroundColor: 'rgba(150,150,150,0.4)' };
  }
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: Radius.xl, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 12 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 10 },
  headline: { flexDirection: 'row', alignItems: 'baseline', gap: 7 },
  number: { fontFamily: Font.extraLight, fontSize: 26, color: '#d89c50', letterSpacing: -1 },
  unit: { fontFamily: Font.regular, fontSize: 11 },
  tag: {
    borderWidth: 1,
    borderRadius: 100,
    paddingHorizontal: 9,
    paddingVertical: 4,
    backgroundColor: 'rgba(216,156,80,0.15)',
  },
  tagText: {
    fontFamily: Font.medium,
    fontSize: 9,
    letterSpacing: 1.8,
    textTransform: 'uppercase',
    color: '#d89c50',
  },
  days: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 4 },
  day: { flex: 1, alignItems: 'center', gap: 7 },
  dotZone: { height: 12, width: '100%', alignItems: 'center', justifyContent: 'center' },
  line: {
    position: 'absolute',
    top: LINE_TOP,
    height: 1,
    backgroundColor: 'rgba(95,166,126,0.55)',
    zIndex: 1,
  },
  todayRing: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: 'rgba(216,156,80,0.18)',
  },
  dayLabel: { fontFamily: Font.regular, fontSize: 9, letterSpacing: 0.8, textTransform: 'uppercase' },
});

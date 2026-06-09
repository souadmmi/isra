/**
 * Vue Mois : intro, calendrier à secteurs, « en un coup d'œil », retard moyen
 * par prière, prières accomplies (%), conseils, pied de série.
 */
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/Card';
import { PrayerIcon } from '@/components/PrayerIcon';
import { Text } from '@/components/Text';
import { formatDelay, weakestPrayer, type MonthDay, type MonthSummary } from '@/services/tracker/tracker';
import { Font } from '@/theme/fonts';
import { Spacing } from '@/theme/layout';
import { PRAYER_ORDER, PRAYERS } from '@/theme/prayers';
import { useTheme } from '@/theme/useTheme';
import { CalendarMonth } from './CalendarMonth';
import { Glance, type GlanceItem } from './Glance';
import { PauseNote } from './DayView';
import { Tips, type Tip } from './Tips';

interface MonthViewProps {
  month: MonthSummary;
  pauseActive: boolean;
  tips: Tip[];
  onPrev: () => void;
  onNext: () => void;
  onSelectDay?: (d: MonthDay) => void;
}

export function MonthView({ month, pauseActive, tips, onPrev, onNext, onSelectDay }: MonthViewProps) {
  const theme = useTheme();
  const weakest = weakestPrayer(month.perPrayerPct);

  const glance: GlanceItem[] = [
    { value: String(month.perfectDays), label: 'Jours parfaits', sub: 'ce mois' },
    { value: String(month.streak), label: 'Streak actuel', sub: `record : ${month.record} jours` },
    { value: `${month.completionPct}%`, label: 'Complétion', sub: 'ce mois' },
    { value: PRAYERS[weakest].name, label: 'Point faible', sub: `${month.perPrayerPct[weakest]}% accomplie`, isText: true },
  ];

  return (
    <View style={{ gap: Spacing.lg }}>
      {/* Intro */}
      <View style={{ paddingHorizontal: 4 }}>
        <Text variant="title" style={{ fontFamily: Font.light, fontStyle: 'italic', fontSize: 22 }}>
          Ma pratique
        </Text>
        <Text variant="caption" color="secondary">
          {pauseActive ? 'Les jours en pause sont préservés' : 'Que cette régularité dure'}
        </Text>
      </View>

      <CalendarMonth month={month} onPrev={onPrev} onNext={onNext} onSelectDay={onSelectDay} />

      {/* En un coup d'œil */}
      <View style={{ gap: Spacing.md }}>
        <Text variant="label" color="tertiary" style={{ marginLeft: 4 }}>
          En un coup d'œil
        </Text>
        <Glance items={glance} />
      </View>

      {/* Retard moyen après l'adhan */}
      <View style={{ gap: Spacing.md }}>
        <Text variant="label" color="tertiary" style={{ marginLeft: 4 }}>
          Retard moyen après l'adhan · ce mois
        </Text>
        <Card style={{ gap: 10 }}>
          {PRAYER_ORDER.map((key) => (
            <View key={key} style={styles.timeRow}>
              <PrayerIcon prayer={key} size={14} radius={4} />
              <Text variant="caption" color="secondary" style={{ flex: 1 }}>
                {PRAYERS[key].name}
              </Text>
              <Text variant="bodyStrong" style={{ fontSize: 11 }}>
                {formatDelay(month.perPrayerAvgDelay[key])}
              </Text>
            </View>
          ))}
        </Card>
      </View>

      {/* Prières accomplies (%) */}
      <View style={{ gap: Spacing.md }}>
        <Text variant="label" color="tertiary" style={{ marginLeft: 4 }}>
          Prières accomplies · ce mois
        </Text>
        <Card style={{ gap: 12 }}>
          {PRAYER_ORDER.map((key) => {
            const pct = month.perPrayerPct[key];
            const grad = PRAYERS[key].iconGradient.colors;
            return (
              <View key={key} style={styles.pstatRow}>
                <PrayerIcon prayer={key} size={22} radius={7} />
                <View style={{ flex: 1, gap: 5 }}>
                  <Text variant="bodyStrong" style={{ fontSize: 12 }}>
                    {PRAYERS[key].name}{' '}
                    <Text variant="arabicLight" color="tertiary">
                      {PRAYERS[key].arabic}
                    </Text>
                  </Text>
                  <View style={[styles.track, { backgroundColor: theme.surfaceBorder }]}>
                    <LinearGradient
                      colors={[grad[0], grad[grad.length - 1]] as [string, string]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={[styles.bar, { width: `${pct}%` }]}
                    />
                  </View>
                </View>
                <Text style={{ fontFamily: Font.extraLight, fontSize: 16, width: 38, textAlign: 'right' }}>
                  {pct}
                  <Text variant="caption" color="tertiary">
                    %
                  </Text>
                </Text>
              </View>
            );
          })}
        </Card>
      </View>

      {pauseActive && (
        <PauseNote text="Les jours marqués comme période sont exclus du calcul de complétion — sans casser ta série." />
      )}

      <Tips tips={tips} />

      {/* Pied de série */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 8 }}>
        <View style={{ flex: 1, height: 1, backgroundColor: theme.separator }} />
        <Text variant="caption" color="tertiary">
          Streak <Text variant="bodyStrong" style={{ fontSize: 11 }}>{month.streak} j</Text> · meilleur{' '}
          <Text variant="bodyStrong" style={{ fontSize: 11 }}>{month.record} j</Text>
        </Text>
        <View style={{ flex: 1, height: 1, backgroundColor: theme.separator }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  pstatRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  bar: { height: '100%', borderRadius: 2 },
});

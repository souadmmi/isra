/**
 * Vue Semaine : carte série (record / gelé), donut de complétion, « en un coup
 * d'œil », heatmap cliquable, retard par prière, conseils.
 */
import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/Card';
import { Text } from '@/components/Text';
import { formatDelay, type WeekDay, type WeekSummary } from '@/services/tracker/tracker';
import { Palette } from '@/theme/colors';
import { Font } from '@/theme/fonts';
import { Radius, Spacing } from '@/theme/layout';
import { PRAYER_ORDER, PRAYERS, type PrayerKey } from '@/theme/prayers';
import { useTheme } from '@/theme/useTheme';
import { DelayBars } from './DelayBars';
import { Donut } from './Donut';
import { Glance, type GlanceItem } from './Glance';
import { Heatmap } from './Heatmap';
import { PauseNote } from './DayView';
import { StreakDots } from './StreakDots';
import { Tips, type Tip } from './Tips';

interface WeekViewProps {
  week: WeekSummary;
  pauseActive: boolean;
  tips: Tip[];
  onSelectCell: (day: WeekDay, prayer: PrayerKey) => void;
}

export function WeekView({ week, pauseActive, tips, onSelectCell }: WeekViewProps) {
  const theme = useTheme();

  // Prière la plus faible (la moins accomplie cette semaine).
  const donePer: Record<PrayerKey, number> = { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };
  week.days.forEach((d) => PRAYER_ORDER.forEach((k) => { if (d.heat[k] === 'done') donePer[k]++; }));
  const weakest = PRAYER_ORDER.reduce((m, k) => (donePer[k] < donePer[m] ? k : m), 'fajr' as PrayerKey);

  const glance: GlanceItem[] = pauseActive
    ? [
        { value: String(7 - week.pauseCount), label: 'Jours suivis', sub: 'hors pause' },
        { value: String(week.pauseCount), label: 'Jours en pause', sub: 'cette semaine' },
        { value: String(week.streak), label: 'Série gelée', sub: `record : ${week.record} j` },
        { value: `${week.perfectDays}`, label: 'Jours parfaits', sub: 'hors pause' },
      ]
    : [
        { value: `${week.perfectDays}`, label: 'Jours parfaits', sub: 'cette sem. · 7 jours' },
        { value: String(week.streak), label: 'Streak actuel', sub: `record : ${week.record} jours` },
        { value: formatDelay(week.avgDelayMin), label: 'Retard moyen', sub: 'prières effectuées' },
        { value: PRAYERS[weakest].name, label: 'Point faible', sub: `accomplie ${donePer[weakest]} fois`, isText: true },
      ];

  return (
    <View style={{ gap: Spacing.lg }}>
      {/* Carte série */}
      <Card style={{ backgroundColor: theme.accentSoft, borderColor: theme.accentBorder }}>
        <View style={styles.streakTop}>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 7 }}>
            <Text style={{ fontFamily: Font.extraLight, fontSize: 32, letterSpacing: -1.5 }} color="accent">
              {week.streak}
            </Text>
            <Text variant="body" color="secondary">
              {pauseActive ? 'jours · gelé' : "jours d'affilée"}
            </Text>
          </View>
          {pauseActive ? (
            <View style={[styles.pill, { borderColor: 'rgba(176,141,194,0.4)', backgroundColor: 'rgba(176,141,194,0.18)' }]}>
              <Text style={{ fontSize: 10, letterSpacing: 1.5, color: Palette.menstruesLight, fontFamily: Font.semibold }}>
                EN PAUSE
              </Text>
            </View>
          ) : (
            <View style={[styles.pill, { borderColor: theme.accentBorder }]}>
              <Text style={{ fontSize: 10, letterSpacing: 1.5, color: theme.accent, fontFamily: Font.semibold }}>
                RECORD : {week.record}J
              </Text>
            </View>
          )}
        </View>
        <StreakDots days={week.days} />
      </Card>

      {pauseActive && (
        <PauseNote text={`Ta série de ${week.streak} jours est conservée : les jours en pause ne la cassent pas et reprendront le décompte ensuite.`} />
      )}

      {/* Stats + donut */}
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Donut pct={week.completionPct} />
        <View style={{ flex: 1, gap: 4 }}>
          <Text variant="label" color="tertiary">
            Cette semaine
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
            <Text style={{ fontFamily: Font.extraLight, fontSize: 36, letterSpacing: -1.5 }} color="accent">
              {week.doneTotal}
            </Text>
            <Text variant="heading" color="tertiary">
              / {week.eligibleTotal}
            </Text>
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text variant="caption" color="secondary">
              Prières manquées
            </Text>
            <Text variant="bodyStrong" style={{ color: Palette.dangerSoft }}>
              {week.eligibleTotal - week.doneTotal}
            </Text>
          </View>
        </View>
      </Card>

      {/* En un coup d'œil */}
      <View style={{ gap: Spacing.md }}>
        <Text variant="label" color="tertiary" style={{ marginLeft: 4 }}>
          En un coup d'œil
        </Text>
        <Glance items={glance} />
      </View>

      {/* Heatmap */}
      <View style={{ gap: Spacing.md }}>
        <Text variant="label" color="tertiary" style={{ marginLeft: 4 }}>
          Cette semaine
        </Text>
        <Heatmap days={week.days} onSelectCell={onSelectCell} />
        <View style={styles.legend}>
          <Legend color="#0f4d2b" label="Effectuée" />
          <Legend color="#920000" label="Manquée" />
          {pauseActive && <Legend color={Palette.menstrues} label="En pause" />}
          <Legend ring label="À venir" />
        </View>
      </View>

      {/* Retard par prière */}
      <View style={{ gap: Spacing.md }}>
        <Text variant="label" color="tertiary" style={{ marginLeft: 4 }}>
          Retard moyen par prière
        </Text>
        <DelayBars data={week.perPrayerAvgDelay} />
      </View>

      <Tips tips={tips} />
    </View>
  );
}

function Legend({ color, label, ring }: { color?: string; label: string; ring?: boolean }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <View
        style={[
          { width: 8, height: 8, borderRadius: 4 },
          ring ? { borderWidth: 1.5, borderColor: theme.ring } : { backgroundColor: color },
        ]}
      />
      <Text variant="caption" color="tertiary" style={{ fontSize: 9.5 }}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  streakTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  pill: { borderWidth: 1, borderRadius: 100, paddingHorizontal: 10, paddingVertical: 5 },
  legend: { flexDirection: 'row', justifyContent: 'center', gap: 14, flexWrap: 'wrap', paddingTop: 4 },
});

/**
 * Vue Jour du tracker : score, bande des 7 jours cliquable, timeline verticale
 * des 5 prières, carte « retards », conseils. Gère le jour « en pause ».
 */
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Card } from '@/components/Card';
import { PrayerIcon } from '@/components/PrayerIcon';
import { Text } from '@/components/Text';
import { formatTime } from '@/services/prayer/prayerTimes';
import { formatDelay, type DayDetail, type DayPrayerStatus, type WeekDay } from '@/services/tracker/tracker';
import { Palette } from '@/theme/colors';
import { Font } from '@/theme/fonts';
import { Radius, Spacing } from '@/theme/layout';
import { PRAYERS, type PrayerKey } from '@/theme/prayers';
import { useTheme } from '@/theme/useTheme';
import { Tips, type Tip } from './Tips';

const DOT_COLORS = { full: Palette.successAlt, part: Palette.gold, none: Palette.danger };

function formatLongDate(d: Date) {
  const s = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Bande des 7 jours de la semaine, cliquable. */
function DayStrip({ days, selectedKey, onSelect }: { days: WeekDay[]; selectedKey: string; onSelect: (d: WeekDay) => void }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {days.map((d) => {
        const active = d.key === selectedKey;
        const dotColor =
          d.dot === 'today'
            ? '#fff'
            : d.dot === 'pause'
              ? Palette.menstrues
              : d.dot === 'future'
                ? 'rgba(150,150,150,0.4)'
                : DOT_COLORS[d.dot as 'full' | 'part' | 'none'];
        return (
          <Pressable
            key={d.key}
            onPress={() => onSelect(d)}
            style={[styles.dayChip, { backgroundColor: active ? theme.accent : theme.surface }]}>
            <Text style={styles.dayChipName} color={active ? 'rgba(255,255,255,0.9)' : 'tertiary'}>
              {d.label}
            </Text>
            <Text style={styles.dayChipNum} color={active ? '#fff' : 'primary'}>
              {d.dayNum}
            </Text>
            <View style={[styles.dayChipDot, { backgroundColor: dotColor, opacity: d.dot === 'pause' ? 0.7 : 1 }]} />
          </Pressable>
        );
      })}
    </View>
  );
}

/** Une ligne de la timeline. */
function TimelineRow({ status, highlighted, last }: { status: DayPrayerStatus; highlighted: boolean; last: boolean }) {
  const theme = useTheme();
  const meta = PRAYERS[status.key];
  const done = status.state === 'done';
  const missed = status.state === 'missed';
  const current = status.state === 'current';

  const dotColor = done ? theme.success : missed ? theme.danger : current ? theme.accent : 'transparent';

  return (
    <View style={[styles.tlRow, !last && { paddingBottom: 10 }, highlighted && [styles.tlHighlight, { borderColor: theme.accentBorder, backgroundColor: theme.accentSoft }]]}>
      <View style={[styles.tlDot, { backgroundColor: dotColor, borderColor: current ? theme.accent : missed ? theme.danger : theme.ring, borderWidth: done || current ? 0 : 1.5 }]}>
        {done && (
          <Svg width={8} height={8} viewBox="0 0 24 24"><Path d="M20 6 9 17l-5-5" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /></Svg>
        )}
      </View>
      <PrayerIcon prayer={status.key} size={32} radius={9} />
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong" style={{ fontSize: 13 }}>
          {meta.name}
        </Text>
        <Text variant="caption" color="tertiary">
          Adhan {formatTime(status.adhan)}
        </Text>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 3 }}>
        {done ? (
          <>
            <Text variant="caption" color="secondary">
              {formatTime(status.doneTime!)}
            </Text>
            <View style={[styles.delayBadge, { borderColor: theme.accentBorder }]}>
              <Text style={{ fontSize: 8.5, color: theme.accent, fontFamily: Font.medium }}>
                {formatDelay(status.delayMin ?? 0)}
              </Text>
            </View>
          </>
        ) : (
          <Text variant="caption" color={missed ? Palette.danger : current ? 'accent' : 'tertiary'}>
            {missed ? 'manquée' : current ? 'en cours' : 'à venir'}
          </Text>
        )}
      </View>
    </View>
  );
}

interface DayViewProps {
  detail: DayDetail;
  weekDays: WeekDay[];
  selectedKey: string;
  streak: number;
  highlightPrayer: PrayerKey | null;
  onSelectDay: (d: WeekDay) => void;
  tips: Tip[];
}

export function DayView({ detail, weekDays, selectedKey, streak, highlightPrayer, onSelectDay, tips }: DayViewProps) {
  const theme = useTheme();

  if (detail.isPause) {
    return (
      <View style={{ gap: Spacing.lg }}>
        <DayStrip days={weekDays} selectedKey={selectedKey} onSelect={onSelectDay} />
        <Card style={{ alignItems: 'center', paddingVertical: 30, backgroundColor: 'rgba(176,141,194,0.08)', borderColor: 'rgba(176,141,194,0.25)' }}>
          <View style={pauseStyles.icon}>
            <Svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke={Palette.menstruesLight} strokeWidth={1.8} strokeLinecap="round">
              <Path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z" />
            </Svg>
          </View>
          <Text variant="heading" style={{ marginBottom: 6 }}>
            Jour en pause
          </Text>
          <Text variant="serifItalic" color="secondary" style={{ textAlign: 'center', maxWidth: 240, lineHeight: 22 }}>
            Pas de prière à suivre aujourd'hui. Prends soin de toi — ton suivi reprendra automatiquement.
          </Text>
        </Card>
        <PauseNote text="Pendant cette période, les prières ne sont ni comptées ni manquées. Ta série est gelée, pas interrompue." />
      </View>
    );
  }

  return (
    <View style={{ gap: Spacing.lg }}>
      {/* Score strip */}
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <ScoreChip value={`${detail.doneCount}/5`} label={detail.isToday ? "aujourd'hui" : 'ce jour-là'} color={theme.accent} />
        <ScoreChip value={String(streak)} label="streak jours" color={theme.successAlt} />
        <ScoreChip value={formatDelay(detail.avgDelayMin)} label="retard moy." color={theme.textSecondary} />
      </View>

      <DayStrip days={weekDays} selectedKey={selectedKey} onSelect={onSelectDay} />

      {/* Timeline */}
      <Card>
        <Text variant="label" color="tertiary" style={{ marginBottom: 14 }}>
          {formatLongDate(detail.date)}
        </Text>
        <View>
          {detail.statuses.map((s, i) => (
            <TimelineRow key={s.key} status={s} highlighted={highlightPrayer === s.key} last={i === detail.statuses.length - 1} />
          ))}
        </View>
      </Card>

      <Tips tips={tips} />
    </View>
  );
}

function ScoreChip({ value, label, color }: { value: string; label: string; color: string }) {
  return (
    <Card style={{ flex: 1, paddingVertical: 9, paddingHorizontal: 10, gap: 2 }}>
      <Text style={{ fontFamily: Font.extraLight, fontSize: 20, letterSpacing: -1, color }}>{value}</Text>
      <Text variant="caption" color="tertiary" style={{ fontSize: 9 }}>
        {label}
      </Text>
    </Card>
  );
}

export function PauseNote({ text }: { text: string }) {
  return (
    <View style={pauseStyles.note}>
      <Text variant="caption" color="secondary" style={{ lineHeight: 18 }}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  dayChip: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: 7, borderRadius: Radius.md },
  dayChipName: { fontSize: 8.5, letterSpacing: 0.5, fontWeight: '600', textTransform: 'uppercase' },
  dayChipNum: { fontSize: 14, fontFamily: Font.light },
  dayChipDot: { width: 5, height: 5, borderRadius: 2.5 },
  tlRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingLeft: 6 },
  tlHighlight: { borderRadius: 10, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 6, marginHorizontal: -8 },
  tlDot: { width: 14, height: 14, borderRadius: 7, alignItems: 'center', justifyContent: 'center' },
  delayBadge: { borderWidth: 1, borderRadius: 100, paddingHorizontal: 6, paddingVertical: 1, backgroundColor: 'rgba(216,156,80,0.14)' },
});

const pauseStyles = StyleSheet.create({
  icon: { width: 54, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(176,141,194,0.2)', marginBottom: 14 },
  note: { padding: 12, borderRadius: 13, backgroundColor: 'rgba(176,141,194,0.08)', borderWidth: 1, borderColor: 'rgba(176,141,194,0.22)' },
});

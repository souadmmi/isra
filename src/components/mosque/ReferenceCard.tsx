/**
 * Carte « Mosquée de référence » : tag, nom, adresse, distance/trajet, mini
 * horaires des 5 prières (prochaine surlignée), et actions Y aller / Changer / Appeler.
 */
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import { formatTime } from '@/services/prayer/prayerTimes';
import { Font } from '@/theme/fonts';
import { Radius } from '@/theme/layout';
import { PRAYER_LIST, type PrayerKey } from '@/theme/prayers';
import { useTheme } from '@/theme/useTheme';
import type { Mosque } from '@/data/mosques';
import type { PrayerClock } from '@/hooks/usePrayerClock';

const SHORT: Record<PrayerKey, string> = { fajr: 'Fajr', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Magh.', isha: 'Isha' };

interface ReferenceCardProps {
  mosque: Mosque;
  distanceLabel: string;
  driveLabel: string;
  clock: PrayerClock;
  onPress: () => void;
  onGo: () => void;
  onChange: () => void;
  onCall: () => void;
}

export function ReferenceCard({ mosque, distanceLabel, driveLabel, clock, onPress, onGo, onChange, onCall }: ReferenceCardProps) {
  const theme = useTheme();
  const nextKey = clock.next.key;

  return (
    <Pressable
      onPress={onPress}
      style={[styles.card, { backgroundColor: theme.accentSoft, borderColor: theme.accentBorder }]}>
      <View style={[styles.tag, { borderColor: theme.accentBorder }]}>
        <View style={[styles.tagDot, { backgroundColor: theme.accent }]} />
        <Text style={styles.tagText}>MOSQUÉE DE RÉFÉRENCE</Text>
      </View>

      <Text variant="heading" style={{ fontSize: 17 }}>
        {mosque.name}
      </Text>
      <View style={styles.meta}>
        <Text variant="caption" color="secondary">{mosque.address}</Text>
      </View>
      <View style={[styles.meta, { marginBottom: 12 }]}>
        <Text variant="caption" color="secondary">{distanceLabel}</Text>
        <View style={[styles.sep, { backgroundColor: theme.textTertiary }]} />
        <Text variant="caption" color="secondary">{driveLabel}</Text>
      </View>

      {/* Mini horaires */}
      <View style={[styles.times, { backgroundColor: theme.mode === 'dark' ? 'rgba(0,0,0,0.18)' : 'rgba(60,45,30,0.05)' }]}>
        {PRAYER_LIST.map((p) => {
          const isNext = p.key === nextKey;
          const passed = clock.items.find((i) => i.key === p.key)?.state === 'done';
          return (
            <View key={p.key} style={styles.timeCell}>
              <Text style={[styles.timeName, { color: isNext ? theme.accent : theme.textTertiary }]}>
                {SHORT[p.key]}
              </Text>
              <Text style={[styles.timeVal, { color: isNext ? theme.accent : theme.text, opacity: passed ? 0.5 : 1 }]}>
                {formatTime(clock.day.times[p.key])}
              </Text>
            </View>
          );
        })}
      </View>

      {/* Actions */}
      <View style={styles.actions}>
        <Pressable onPress={onGo} style={[styles.btnGo, { backgroundColor: theme.accent }]}>
          <Icon name="navigation" size={12} color="#fff" />
          <Text style={styles.btnGoText}>Y aller</Text>
        </Pressable>
        <Pressable onPress={onChange} style={[styles.iconBtn, { backgroundColor: theme.surface, borderColor: theme.surfaceBorder }]}>
          <Icon name="chevron-right" size={14} color={theme.textSecondary} />
        </Pressable>
        <Pressable onPress={onCall} style={[styles.iconBtn, { backgroundColor: theme.surface, borderColor: theme.surfaceBorder }]}>
          <Text style={{ fontSize: 14 }}>📞</Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: Radius.xxl, padding: 16 },
  tag: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 3, borderRadius: 100, borderWidth: 1, backgroundColor: 'rgba(216,156,80,0.15)', marginBottom: 8 },
  tagDot: { width: 4, height: 4, borderRadius: 2 },
  tagText: { fontFamily: Font.semibold, fontSize: 8.5, letterSpacing: 2, color: '#d89c50' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 3 },
  sep: { width: 3, height: 3, borderRadius: 1.5 },
  times: { flexDirection: 'row', borderRadius: 11, paddingVertical: 9, paddingHorizontal: 6, marginBottom: 12 },
  timeCell: { flex: 1, alignItems: 'center' },
  timeName: { fontFamily: Font.semibold, fontSize: 8, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 2 },
  timeVal: { fontFamily: Font.medium, fontSize: 11 },
  actions: { flexDirection: 'row', gap: 6 },
  btnGo: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 9, borderRadius: 100 },
  btnGoText: { fontFamily: Font.semibold, fontSize: 12, color: '#fff' },
  iconBtn: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});

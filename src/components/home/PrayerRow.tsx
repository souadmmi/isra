/**
 * Ligne d'une prière dans la liste de l'accueil.
 * États : `done` (passée ✓), `current` (en cours), `upcoming` (à venir).
 * Reproduit `.prayer-item` du prototype `home`.
 */
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { PrayerIcon } from '@/components/PrayerIcon';
import { Text } from '@/components/Text';
import { formatTime } from '@/services/prayer/prayerTimes';
import { Radius } from '@/theme/layout';
import { PRAYERS, type PrayerKey } from '@/theme/prayers';
import { useTheme } from '@/theme/useTheme';

interface PrayerRowProps {
  prayer: PrayerKey;
  time: Date;
  state: 'done' | 'current' | 'upcoming';
}

export function PrayerRow({ prayer, time, state }: PrayerRowProps) {
  const theme = useTheme();
  const meta = PRAYERS[prayer];
  const isCurrent = state === 'current';

  return (
    <View
      style={[
        styles.row,
        isCurrent && {
          backgroundColor: theme.accentSoft,
          borderColor: theme.accentBorder,
          borderWidth: 1,
        },
        state === 'done' && { opacity: 0.45 },
      ]}>
      {isCurrent && <View style={[styles.bar, { backgroundColor: theme.accent }]} />}

      <PrayerIcon prayer={prayer} />

      <View style={styles.info}>
        <Text variant="bodyStrong">
          {meta.name}{' '}
          <Text variant="arabicLight" color="secondary">
            {meta.arabic}
          </Text>
        </Text>
        <Text variant="caption" color={isCurrent ? 'accent' : 'secondary'}>
          {formatTime(time)}
          {isCurrent ? ' · en cours' : ''}
        </Text>
      </View>

      {/* Pastille d'état */}
      {state === 'done' ? (
        <View style={[styles.check, { backgroundColor: theme.success, borderColor: theme.success }]}>
          <Icon name="check" size={12} color="#fff" />
        </View>
      ) : isCurrent ? (
        <View style={[styles.check, { borderColor: theme.accent, backgroundColor: theme.accentSoft }]}>
          <View style={[styles.currentDot, { backgroundColor: theme.accent }]} />
        </View>
      ) : (
        <View style={[styles.check, { borderColor: theme.ring }]} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: Radius.md,
    marginBottom: 2,
  },
  bar: {
    position: 'absolute',
    left: 0,
    width: 3,
    height: 22,
    borderRadius: 2,
  },
  info: { flex: 1 },
  check: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  currentDot: { width: 8, height: 8, borderRadius: 4 },
});

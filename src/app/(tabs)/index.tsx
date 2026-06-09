/**
 * Accueil — Jalon 2.
 *
 * Hero d'ambiance de la prochaine prière + compte à rebours live, carte de
 * série hebdomadaire, et liste des 5 prières du jour avec leur état
 * (passée ✓ / en cours / à venir) + compteur « X sur 5 ».
 * Horaires ET série branchés sur les données réelles (adhan-js + historique).
 */
import { useCallback, useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FadeIn, Text } from '@/components';
import { Hero, LocationBanner, PrayerRow, StreakCard } from '@/components/home';
import type { StreakDayState, WeekStreak } from '@/components/home/StreakCard';
import { usePrayerClock } from '@/hooks/usePrayerClock';
import { formatTime } from '@/services/prayer/prayerTimes';
import { buildWeek, type WeekDay } from '@/services/tracker/tracker';
import { getMosque } from '@/data/mosques';
import { BottomNavInset, Spacing } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';
import { useCycleStore } from '@/store/useCycleStore';
import { dateKey, useHistoryStore } from '@/store/useHistoryStore';
import { useLocationStore } from '@/store/useLocationStore';
import { useMosqueStore } from '@/store/useMosqueStore';
import { useSettingsStore } from '@/store/useSettingsStore';

/** Convertit un jour de semaine (tracker) en état de point pour la carte d'accueil. */
function dotToState(dot: WeekDay['dot']): StreakDayState {
  if (dot === 'full') return 'success';
  if (dot === 'today') return 'today';
  if (dot === 'future') return 'future';
  if (dot === 'pause') return 'pause';
  return 'fail';
}

export default function HomeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const coords = useLocationStore((s) => s.coords);
  const locationReady = useLocationStore((s) => s.status === 'ready');
  const isFallback = useLocationStore((s) => s.isFallback);
  const method = useSettingsStore((s) => s.calculationMethod);
  const records = useHistoryStore((s) => s.records);
  const pauseDates = useCycleStore((s) => s.pauseDates);
  const referenceId = useMosqueStore((s) => s.referenceId);
  const mosqueName = getMosque(referenceId)?.name ?? 'Ma mosquée';

  const clock = usePrayerClock(coords, method);
  const isPause = useCallback((d: Date) => pauseDates.includes(dateKey(d)), [pauseDates]);

  // Série hebdomadaire réelle (historique).
  const week: WeekStreak = useMemo(() => {
    const w = buildWeek(records, coords, method, clock.now, isPause);
    return { streak: w.streak, days: w.days.map((d) => ({ label: d.label, state: dotToState(d.dot) })) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [records, coords.latitude, coords.longitude, method, clock.now.toDateString(), isPause]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{ paddingBottom: BottomNavInset + insets.bottom }}
      showsVerticalScrollIndicator={false}>
      {/* Hero plein cadre */}
      <Hero clock={clock} mosqueName={mosqueName} />

      {/* Contenu */}
      <FadeIn style={{ paddingHorizontal: Spacing.xl, gap: Spacing.md, marginTop: -Spacing.xs }}>
        {locationReady && isFallback && <LocationBanner />}
        <StreakCard week={week} />

        {/* Entête de liste */}
        <View style={styles.header}>
          <Text variant="label" color="tertiary">
            Aujourd'hui
          </Text>
          <Text variant="caption" color="secondary">
            <Text variant="bodyStrong">{clock.passedCount}</Text> sur 5
          </Text>
        </View>

        {/* Liste des prières */}
        <View>
          {clock.items.map((item) => (
            <PrayerRow key={item.key} prayer={item.key} time={item.time} state={item.state} />
          ))}
        </View>

        <Text variant="caption" color="tertiary" style={{ textAlign: 'center', marginTop: Spacing.sm }}>
          Lever du soleil : {formatTime(clock.day.sunrise)}
        </Text>
      </FadeIn>
    </ScrollView>
  );
}

const styles = {
  header: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    paddingHorizontal: 4,
    marginTop: Spacing.xs,
  },
};

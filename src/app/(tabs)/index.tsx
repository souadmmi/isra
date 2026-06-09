/**
 * Accueil — Jalon 2.
 *
 * Hero d'ambiance de la prochaine prière + compte à rebours live, carte de
 * série hebdomadaire, et liste des 5 prières du jour avec leur état
 * (passée ✓ / en cours / à venir) + compteur « X sur 5 ».
 * Horaires réels via adhan-js ; la série est encore mockée (historique au Jalon 4).
 */
import { useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components';
import { Hero, PrayerRow, StreakCard } from '@/components/home';
import { buildMockWeek } from '@/data/mockStreak';
import { usePrayerClock } from '@/hooks/usePrayerClock';
import { formatTime } from '@/services/prayer/prayerTimes';
import { BottomNavInset, Spacing } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';
import { useLocationStore } from '@/store/useLocationStore';
import { useSettingsStore } from '@/store/useSettingsStore';

/** Nom de la mosquée de référence (mocké jusqu'au Jalon 5). */
const REFERENCE_MOSQUE = 'Mosquée de Lyon';

export default function HomeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const coords = useLocationStore((s) => s.coords);
  const method = useSettingsStore((s) => s.calculationMethod);

  const clock = usePrayerClock(coords, method);
  const week = useMemo(() => buildMockWeek(clock.now), [clock.now.toDateString()]);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{ paddingBottom: BottomNavInset + insets.bottom }}
      showsVerticalScrollIndicator={false}>
      {/* Hero plein cadre */}
      <Hero clock={clock} mosqueName={REFERENCE_MOSQUE} />

      {/* Contenu */}
      <View style={{ paddingHorizontal: Spacing.xl, gap: Spacing.md, marginTop: -Spacing.xs }}>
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
      </View>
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

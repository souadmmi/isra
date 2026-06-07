/**
 * Accueil — Jalon 1.
 *
 * Affiche les horaires calculés « bruts » par adhan-js à partir de la position
 * (réelle ou repli Lyon) et de la méthode de calcul choisie. Le hero dynamique
 * complet (compte à rebours, ambiance, streak) arrive au Jalon 2.
 */
import { useMemo } from 'react';
import { View } from 'react-native';

import { Card, PrayerIcon, Screen, Text } from '@/components';
import {
  computeDayTimes,
  formatTime,
  resolveCurrentAndNext,
} from '@/services/prayer/prayerTimes';
import { CALCULATION_METHODS } from '@/services/prayer/types';
import { Radius, Spacing } from '@/theme/layout';
import { PRAYERS } from '@/theme/prayers';
import { useTheme } from '@/theme/useTheme';
import { useLocationStore } from '@/store/useLocationStore';
import { useSettingsStore } from '@/store/useSettingsStore';

export default function HomeScreen() {
  const theme = useTheme();
  const { coords, isFallback, status } = useLocationStore();
  const method = useSettingsStore((s) => s.calculationMethod);

  // Recalcule les horaires quand la position, la méthode ou le statut change.
  const { day, schedule } = useMemo(() => {
    const day = computeDayTimes(coords, new Date(), method);
    const schedule = resolveCurrentAndNext(coords, new Date(), method);
    return { day, schedule };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coords.latitude, coords.longitude, method, status]);

  const methodLabel =
    CALCULATION_METHODS.find((m) => m.id === method)?.label ?? method;

  return (
    <Screen withBottomNav>
      <View style={{ gap: Spacing.lg, paddingTop: Spacing.lg }}>
        <View>
          <Text variant="title">BlockAppli</Text>
          <Text variant="caption" color="secondary" style={{ marginTop: 2 }}>
            Horaires du jour · calcul local (Jalon 1)
          </Text>
        </View>

        {/* Bandeau d'info : position + méthode */}
        <Card>
          <Text variant="label" color="tertiary">
            Position
          </Text>
          <Text variant="bodyStrong" style={{ marginTop: 4 }}>
            {isFallback ? 'Lyon (repli)' : 'Position GPS'}
          </Text>
          <Text variant="caption" color="secondary" style={{ marginTop: 2 }}>
            {coords.latitude.toFixed(4)}, {coords.longitude.toFixed(4)}
          </Text>
          <View style={{ height: 1, backgroundColor: theme.separator, marginVertical: Spacing.md }} />
          <Text variant="label" color="tertiary">
            Méthode de calcul
          </Text>
          <Text variant="bodyStrong" style={{ marginTop: 4 }}>
            {methodLabel}
          </Text>
        </Card>

        {/* Prochaine prière */}
        <Card strong>
          <Text variant="label" color="accent">
            Prochaine prière
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginTop: Spacing.sm }}>
            <PrayerIcon prayer={schedule.next.key} size={40} radius={12} />
            <View style={{ flex: 1 }}>
              <Text variant="heading">
                {PRAYERS[schedule.next.key].name}
                {schedule.next.tomorrow ? ' (demain)' : ''}
              </Text>
              <Text variant="arabicLight" color="secondary">
                {PRAYERS[schedule.next.key].arabic}
              </Text>
            </View>
            <Text variant="title" color="accent">
              {formatTime(schedule.next.time)}
            </Text>
          </View>
          {schedule.current && (
            <Text variant="caption" color="secondary" style={{ marginTop: Spacing.sm }}>
              En cours : {PRAYERS[schedule.current.key].name} (
              {formatTime(schedule.current.time)})
            </Text>
          )}
        </Card>

        {/* Liste brute des 5 prières */}
        <Text variant="label" color="tertiary" style={{ marginTop: Spacing.xs, marginLeft: 4 }}>
          Aujourd'hui
        </Text>
        <Card padded={false}>
          {day.ordered.map((item, i) => {
            const meta = PRAYERS[item.key];
            const isCurrent = schedule.current?.key === item.key;
            return (
              <View
                key={item.key}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: Spacing.md,
                  paddingVertical: Spacing.md,
                  paddingHorizontal: Spacing.lg,
                  borderTopWidth: i === 0 ? 0 : 1,
                  borderTopColor: theme.separator,
                  backgroundColor: isCurrent ? theme.accentSoft : 'transparent',
                  borderRadius: isCurrent ? Radius.md : 0,
                }}>
                <PrayerIcon prayer={item.key} />
                <View style={{ flex: 1 }}>
                  <Text variant="bodyStrong">
                    {meta.name}{' '}
                    <Text variant="arabicLight" color="secondary">
                      {meta.arabic}
                    </Text>
                  </Text>
                  <Text variant="caption" color="tertiary">
                    {meta.meaning}
                  </Text>
                </View>
                <Text variant="bodyStrong" color={isCurrent ? 'accent' : 'secondary'}>
                  {formatTime(item.time)}
                </Text>
              </View>
            );
          })}
        </Card>

        <Text variant="caption" color="tertiary" style={{ textAlign: 'center' }}>
          Lever du soleil : {formatTime(day.sunrise)}
        </Text>
      </View>
    </Screen>
  );
}

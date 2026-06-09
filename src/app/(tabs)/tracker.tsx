/**
 * Tracker — Jalon 4.
 *
 * 3 vues commutables (Jour / Semaine / Mois) branchées sur l'historique réel
 * (useHistoryStore) + adhan-js. Interactions : bande des jours, heatmap → jour
 * surligné, navigation mensuelle. Mode menstrues : bannière + jours en pause.
 */
import { useCallback, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card, FadeIn, Icon, Text } from '@/components';
import {
  DayView,
  MenstruesBanner,
  MonthView,
  PeriodToggle,
  WeekView,
  type Period,
} from '@/components/tracker';
import { buildDayTips, buildMonthTips, buildWeekTips } from '@/services/tracker/tips';
import { buildDay, buildMonth, buildWeek, type MonthDay, type WeekDay } from '@/services/tracker/tracker';
import { BottomNavInset, Spacing } from '@/theme/layout';
import { type PrayerKey } from '@/theme/prayers';
import { useTheme } from '@/theme/useTheme';
import { useCycleStore } from '@/store/useCycleStore';
import { dateKey, useHistoryStore } from '@/store/useHistoryStore';
import { useLocationStore } from '@/store/useLocationStore';
import { useNow } from '@/hooks/useNow';
import { useSettingsStore } from '@/store/useSettingsStore';

export default function TrackerScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const coords = useLocationStore((s) => s.coords);
  const method = useSettingsStore((s) => s.calculationMethod);
  const records = useHistoryStore((s) => s.records);
  const cycleActive = useCycleStore((s) => s.active);
  const pauseDates = useCycleStore((s) => s.pauseDates);
  const toggleCycle = useCycleStore((s) => s.toggle);

  // Horloge légère (rafraîchit l'état « en cours / passé » sans tic seconde).
  const now = useNow(30_000);

  const [period, setPeriod] = useState<Period>('day');
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [highlightPrayer, setHighlightPrayer] = useState<PrayerKey | null>(null);
  const [monthOffset, setMonthOffset] = useState(0);

  const isPause = useCallback((d: Date) => pauseDates.includes(dateKey(d)), [pauseDates]);

  const week = useMemo(
    () => buildWeek(records, coords, method, now, isPause),
    [records, coords, method, now, isPause],
  );

  const dayDetail = useMemo(
    () => buildDay(records, coords, method, selectedDate, now, isPause),
    [records, coords, method, selectedDate, now, isPause],
  );

  const month = useMemo(() => {
    const md = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
    return buildMonth(records, coords, method, md, now, isPause);
  }, [records, coords, method, now, monthOffset, isPause]);

  // Sélection depuis la heatmap → vue Jour surlignée.
  const onSelectCell = (day: WeekDay, prayer: PrayerKey) => {
    setSelectedDate(day.date);
    setHighlightPrayer(prayer);
    setPeriod('day');
  };
  const onSelectDay = (day: WeekDay) => {
    setSelectedDate(day.date);
    setHighlightPrayer(null);
  };
  const onSelectMonthDay = (day: MonthDay) => {
    if (day.isFuture) return;
    setSelectedDate(new Date(month.year, month.month, day.dayNum));
    setHighlightPrayer(null);
    setPeriod('day');
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{
        paddingTop: insets.top + Spacing.lg,
        paddingHorizontal: Spacing.xl,
        paddingBottom: BottomNavInset + insets.bottom,
        gap: Spacing.lg,
      }}
      showsVerticalScrollIndicator={false}>
      {/* Entête */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text variant="title">
          Tracker{'  '}
          <Text variant="arabicLight" color="tertiary">
            المتابعة
          </Text>
        </Text>
        <PeriodToggle value={period} onChange={setPeriod} />
      </View>

      {cycleActive && <MenstruesBanner onToggle={() => toggleCycle(now)} />}

      {records.length === 0 ? (
        <EmptyTracker />
      ) : (
        <FadeIn key={period}>
          {period === 'day' ? (
            <DayView
              detail={dayDetail}
              weekDays={week.days}
              selectedKey={dateKey(selectedDate)}
              streak={week.streak}
              highlightPrayer={highlightPrayer}
              onSelectDay={onSelectDay}
              tips={buildDayTips(dayDetail)}
            />
          ) : period === 'week' ? (
            <WeekView week={week} pauseActive={cycleActive} tips={buildWeekTips(week)} onSelectCell={onSelectCell} />
          ) : (
            <MonthView
              month={month}
              pauseActive={cycleActive}
              tips={buildMonthTips(month)}
              onPrev={() => setMonthOffset((o) => o - 1)}
              onNext={() => setMonthOffset((o) => Math.min(0, o + 1))}
              onSelectDay={onSelectMonthDay}
            />
          )}
        </FadeIn>
      )}
    </ScrollView>
  );
}

/** État vide : aucune prière encore enregistrée. */
function EmptyTracker() {
  const theme = useTheme();
  return (
    <Card style={{ alignItems: 'center', paddingVertical: 36, gap: 12, marginTop: 8 }}>
      <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: theme.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="tracker" size={26} color={theme.accent} />
      </View>
      <Text variant="heading">Aucun suivi pour l'instant</Text>
      <Text variant="body" color="secondary" style={{ textAlign: 'center', maxWidth: 260, lineHeight: 21 }}>
        Confirme ta première prière à l'heure de l'adhan et ton suivi commencera ici.
      </Text>
    </Card>
  );
}

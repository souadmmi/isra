/**
 * Demande la permission de notifier puis (re)planifie les notifications des
 * prières quand la position, la méthode ou les réglages changent.
 * Monté une seule fois dans le layout racine.
 */
import { useEffect } from 'react';

import { ensureNotificationPermission, scheduleForToday } from '@/services/notifications/notifications';
import type { CalculationMethodId, Coords } from '@/services/prayer/types';
import { useSettingsStore } from '@/store/useSettingsStore';

export function useNotificationScheduler(coords: Coords, method: CalculationMethodId) {
  const adhanEnabled = useSettingsStore((s) => s.adhanEnabled);
  const reminderBeforeMin = useSettingsStore((s) => s.reminderBeforeMin);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const granted = await ensureNotificationPermission();
      if (!granted || cancelled) return;
      await scheduleForToday(coords, method, { adhanEnabled, reminderBeforeMin });
    })();
    return () => {
      cancelled = true;
    };
  }, [coords.latitude, coords.longitude, method, adhanEnabled, reminderBeforeMin]);
}

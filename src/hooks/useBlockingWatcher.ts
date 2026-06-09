/**
 * Surveille l'arrivée de l'heure des prières et déclenche le MockBlockingService.
 *
 * Ne se déclenche que sur une TRANSITION de prière en cours (pas au montage),
 * pour ne pas bloquer dès l'ouverture de l'app au milieu d'un créneau de prière.
 * Conditions : blocage activé, au moins une app sélectionnée, aucun blocage déjà
 * actif. Monté une seule fois dans le layout racine.
 */
import { useEffect, useRef } from 'react';

import { resolveCurrentAndNext } from '@/services/prayer/prayerTimes';
import { blockingService } from '@/services/blocking/blockingController';
import type { CalculationMethodId, Coords } from '@/services/prayer/types';
import { useBlockingStore } from '@/store/useBlockingStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import type { PrayerKey } from '@/theme/prayers';

export function useBlockingWatcher(coords: Coords, method: CalculationMethodId) {
  const prevKey = useRef<PrayerKey | null | undefined>(undefined);

  useEffect(() => {
    const tick = () => {
      const { current } = resolveCurrentAndNext(coords, new Date(), method);
      const key = current?.key ?? null;

      // Premier passage : on mémorise sans déclencher.
      if (prevKey.current === undefined) {
        prevKey.current = key;
        return;
      }

      // Transition vers une nouvelle prière en cours → déclenche le blocage.
      if (key && key !== prevKey.current) {
        const settings = useSettingsStore.getState();
        const { blockedApps, active } = useBlockingStore.getState();
        if (settings.blockingEnabled && blockedApps.length > 0 && !active) {
          blockingService.startBlocking(key, settings.blockingDurationMin);
        }
      }
      prevKey.current = key;
    };

    const id = setInterval(tick, 10_000); // vérif toutes les 10 s
    return () => clearInterval(id);
  }, [coords.latitude, coords.longitude, method]);
}

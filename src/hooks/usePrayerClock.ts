/**
 * Horloge de prière « live ».
 *
 * Tient à jour, chaque seconde :
 *  - les horaires du jour (recalculés quand la position/méthode change) ;
 *  - la prière en cours et la prochaine (avec passage minuit Isha → Fajr) ;
 *  - le compte à rebours jusqu'à la prochaine prière, découpé en deux segments
 *    (h·min quand il reste ≥ 1 h, sinon min·s pour que ça « tourne »).
 */
import { useEffect, useMemo, useState } from 'react';

import { computeDayTimes, resolveCurrentAndNext } from '@/services/prayer/prayerTimes';
import type { CalculationMethodId, Coords, DayTimes } from '@/services/prayer/types';
import type { PrayerKey } from '@/theme/prayers';

export interface CountdownSegment {
  value: number;
  unit: string;
}

export interface PrayerClock {
  now: Date;
  day: DayTimes;
  current: { key: PrayerKey; time: Date } | null;
  next: { key: PrayerKey; time: Date; tomorrow: boolean };
  /** Deux segments à afficher : [h, min] ou [min, s]. */
  countdown: [CountdownSegment, CountdownSegment];
  /** État de chaque prière pour la liste (dans l'ordre chronologique). */
  items: { key: PrayerKey; time: Date; state: 'done' | 'current' | 'upcoming' }[];
  /** Nombre de prières déjà passées aujourd'hui (compteur « X sur 5 »). */
  passedCount: number;
}

function buildCountdown(from: Date, to: Date): [CountdownSegment, CountdownSegment] {
  const ms = Math.max(0, to.getTime() - from.getTime());
  const hours = Math.floor(ms / 3_600_000);
  const minutes = Math.floor((ms % 3_600_000) / 60_000);
  const seconds = Math.floor((ms % 60_000) / 1000);
  if (hours >= 1) {
    return [
      { value: hours, unit: 'h' },
      { value: minutes, unit: 'min' },
    ];
  }
  return [
    { value: minutes, unit: 'min' },
    { value: seconds, unit: 's' },
  ];
}

export function usePrayerClock(coords: Coords, method: CalculationMethodId): PrayerClock {
  const [now, setNow] = useState(() => new Date());

  // Tic chaque seconde.
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Recalcule les horaires une fois par jour / changement de position ou méthode.
  const dayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
  const day = useMemo(
    () => computeDayTimes(coords, now, method),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [coords.latitude, coords.longitude, method, dayKey],
  );

  // Prière en cours / prochaine : recalcul léger à chaque tic (calcul local rapide).
  const schedule = useMemo(
    () => resolveCurrentAndNext(coords, now, method),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [coords.latitude, coords.longitude, method, now],
  );

  const countdown = buildCountdown(now, schedule.next.time);

  const items = day.ordered.map((item) => {
    let state: 'done' | 'current' | 'upcoming';
    if (schedule.current?.key === item.key) state = 'current';
    else if (item.time.getTime() <= now.getTime()) state = 'done';
    else state = 'upcoming';
    return { ...item, state };
  });

  const passedCount = items.filter((i) => i.state === 'done').length;

  return { now, day, current: schedule.current, next: schedule.next, countdown, items, passedCount };
}

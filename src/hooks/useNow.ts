/**
 * Renvoie l'heure courante, rafraîchie à l'intervalle donné (ms).
 * Plus léger que usePrayerClock quand on n'a pas besoin du tic à la seconde.
 */
import { useEffect, useState } from 'react';

export function useNow(intervalMs = 30_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

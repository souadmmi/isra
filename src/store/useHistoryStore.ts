/**
 * Historique des prières confirmées (zustand) — alimente tout le tracker.
 *
 * Chaque confirmation (« J'ai prié » / « J'ai terminé ma prière » / « J'ai déjà
 * prié ») enregistre : la prière, la date, l'heure de confirmation et le retard
 * vs l'adhan. Persisté dans AsyncStorage.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { PrayerKey } from '@/theme/prayers';
import { zustandStorage } from './storage';

export interface PrayerRecord {
  /** Date du jour au format YYYY-MM-DD (clé d'agrégation du tracker). */
  date: string;
  prayer: PrayerKey;
  /** Timestamp de la confirmation. */
  confirmedAt: number;
  /** Retard en minutes par rapport à l'heure de l'adhan (peut être négatif). */
  delayMin: number;
}

interface HistoryState {
  records: PrayerRecord[];
  recordPrayer: (prayer: PrayerKey, adhanTime: Date, at?: Date) => void;
  isRecorded: (prayer: PrayerKey, date?: Date) => boolean;
  /** Remplit l'historique avec des données de démonstration (écran de debug). */
  seedDemo: () => void;
  clear: () => void;
}

const ALL_PRAYERS: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

/** Génère ~7 jours de données plausibles (retards variés, quelques manques). */
function buildDemoRecords(now: Date): PrayerRecord[] {
  const records: PrayerRecord[] = [];
  for (let d = 0; d < 7; d++) {
    const day = new Date(now);
    day.setDate(day.getDate() - d);
    const date = dateKey(day);
    ALL_PRAYERS.forEach((prayer, idx) => {
      // Quelques prières manquées de façon déterministe (sans Math.random).
      const missed = (d + idx) % 4 === 0;
      if (missed) return;
      const delayMin = ((d * 7 + idx * 13) % 75) + 3;
      records.push({ date, prayer, confirmedAt: day.getTime(), delayMin });
    });
  }
  return records;
}

/** Clé de date locale YYYY-MM-DD. */
export function dateKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set, get) => ({
  records: [],

  recordPrayer: (prayer, adhanTime, at = new Date()) => {
    const date = dateKey(at);
    const delayMin = Math.round((at.getTime() - adhanTime.getTime()) / 60000);
    const record: PrayerRecord = { date, prayer, confirmedAt: at.getTime(), delayMin };
    // Remplace un éventuel enregistrement existant (même prière, même jour).
    const others = get().records.filter((r) => !(r.date === date && r.prayer === prayer));
    set({ records: [...others, record] });
  },

  isRecorded: (prayer, date = new Date()) => {
    const key = dateKey(date);
    return get().records.some((r) => r.date === key && r.prayer === prayer);
  },

  seedDemo: () => set({ records: buildDemoRecords(new Date()) }),

  clear: () => set({ records: [] }),
    }),
    { name: 'blockappli-history', storage: zustandStorage, partialize: (s) => ({ records: s.records }) },
  ),
);

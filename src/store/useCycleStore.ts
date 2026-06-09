/**
 * Mode menstrues (zustand, persisté).
 * Quand actif, les jours concernés sont « en pause » : ni comptés ni manqués,
 * série gelée. Activer marque les 5 derniers jours comme pause (démo).
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { dateKey } from '@/store/useHistoryStore';
import { zustandStorage } from './storage';

interface CycleState {
  active: boolean;
  pauseDates: string[];
  toggle: (now?: Date) => void;
  isPause: (date: Date) => boolean;
}

function buildPauseBlock(now: Date, count: number): string[] {
  const dates: string[] = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    dates.push(dateKey(d));
  }
  return dates;
}

export const useCycleStore = create<CycleState>()(
  persist(
    (set, get) => ({
      active: false,
      pauseDates: [],
      toggle: (now = new Date()) =>
        set((s) =>
          s.active
            ? { active: false, pauseDates: [] }
            : { active: true, pauseDates: buildPauseBlock(now, 5) },
        ),
      isPause: (date) => get().pauseDates.includes(dateKey(date)),
    }),
    { name: 'blockappli-cycle', storage: zustandStorage, partialize: (s) => ({ active: s.active, pauseDates: s.pauseDates }) },
  ),
);

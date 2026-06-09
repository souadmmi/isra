/**
 * Mode menstrues (zustand).
 *
 * Quand il est actif, les jours concernés sont marqués « en pause » : ni
 * comptés ni manqués, la série est gelée et des messages bienveillants
 * remplacent le suivi. La gestion fine d'un cycle réel sort du périmètre ;
 * pour la démo, activer le mode marque les 5 derniers jours comme pause.
 */
import { create } from 'zustand';

import { dateKey } from '@/store/useHistoryStore';

interface CycleState {
  active: boolean;
  /** Jours marqués « en pause » (clés YYYY-MM-DD). */
  pauseDates: string[];
  toggle: (now?: Date) => void;
  isPause: (date: Date) => boolean;
}

/** Génère un bloc de `count` jours en pause finissant aujourd'hui. */
function buildPauseBlock(now: Date, count: number): string[] {
  const dates: string[] = [];
  for (let i = 0; i < count; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    dates.push(dateKey(d));
  }
  return dates;
}

export const useCycleStore = create<CycleState>((set, get) => ({
  active: false,
  pauseDates: [],
  toggle: (now = new Date()) =>
    set((s) =>
      s.active
        ? { active: false, pauseDates: [] }
        : { active: true, pauseDates: buildPauseBlock(now, 5) },
    ),
  isPause: (date) => get().pauseDates.includes(dateKey(date)),
}));

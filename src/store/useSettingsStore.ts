/**
 * Réglages applicatifs (zustand, persisté) : méthode de calcul, blocage,
 * notifications & son.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { CalculationMethodId } from '@/services/prayer/types';
import { zustandStorage } from './storage';

/** Durées de blocage proposées (minutes). */
export const BLOCKING_DURATIONS = [5, 10, 15, 20, 30] as const;
/** Délais de rappel avant la prière (minutes). 0 = aucun. */
export const REMINDER_OPTIONS = [0, 5, 10, 15, 20] as const;
/** Types d'adhan proposés. */
export const ADHAN_TYPES = ['La Mecque', 'Médine', 'Al-Aqsa'] as const;

interface SettingsState {
  calculationMethod: CalculationMethodId;
  blockingEnabled: boolean;
  blockingDurationMin: number;
  strictMode: boolean;
  adhanEnabled: boolean;
  adhanType: string;
  reminderBeforeMin: number;

  setCalculationMethod: (m: CalculationMethodId) => void;
  setBlockingEnabled: (v: boolean) => void;
  setBlockingDurationMin: (v: number) => void;
  setStrictMode: (v: boolean) => void;
  setAdhanEnabled: (v: boolean) => void;
  setAdhanType: (v: string) => void;
  setReminderBeforeMin: (v: number) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      calculationMethod: 'MWL',
      blockingEnabled: true,
      blockingDurationMin: 15,
      strictMode: false,
      adhanEnabled: true,
      adhanType: 'La Mecque',
      reminderBeforeMin: 10,

      setCalculationMethod: (calculationMethod) => set({ calculationMethod }),
      setBlockingEnabled: (blockingEnabled) => set({ blockingEnabled }),
      setBlockingDurationMin: (blockingDurationMin) => set({ blockingDurationMin }),
      setStrictMode: (strictMode) => set({ strictMode }),
      setAdhanEnabled: (adhanEnabled) => set({ adhanEnabled }),
      setAdhanType: (adhanType) => set({ adhanType }),
      setReminderBeforeMin: (reminderBeforeMin) => set({ reminderBeforeMin }),
    }),
    { name: 'blockappli-settings', storage: zustandStorage },
  ),
);

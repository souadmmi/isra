/**
 * Réglages applicatifs (zustand).
 * Méthode de calcul + réglages de blocage (durée, activation, mode strict).
 * La persistance AsyncStorage et les groupes complets arrivent au Jalon 6.
 */
import { create } from 'zustand';

import type { CalculationMethodId } from '@/services/prayer/types';

/** Durées de blocage proposées (minutes). */
export const BLOCKING_DURATIONS = [5, 10, 15, 20, 30] as const;

interface SettingsState {
  calculationMethod: CalculationMethodId;
  /** Le blocage se déclenche-t-il à l'heure des prières ? */
  blockingEnabled: boolean;
  /** Durée du blocage après l'adhan (minutes). */
  blockingDurationMin: number;
  /** Mode strict : masque report + « j'ai déjà prié », seul le focus débloque. */
  strictMode: boolean;

  setCalculationMethod: (m: CalculationMethodId) => void;
  setBlockingEnabled: (v: boolean) => void;
  setBlockingDurationMin: (v: number) => void;
  setStrictMode: (v: boolean) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  calculationMethod: 'MWL',
  blockingEnabled: true,
  blockingDurationMin: 15,
  strictMode: false,

  setCalculationMethod: (calculationMethod) => set({ calculationMethod }),
  setBlockingEnabled: (blockingEnabled) => set({ blockingEnabled }),
  setBlockingDurationMin: (blockingDurationMin) => set({ blockingDurationMin }),
  setStrictMode: (strictMode) => set({ strictMode }),
}));

/**
 * Réglages applicatifs (zustand).
 * Pour le Jalon 1 : uniquement la méthode de calcul des horaires.
 * Les autres réglages (durée de blocage, mode strict, adhan…) et la
 * persistance AsyncStorage arrivent aux jalons suivants.
 */
import { create } from 'zustand';

import type { CalculationMethodId } from '@/services/prayer/types';

interface SettingsState {
  calculationMethod: CalculationMethodId;
  setCalculationMethod: (m: CalculationMethodId) => void;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  calculationMethod: 'MWL',
  setCalculationMethod: (calculationMethod) => set({ calculationMethod }),
}));

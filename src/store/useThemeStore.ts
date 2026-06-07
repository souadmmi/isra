/**
 * État global du thème (zustand).
 *
 * `preference` peut valoir :
 *   - 'system' : suit le thème du téléphone (défaut)
 *   - 'dark' / 'light' : forçage manuel depuis les Réglages
 *
 * La persistance dans AsyncStorage est ajoutée au Jalon 6 ; pour l'instant
 * l'état vit uniquement en mémoire.
 */
import { create } from 'zustand';

export type ThemePreference = 'system' | 'dark' | 'light';

interface ThemeState {
  preference: ThemePreference;
  setPreference: (p: ThemePreference) => void;
  /** Bascule rapide dark ⇄ light (utilisée par le toggle des Réglages). */
  toggle: (currentResolved: 'dark' | 'light') => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  preference: 'system',
  setPreference: (preference) => set({ preference }),
  toggle: (currentResolved) =>
    set({ preference: currentResolved === 'dark' ? 'light' : 'dark' }),
}));

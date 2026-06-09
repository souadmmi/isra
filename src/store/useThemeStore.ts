/**
 * État global du thème (zustand, persisté).
 * `preference` : 'system' (défaut, suit le téléphone) | 'dark' | 'light'.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { zustandStorage } from './storage';

export type ThemePreference = 'system' | 'dark' | 'light';

interface ThemeState {
  preference: ThemePreference;
  setPreference: (p: ThemePreference) => void;
  toggle: (currentResolved: 'dark' | 'light') => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      preference: 'system',
      setPreference: (preference) => set({ preference }),
      toggle: (currentResolved) =>
        set({ preference: currentResolved === 'dark' ? 'light' : 'dark' }),
    }),
    { name: 'blockappli-theme', storage: zustandStorage },
  ),
);

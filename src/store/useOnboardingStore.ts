/**
 * État d'onboarding (zustand, persisté) : parcours terminé + profil utilisateur
 * (genre, niveau de pratique). Sert à décider, au lancement, s'il faut afficher
 * l'onboarding ou l'app.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { zustandStorage } from './storage';

export type Gender = 'femme' | 'homme' | null;
export type PracticeLevel = 'debutant' | 'regulier' | 'assidu' | null;

interface OnboardingState {
  completed: boolean;
  gender: Gender;
  practiceLevel: PracticeLevel;
  setGender: (g: Gender) => void;
  setPracticeLevel: (p: PracticeLevel) => void;
  complete: () => void;
  reset: () => void;
}

export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set) => ({
      completed: false,
      gender: null,
      practiceLevel: null,
      setGender: (gender) => set({ gender }),
      setPracticeLevel: (practiceLevel) => set({ practiceLevel }),
      complete: () => set({ completed: true }),
      reset: () => set({ completed: false, gender: null, practiceLevel: null }),
    }),
    { name: 'blockappli-onboarding', storage: zustandStorage },
  ),
);

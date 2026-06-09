/**
 * État des mosquées (zustand) : mosquée de référence, favoris, rayon de
 * recherche. Persistance AsyncStorage au Jalon 6.
 */
import { create } from 'zustand';

export type Radius = 1 | 5 | 10;

interface MosqueState {
  referenceId: string;
  favorites: string[];
  radiusKm: Radius;
  setReference: (id: string) => void;
  toggleFavorite: (id: string) => void;
  setRadius: (r: Radius) => void;
}

export const useMosqueStore = create<MosqueState>((set) => ({
  referenceId: 'grande-mosquee-lyon',
  favorites: ['othmane'],
  radiusKm: 5,
  setReference: (referenceId) => set({ referenceId }),
  toggleFavorite: (id) =>
    set((s) => ({
      favorites: s.favorites.includes(id)
        ? s.favorites.filter((f) => f !== id)
        : [...s.favorites, id],
    })),
  setRadius: (radiusKm) => set({ radiusKm }),
}));

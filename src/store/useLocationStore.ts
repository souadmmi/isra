/**
 * Position de l'utilisateur, partagée entre les écrans (zustand).
 * On la charge une fois au démarrage ; tant qu'elle n'est pas prête, les
 * écrans peuvent utiliser le repli Lyon exposé par le service.
 */
import { create } from 'zustand';

import { getCoordinates, LYON_COORDS } from '@/services/location/location';
import type { Coords } from '@/services/prayer/types';

type Status = 'idle' | 'loading' | 'ready';

interface LocationState {
  coords: Coords;
  isFallback: boolean;
  status: Status;
  /** Demande la position (idempotent). */
  load: () => Promise<void>;
}

export const useLocationStore = create<LocationState>((set, get) => ({
  coords: LYON_COORDS,
  isFallback: true,
  status: 'idle',
  load: async () => {
    if (get().status === 'loading') return;
    set({ status: 'loading' });
    const { coords, isFallback } = await getCoordinates();
    set({ coords, isFallback, status: 'ready' });
  },
}));

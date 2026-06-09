/**
 * État réactif du blocage, lu par les écrans (blocage/focus/debug).
 * Piloté uniquement par le MockBlockingService. Seule la sélection d'apps est
 * persistée (l'état actif/transitoire ne l'est pas).
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { DEFAULT_BLOCKED_APPS } from '@/data/apps';
import type { BlockableApp } from '@/services/blocking/BlockingService';
import type { PrayerKey } from '@/theme/prayers';
import { zustandStorage } from './storage';

export interface BlockingState {
  active: boolean;
  prayer: PrayerKey | null;
  durationMin: number;
  startedAt: number | null;
  blockedApps: BlockableApp[];
  reportCount: number;
}

export const useBlockingStore = create<BlockingState>()(
  persist(
    (): BlockingState => ({
      active: false,
      prayer: null,
      durationMin: 15,
      startedAt: null,
      blockedApps: DEFAULT_BLOCKED_APPS,
      reportCount: 0,
    }),
    {
      name: 'blockappli-blocking',
      storage: zustandStorage,
      partialize: (s) => ({ blockedApps: s.blockedApps }),
    },
  ),
);

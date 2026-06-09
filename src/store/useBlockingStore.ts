/**
 * État réactif du blocage, lu par les écrans (blocage/focus/debug).
 * Il est piloté UNIQUEMENT par le MockBlockingService — les écrans ne le
 * mutent pas directement, ils appellent le service (qui fait foi).
 */
import { create } from 'zustand';

import { DEFAULT_BLOCKED_APPS } from '@/data/apps';
import type { BlockableApp } from '@/services/blocking/BlockingService';
import type { PrayerKey } from '@/theme/prayers';

export interface BlockingState {
  active: boolean;
  prayer: PrayerKey | null;
  durationMin: number;
  startedAt: number | null;
  blockedApps: BlockableApp[];
  /** Nombre de reports « rappel dans 5 min » pour la prière en cours. */
  reportCount: number;
}

export const useBlockingStore = create<BlockingState>(() => ({
  active: false,
  prayer: null,
  durationMin: 15,
  startedAt: null,
  blockedApps: DEFAULT_BLOCKED_APPS,
  reportCount: 0,
}));

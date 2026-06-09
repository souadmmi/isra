/**
 * Liste mockée des applications « bloquables » (divertissement).
 * Dans cette phase Expo Go, ce sont de simples données ; le vrai blocage
 * (Screen Time / UsageStats) viendra avec un development build.
 */
import type { BlockableApp } from '@/services/blocking/BlockingService';

export const BLOCKABLE_APPS: BlockableApp[] = [
  { id: 'instagram', name: 'Instagram' },
  { id: 'tiktok', name: 'TikTok' },
  { id: 'youtube', name: 'YouTube' },
  { id: 'x', name: 'X' },
  { id: 'snapchat', name: 'Snapchat' },
  { id: 'facebook', name: 'Facebook' },
  { id: 'netflix', name: 'Netflix' },
];

/** Sélection par défaut (avant onboarding) — Instagram en tête pour la pastille. */
export const DEFAULT_BLOCKED_APPS: BlockableApp[] = [
  BLOCKABLE_APPS[0],
  BLOCKABLE_APPS[1],
  BLOCKABLE_APPS[2],
];

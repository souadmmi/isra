/**
 * Contrat d'abstraction du blocage d'applications — POINT CRITIQUE d'architecture.
 *
 * Toute l'app ne parle QU'À cette interface, jamais à une implémentation.
 * Aujourd'hui : `MockBlockingService` (affiche l'écran de blocage dans l'app).
 * Plus tard : implémentations natives (Screen Time iOS, UsageStats Android) via
 * un development build — le remplacement ne devra toucher qu'un seul fichier.
 *
 * L'implémentation Mock concrète est construite au Jalon 3.
 */
import type { PrayerKey } from '@/theme/prayers';

/** Application bloquable (mockée pour l'instant). */
export interface BlockableApp {
  id: string;
  name: string;
}

/** Données passées au callback quand un blocage se déclenche. */
export interface BlockingEvent {
  prayer: PrayerKey;
  durationMin: number;
  startedAt: Date;
}

export type BlockingCallback = (event: BlockingEvent) => void;

export interface BlockingService {
  /** Démarre le blocage pour une prière donnée, pour `durationMin` minutes. */
  startBlocking(prayer: PrayerKey, durationMin: number): Promise<void>;
  /** Arrête tout blocage en cours. */
  stopBlocking(): Promise<void>;
  /** Indique si un blocage est actuellement actif. */
  isBlocked(): boolean;
  /** Liste des applications actuellement sélectionnées pour le blocage. */
  getBlockedApps(): BlockableApp[];
  /** Définit la liste des applications à bloquer. */
  setBlockedApps(apps: BlockableApp[]): void;
  /** Abonne un callback au déclenchement d'un blocage. Renvoie un désabonnement. */
  onBlockingTriggered(callback: BlockingCallback): () => void;
}

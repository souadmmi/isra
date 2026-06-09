/**
 * Logique applicative AUTOUR du blocage (report « 5 min », confirmation de
 * prière, compteur de reports). Distincte du `BlockingService` qui, lui, ne
 * gère que l'acte de bloquer/débloquer (et sera remplacé par le natif).
 *
 * Le minuteur de re-déclenchement vit ici (et non dans un écran) pour survivre
 * à la fermeture de l'écran de blocage.
 */
import { blockingService } from './MockBlockingService';
import { useBlockingStore } from '@/store/useBlockingStore';
import { useHistoryStore } from '@/store/useHistoryStore';
import type { PrayerKey } from '@/theme/prayers';

export { blockingService };

/** Nombre maximum de reports avant message plus ferme. */
export const MAX_REPORTS = 3;
const SNOOZE_MS = 5 * 60 * 1000;

let snoozeTimer: ReturnType<typeof setTimeout> | null = null;

function clearSnooze() {
  if (snoozeTimer) {
    clearTimeout(snoozeTimer);
    snoozeTimer = null;
  }
}

/** Le report est-il encore possible (hors mode strict, sous la limite) ? */
export function canSnooze(strict: boolean): boolean {
  return !strict && useBlockingStore.getState().reportCount < MAX_REPORTS;
}

/** « Rappel dans 5 minutes » : ferme le blocage et le rejoue plus tard. */
export function snoozeBlocking(): void {
  const { prayer, durationMin, reportCount } = useBlockingStore.getState();
  if (!prayer) return;
  useBlockingStore.setState({ reportCount: reportCount + 1 });
  blockingService.stopBlocking();
  clearSnooze();
  snoozeTimer = setTimeout(() => {
    blockingService.startBlocking(prayer, durationMin);
  }, SNOOZE_MS);
}

/**
 * Confirme la prière : enregistre dans l'historique (alimente le tracker),
 * lève le blocage et réinitialise la session.
 */
export function confirmPrayed(prayer: PrayerKey, adhanTime: Date): void {
  useHistoryStore.getState().recordPrayer(prayer, adhanTime);
  blockingService.stopBlocking();
  useBlockingStore.setState({ prayer: null, reportCount: 0 });
  clearSnooze();
}

/** Ferme le blocage sans enregistrer (ex. annulation depuis le focus). */
export function dismissBlocking(): void {
  blockingService.stopBlocking();
  useBlockingStore.setState({ prayer: null, reportCount: 0 });
  clearSnooze();
}

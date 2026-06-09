/**
 * Implémentation « mock » du BlockingService pour la phase Expo Go.
 *
 * Au lieu de bloquer réellement les apps (impossible sans module natif), elle
 * pilote l'état réactif (useBlockingStore) et notifie ses abonnés, ce qui fait
 * apparaître l'écran de blocage plein écran DANS l'app.
 *
 * ⚠️ C'est LE seul fichier à remplacer le jour où l'on branche les vrais
 * modules natifs (Screen Time / UsageStats) : le reste de l'app ne dépend que
 * de l'interface `BlockingService`.
 */
import { useBlockingStore } from '@/store/useBlockingStore';
import type {
  BlockableApp,
  BlockingCallback,
  BlockingService,
} from './BlockingService';
import type { PrayerKey } from '@/theme/prayers';

class MockBlockingService implements BlockingService {
  private callbacks = new Set<BlockingCallback>();

  async startBlocking(prayer: PrayerKey, durationMin: number): Promise<void> {
    const prev = useBlockingStore.getState();
    // On ne réinitialise le compteur de reports que pour une NOUVELLE prière
    // (un re-déclenchement après « rappel 5 min » conserve le compteur).
    const reportCount = prev.prayer === prayer ? prev.reportCount : 0;

    useBlockingStore.setState({
      active: true,
      prayer,
      durationMin,
      startedAt: Date.now(),
      reportCount,
    });

    const event = { prayer, durationMin, startedAt: new Date() };
    this.callbacks.forEach((cb) => cb(event));
  }

  async stopBlocking(): Promise<void> {
    // Lève le blocage. Les données de session (prière, reports) sont gérées au
    // niveau applicatif (controller) afin que le « rappel 5 min » puisse rejouer.
    useBlockingStore.setState({ active: false, startedAt: null });
  }

  isBlocked(): boolean {
    return useBlockingStore.getState().active;
  }

  getBlockedApps(): BlockableApp[] {
    return useBlockingStore.getState().blockedApps;
  }

  setBlockedApps(apps: BlockableApp[]): void {
    useBlockingStore.setState({ blockedApps: apps });
  }

  onBlockingTriggered(callback: BlockingCallback): () => void {
    this.callbacks.add(callback);
    return () => {
      this.callbacks.delete(callback);
    };
  }
}

/** Instance unique, typée par l'interface (le reste de l'app ignore la classe). */
export const blockingService: BlockingService = new MockBlockingService();

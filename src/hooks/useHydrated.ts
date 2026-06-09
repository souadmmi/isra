/**
 * Attend que tous les stores persistés soient réhydratés depuis AsyncStorage.
 * Évite d'afficher l'onboarding (ou des valeurs par défaut) à un utilisateur
 * existant le temps que le stockage se charge.
 */
import { useEffect, useState } from 'react';

interface PersistApi {
  persist: {
    hasHydrated: () => boolean;
    onFinishHydration: (cb: () => void) => () => void;
  };
}

export function useHydrated(stores: PersistApi[]): boolean {
  const [hydrated, setHydrated] = useState(() => stores.every((s) => s.persist.hasHydrated()));

  useEffect(() => {
    if (hydrated) return;
    const check = () => {
      if (stores.every((s) => s.persist.hasHydrated())) setHydrated(true);
    };
    const unsubs = stores.map((s) => s.persist.onFinishHydration(check));
    check();
    return () => unsubs.forEach((u) => u());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return hydrated;
}

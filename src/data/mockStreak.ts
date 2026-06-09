/**
 * Données de série (« streak ») HEBDOMADAIRE — PLACEHOLDER.
 *
 * Tant que l'historique réel des prières n'existe pas (construit au Jalon 4 avec
 * le bouton « J'ai prié »), on génère une semaine plausible ancrée sur le vrai
 * jour courant : jours passés en succès/échec mocké, aujourd'hui mis en avant,
 * jours futurs neutres.
 */

export type StreakDayState = 'success' | 'fail' | 'today' | 'future';

export interface StreakDay {
  label: string;
  state: StreakDayState;
}

export interface WeekStreak {
  days: StreakDay[];
  /** Jours d'affilée réussis (mock). */
  streak: number;
}

const LABELS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
// Réussite mockée par jour (Lun→Dim) — à remplacer par l'historique réel.
const MOCK_SUCCESS = [false, true, false, true, true, true, true];

export function buildMockWeek(now: Date): WeekStreak {
  // getDay() : 0 = dimanche … on convertit en 0 = lundi.
  const todayIdx = (now.getDay() + 6) % 7;

  const days: StreakDay[] = LABELS.map((label, i) => {
    if (i === todayIdx) return { label, state: 'today' };
    if (i > todayIdx) return { label, state: 'future' };
    return { label, state: MOCK_SUCCESS[i] ? 'success' : 'fail' };
  });

  // Série = succès consécutifs juste avant aujourd'hui.
  let streak = 0;
  for (let i = todayIdx - 1; i >= 0; i--) {
    if (MOCK_SUCCESS[i]) streak++;
    else break;
  }

  return { days, streak };
}

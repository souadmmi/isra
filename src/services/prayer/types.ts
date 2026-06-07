/**
 * Types partagés du calcul des horaires de prière.
 */
import type { PrayerKey } from '@/theme/prayers';

/** Coordonnées GPS minimales. */
export interface Coords {
  latitude: number;
  longitude: number;
}

/** Identifiants des méthodes de calcul proposées dans les Réglages. */
export type CalculationMethodId =
  | 'MWL' // Muslim World League (défaut)
  | 'UOIF' // France / UOIF (angles 12°/12°)
  | 'ISNA' // Amérique du Nord
  | 'Egypt' // Autorité égyptienne
  | 'Makkah' // Umm al-Qura (La Mecque)
  | 'Karachi'; // Université de Karachi

export interface CalculationMethodOption {
  id: CalculationMethodId;
  label: string;
}

/** Liste affichable dans les Réglages. */
export const CALCULATION_METHODS: CalculationMethodOption[] = [
  { id: 'MWL', label: 'Muslim World League' },
  { id: 'UOIF', label: 'France · UOIF (12°)' },
  { id: 'ISNA', label: 'ISNA · Amérique du Nord' },
  { id: 'Egypt', label: 'Autorité égyptienne' },
  { id: 'Makkah', label: 'Umm al-Qura · La Mecque' },
  { id: 'Karachi', label: 'Université de Karachi' },
];

/** Horaires calculés pour une journée donnée. */
export interface DayTimes {
  date: Date;
  coordinates: Coords;
  /** Lever du soleil (fin du créneau de Fajr). */
  sunrise: Date;
  /** Heure de chaque prière (objet Date local). */
  times: Record<PrayerKey, Date>;
  /** Mêmes horaires, ordonnés chronologiquement. */
  ordered: { key: PrayerKey; time: Date }[];
}

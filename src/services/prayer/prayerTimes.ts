/**
 * Calcul 100 % local des horaires de prière via adhan-js.
 *
 * Tout part de coordonnées GPS + une méthode de calcul paramétrable.
 * Aucune dépendance réseau : les horaires sont déterminés mathématiquement.
 */
import {
  CalculationMethod,
  Coordinates,
  Madhab,
  PrayerTimes,
  Qibla,
  type CalculationParameters,
} from 'adhan';

import { PRAYER_ORDER, type PrayerKey } from '@/theme/prayers';
import type { CalculationMethodId, Coords, DayTimes } from './types';

/** Construit les paramètres adhan correspondant à une méthode. */
function buildParameters(method: CalculationMethodId): CalculationParameters {
  let params: CalculationParameters;
  switch (method) {
    case 'UOIF': {
      // France / UOIF : angles personnalisés 12° pour Fajr et Isha.
      params = CalculationMethod.Other();
      params.fajrAngle = 12;
      params.ishaAngle = 12;
      break;
    }
    case 'ISNA':
      params = CalculationMethod.NorthAmerica();
      break;
    case 'Egypt':
      params = CalculationMethod.Egyptian();
      break;
    case 'Makkah':
      params = CalculationMethod.UmmAlQura();
      break;
    case 'Karachi':
      params = CalculationMethod.Karachi();
      break;
    case 'MWL':
    default:
      params = CalculationMethod.MuslimWorldLeague();
      break;
  }
  // Asr selon l'école Shafi'i par défaut (ombre = hauteur de l'objet).
  params.madhab = Madhab.Shafi;
  return params;
}

/**
 * Calcule les horaires d'une journée (par défaut aujourd'hui).
 */
export function computeDayTimes(
  coordinates: Coords,
  date: Date = new Date(),
  method: CalculationMethodId = 'MWL',
): DayTimes {
  const coords = new Coordinates(coordinates.latitude, coordinates.longitude);
  const params = buildParameters(method);
  const pt = new PrayerTimes(coords, date, params);

  const times: Record<PrayerKey, Date> = {
    fajr: pt.fajr,
    dhuhr: pt.dhuhr,
    asr: pt.asr,
    maghrib: pt.maghrib,
    isha: pt.isha,
  };

  return {
    date,
    coordinates,
    sunrise: pt.sunrise,
    times,
    ordered: PRAYER_ORDER.map((key) => ({ key, time: times[key] })),
  };
}

/**
 * Détermine la prière « en cours » et la « prochaine » à un instant donné.
 *
 * - Avant Fajr : la prochaine est Fajr du jour, aucune en cours (avant l'aube).
 * - Après Isha : la prochaine est Fajr du LENDEMAIN (gestion du passage minuit).
 * La prière en cours court de son heure jusqu'à l'heure de la suivante.
 */
export function resolveCurrentAndNext(
  coordinates: Coords,
  now: Date = new Date(),
  method: CalculationMethodId = 'MWL',
): {
  current: { key: PrayerKey; time: Date } | null;
  next: { key: PrayerKey; time: Date; tomorrow: boolean };
} {
  const today = computeDayTimes(coordinates, now, method);

  // Avant l'heure de Fajr → on attend Fajr, rien « en cours ».
  if (now < today.times.fajr) {
    return { current: null, next: { key: 'fajr', time: today.times.fajr, tomorrow: false } };
  }

  // Cherche la dernière prière déjà passée (= en cours) et la suivante.
  for (let i = 0; i < today.ordered.length; i++) {
    const item = today.ordered[i];
    const nextItem = today.ordered[i + 1];
    if (nextItem && now >= item.time && now < nextItem.time) {
      return {
        current: { key: item.key, time: item.time },
        next: { key: nextItem.key, time: nextItem.time, tomorrow: false },
      };
    }
  }

  // Après Isha : en cours = Isha, prochaine = Fajr de demain.
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowTimes = computeDayTimes(coordinates, tomorrow, method);
  return {
    current: { key: 'isha', time: today.times.isha },
    next: { key: 'fajr', time: tomorrowTimes.times.fajr, tomorrow: true },
  };
}

/** Direction de la Qibla (degrés depuis le Nord) pour des coordonnées. */
export function getQiblaDirection(coordinates: Coords): number {
  return Qibla(new Coordinates(coordinates.latitude, coordinates.longitude));
}

/** Formate une Date en HH:MM (24 h, deux chiffres). */
export function formatTime(date: Date): string {
  return date.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

/**
 * Localisation de l'utilisateur (expo-location).
 *
 * Stratégie : on demande la permission ; si elle est refusée OU si l'on tourne
 * en émulateur sans position, on retombe sur les coordonnées de Lyon en dur.
 * Cela permet de tester l'application sans GPS réel.
 */
import * as Location from 'expo-location';

import type { Coords } from '@/services/prayer/types';

/** Coordonnées de repli : Grande Mosquée de Lyon (quartier Lyon 8e). */
export const LYON_COORDS: Coords = { latitude: 45.7589, longitude: 4.8696 };

export interface LocationResult {
  coords: Coords;
  /** true si on a utilisé le repli Lyon plutôt qu'une vraie position. */
  isFallback: boolean;
}

/**
 * Récupère la position courante, avec repli Lyon si indisponible.
 * Ne lève jamais d'exception : renvoie toujours des coordonnées exploitables.
 */
export async function getCoordinates(): Promise<LocationResult> {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      return { coords: LYON_COORDS, isFallback: true };
    }
    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    return {
      coords: {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      },
      isFallback: false,
    };
  } catch {
    // Émulateur sans GPS, timeout, etc. → repli Lyon.
    return { coords: LYON_COORDS, isFallback: true };
  }
}

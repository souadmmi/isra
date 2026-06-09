/**
 * Petits utilitaires géographiques (distance à vol d'oiseau, formatage).
 * La direction de la Qibla est calculée à part dans le service prière.
 */
import type { Coords } from '@/services/prayer/types';

const R = 6371; // rayon terrestre (km)
const toRad = (d: number) => (d * Math.PI) / 180;

/** Distance Haversine entre deux points (km). */
export function distanceKm(a: Coords, b: Coords): number {
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** « 1.2 km » ou « 450 m ». */
export function formatDistance(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

/** Estimation du temps de trajet en voiture (ville ≈ 25 km/h). */
export function driveMinutes(km: number): number {
  return Math.max(1, Math.round((km / 25) * 60));
}

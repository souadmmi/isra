/**
 * Ouverture d'apps externes via Linking : itinéraire (Maps natif) et appel.
 */
import { Linking, Platform } from 'react-native';

import type { Coords } from '@/services/prayer/types';

/** Ouvre l'itinéraire vers des coordonnées dans l'app de cartes du téléphone. */
export function openDirections(coords: Coords, label: string) {
  const latLng = `${coords.latitude},${coords.longitude}`;
  const url =
    Platform.select({
      ios: `maps://?daddr=${latLng}&q=${encodeURIComponent(label)}`,
      android: `geo:${latLng}?q=${latLng}(${encodeURIComponent(label)})`,
    }) ?? `https://www.google.com/maps/dir/?api=1&destination=${latLng}`;
  Linking.openURL(url).catch(() => {
    Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${latLng}`);
  });
}

/** Lance un appel téléphonique. */
export function callPhone(phone: string) {
  Linking.openURL(`tel:${phone}`).catch(() => {});
}

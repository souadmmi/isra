/**
 * Mosquées mockées autour de Lyon (cette phase est 100 % locale, sans backend).
 * Coordonnées plausibles + position décorative sur la carte stylisée (en %).
 */
import type { Coords } from '@/services/prayer/types';

export interface Mosque {
  id: string;
  name: string;
  address: string;
  phone: string;
  coords: Coords;
  /** Position sur la carte stylisée (décorative, non géographique). */
  mapTop: string;
  mapLeft: string;
}

export const MOSQUES: Mosque[] = [
  {
    id: 'grande-mosquee-lyon',
    name: 'Grande Mosquée de Lyon',
    address: '146 Bd Pinel, 69008 Lyon',
    phone: '0478760023',
    coords: { latitude: 45.7325, longitude: 4.879 },
    mapTop: '42%',
    mapLeft: '62%',
  },
  {
    id: 'othmane',
    name: 'Mosquée Othmane',
    address: '12 rue de la République, 69200 Vénissieux',
    phone: '0472001122',
    coords: { latitude: 45.7, longitude: 4.887 },
    mapTop: '28%',
    mapLeft: '28%',
  },
  {
    id: 'as-salam',
    name: 'Mosquée As-Salam',
    address: '88 cours Émile Zola, 69100 Villeurbanne',
    phone: '0478003344',
    coords: { latitude: 45.771, longitude: 4.88 },
    mapTop: '76%',
    mapLeft: '23%',
  },
  {
    id: 'al-falah',
    name: 'Mosquée Al-Falah',
    address: '5 rue Sébastien Gryphe, 69007 Lyon',
    phone: '0478005566',
    coords: { latitude: 45.745, longitude: 4.84 },
    mapTop: '30%',
    mapLeft: '82%',
  },
  {
    id: 'al-imane',
    name: 'Mosquée Al-Imane',
    address: '24 avenue Franklin Roosevelt, 69500 Bron',
    phone: '0478007788',
    coords: { latitude: 45.74, longitude: 4.91 },
    mapTop: '78%',
    mapLeft: '78%',
  },
];

export function getMosque(id: string): Mosque | undefined {
  return MOSQUES.find((m) => m.id === id);
}

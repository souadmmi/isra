/**
 * Métadonnées des 5 prières quotidiennes : noms, ambiances (dégradés) et
 * phrases contextuelles. Source de vérité unique réutilisée par l'accueil,
 * les icônes de liste, les écrans de blocage/focus et le tracker.
 *
 * Les dégradés sont extraits au pixel près des prototypes (écran `blocage`
 * pour l'ambiance plein écran, `home` pour les petites icônes de liste).
 */

export type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

/** Type d'éléments célestes affichés par-dessus l'ambiance. */
export type Celestial =
  | 'stars-dawn' // étoiles éparses (Fajr)
  | 'sun-zenith' // soleil au zénith + halos (Dhuhr)
  | 'sun-asr' // soleil déclinant (Asr)
  | 'stars-dusk' // étoiles naissantes (Maghrib)
  | 'moon-stars'; // croissant + étoiles scintillantes (Isha)

/** Un dégradé prêt à passer à expo-linear-gradient. */
export interface Gradient {
  colors: string[];
  locations: number[];
}

export interface PrayerMeta {
  key: PrayerKey;
  /** Ordre dans la journée (0 = Fajr … 4 = Isha). */
  order: number;
  name: string;
  arabic: string;
  meaning: string;
  /** Ambiance plein écran (hero accueil, blocage, focus). */
  gradient: Gradient;
  /** Petite icône carrée des listes (home, tracker). */
  iconGradient: Gradient;
  celestial: Celestial;
  /** Phrase affichée sur l'écran de blocage. */
  blockingPhrase: string;
  /** Phrase affichée sur l'écran focus (pendant la prière). */
  focusPhrase: string;
}

export const PRAYERS: Record<PrayerKey, PrayerMeta> = {
  fajr: {
    key: 'fajr',
    order: 0,
    name: 'Fajr',
    arabic: 'الفجر',
    meaning: 'Aube',
    gradient: {
      colors: [
        '#0a0e2e', '#14123c', '#221248', '#321448', '#46184a',
        '#631e48', '#862844', '#aa3038', '#c83a28', '#e85220', '#ff6e25',
      ],
      locations: [0, 0.12, 0.22, 0.32, 0.45, 0.55, 0.65, 0.75, 0.84, 0.92, 1],
    },
    iconGradient: {
      colors: ['#0a0e2e', '#221248', '#631e48', '#c83a28', '#ff6e25'],
      locations: [0, 0.25, 0.55, 0.8, 1],
    },
    celestial: 'stars-dawn',
    blockingPhrase: "Le jour s'éveille, élève ton cœur.",
    focusPhrase: "Le jour s'éveille avec toi.",
  },
  dhuhr: {
    key: 'dhuhr',
    order: 1,
    name: 'Dhuhr',
    arabic: 'الظهر',
    meaning: 'Zénith',
    gradient: {
      colors: ['#1280cf', '#2e9bdc', '#5cb3e5', '#8accef'],
      locations: [0, 0.3, 0.6, 1],
    },
    iconGradient: {
      colors: ['#1280cf', '#5cb3e5', '#8accef'],
      locations: [0, 0.6, 1],
    },
    celestial: 'sun-zenith',
    blockingPhrase: "Le soleil est à son zénith. C'est l'heure.",
    focusPhrase: 'Pose tout, le monde peut attendre.',
  },
  asr: {
    key: 'asr',
    order: 2,
    name: 'Asr',
    arabic: 'العصر',
    meaning: 'Après-midi',
    gradient: {
      colors: [
        '#2e85c8', '#4895d0', '#70a8d0', '#9ab2bc',
        '#c2a878', '#d89c50', '#d4842c', '#b8651e', '#985020',
      ],
      locations: [0, 0.15, 0.3, 0.45, 0.58, 0.7, 0.82, 0.94, 1],
    },
    iconGradient: {
      colors: ['#2e85c8', '#70a8d0', '#c2a878', '#d4842c'],
      locations: [0, 0.35, 0.65, 1],
    },
    celestial: 'sun-asr',
    blockingPhrase: "La lumière dorée s'incline. Prosterne-toi.",
    focusPhrase: "La lumière dorée t'enveloppe.",
  },
  maghrib: {
    key: 'maghrib',
    order: 3,
    name: 'Maghrib',
    arabic: 'المغرب',
    meaning: 'Coucher',
    gradient: {
      colors: [
        '#0C0619', '#1a0a24', '#3a0d22', '#580D1F', '#781820',
        '#9a1f1d', '#b8281c', '#d33a1a', '#E8551B', '#F8A14D',
      ],
      locations: [0, 0.12, 0.25, 0.35, 0.45, 0.55, 0.65, 0.75, 0.85, 1],
    },
    iconGradient: {
      colors: ['#0C0619', '#580D1F', '#b8281c', '#E8551B', '#F8A14D'],
      locations: [0, 0.35, 0.65, 0.85, 1],
    },
    celestial: 'stars-dusk',
    blockingPhrase: 'Le soleil se couche. Tourne-toi vers Allah.',
    focusPhrase: 'Prends ton temps.',
  },
  isha: {
    key: 'isha',
    order: 4,
    name: 'Isha',
    arabic: 'العشاء',
    meaning: 'Nuit',
    gradient: {
      colors: ['#02040f', '#060920', '#0a0d28', '#0c1030'],
      locations: [0, 0.35, 0.7, 1],
    },
    iconGradient: {
      colors: ['#02040f', '#060920', '#0a0d28', '#0c1030'],
      locations: [0, 0.35, 0.7, 1],
    },
    celestial: 'moon-stars',
    blockingPhrase: 'La nuit enveloppe la terre. Ferme la journée.',
    focusPhrase: 'La nuit veille en silence.',
  },
};

/** Les prières dans l'ordre chronologique de la journée. */
export const PRAYER_ORDER: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

/** Liste ordonnée des métadonnées (raccourci pratique pour les .map). */
export const PRAYER_LIST: PrayerMeta[] = PRAYER_ORDER.map((k) => PRAYERS[k]);

/**
 * Éléments célestes affichés par-dessus l'ambiance du hero, selon la PROCHAINE
 * prière (reproduit les décorations du prototype `home` : soleil au zénith,
 * soleil déclinant, soleil couchant, croissant + étoiles, étoiles d'aube).
 *
 * Les dégradés radiaux du proto sont approximés par des cercles concentriques
 * (compatibles iOS + Android, contrairement aux box-shadow colorées).
 */
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import type { PrayerKey } from '@/theme/prayers';

/** Soleil : halos concentriques + cœur dégradé. */
function Sun({
  size,
  core,
  halo,
}: {
  size: number;
  core: [string, string];
  halo: string;
}) {
  const rings = [
    { d: size + 88, o: 0.05 },
    { d: size + 52, o: 0.1 },
    { d: size + 26, o: 0.18 },
  ];
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      {rings.map((r) => (
        <View
          key={r.d}
          style={{
            position: 'absolute',
            width: r.d,
            height: r.d,
            borderRadius: r.d / 2,
            backgroundColor: halo,
            opacity: r.o,
          }}
        />
      ))}
      <LinearGradient
        colors={core}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={{ width: size, height: size, borderRadius: size / 2 }}
      />
    </View>
  );
}

/** Croissant de lune : disque pâle « mordu » par un disque de la couleur du ciel. */
function Crescent({ size, maskColor }: { size: number; maskColor: string }) {
  return (
    <View style={{ width: size, height: size }}>
      <View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: '#f0eaca',
        }}
      />
      <View
        style={{
          position: 'absolute',
          top: -2,
          left: size * 0.16,
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: maskColor,
        }}
      />
    </View>
  );
}

/** Petites étoiles à positions fixes (en % de la zone). */
function Stars({ points }: { points: { top: string; left: string; s: number; o: number }[] }) {
  return (
    <>
      {points.map((p, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            top: p.top as any,
            left: p.left as any,
            width: p.s,
            height: p.s,
            borderRadius: p.s / 2,
            backgroundColor: '#fff',
            opacity: p.o,
          }}
        />
      ))}
    </>
  );
}

const DAWN_STARS = [
  { top: '14%', left: '16%', s: 2, o: 0.7 },
  { top: '24%', left: '30%', s: 1.5, o: 0.5 },
  { top: '18%', left: '64%', s: 2, o: 0.6 },
  { top: '30%', left: '80%', s: 1.5, o: 0.5 },
];

const DUSK_STARS = [
  { top: '16%', left: '14%', s: 2, o: 0.8 },
  { top: '28%', left: '26%', s: 1.5, o: 0.6 },
  { top: '40%', left: '42%', s: 1, o: 0.5 },
  { top: '20%', left: '58%', s: 2, o: 0.8 },
  { top: '46%', left: '70%', s: 1, o: 0.5 },
];

interface CelestialProps {
  /** Prière dont on représente le ciel (= la prochaine prière). */
  prayer: PrayerKey;
  /** Couleur du ciel derrière (pour « mordre » le croissant). */
  skyColor: string;
}

export function Celestial({ prayer, skyColor }: CelestialProps) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {prayer === 'fajr' && (
        <>
          <Stars points={DAWN_STARS} />
          <View style={{ position: 'absolute', bottom: 24, right: 28 }}>
            <Sun size={38} core={['#ffaa55', '#cc4422']} halo="#ffaa55" />
          </View>
        </>
      )}

      {prayer === 'dhuhr' && (
        <View style={{ position: 'absolute', top: 70, left: '50%', marginLeft: -28 }}>
          <Sun size={56} core={['#fff8d0', '#ffb800']} halo="#fff" />
        </View>
      )}

      {prayer === 'asr' && (
        <View style={{ position: 'absolute', top: 60, right: 36 }}>
          <Sun size={50} core={['#ffe085', '#d99818']} halo="#ffc850" />
        </View>
      )}

      {prayer === 'maghrib' && (
        <View style={{ position: 'absolute', bottom: 30, right: 40 }}>
          <Sun size={50} core={['#ffce80', '#e85d20']} halo="#ff9a40" />
        </View>
      )}

      {prayer === 'isha' && (
        <>
          <Stars points={DUSK_STARS} />
          <View style={{ position: 'absolute', top: 46, right: 32 }}>
            <Crescent size={48} maskColor={skyColor} />
          </View>
        </>
      )}
    </View>
  );
}

/**
 * Hero de l'accueil : ambiance (dégradé) de la PROCHAINE prière, compte à
 * rebours live, et bandeau « X EN COURS · <mosquée> ».
 * Reproduit l'en-tête du prototype `home`.
 */
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Text } from '@/components/Text';
import { Font } from '@/theme/fonts';
import { PRAYERS } from '@/theme/prayers';
import { useTheme } from '@/theme/useTheme';
import type { PrayerClock } from '@/hooks/usePrayerClock';
import { Celestial } from './Celestial';

const HERO_BODY = 288;

/** Point clignotant du bandeau « en cours ». */
function PulsingDot() {
  const opacity = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.4, duration: 1000, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 1000, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);
  return <Animated.View style={[styles.dot, { opacity }]} />;
}

interface HeroProps {
  clock: PrayerClock;
  mosqueName: string;
}

export function Hero({ clock, mosqueName }: HeroProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const next = PRAYERS[clock.next.key];
  const { gradient } = next;
  const [seg1, seg2] = clock.countdown;

  return (
    <View style={{ height: HERO_BODY + insets.top }}>
      {/* Ambiance de la prochaine prière */}
      <LinearGradient
        colors={gradient.colors as [string, string, ...string[]]}
        locations={gradient.locations as [number, number, ...number[]]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Celestial prayer={clock.next.key} skyColor={gradient.colors[0]} />

      {/* Fondu vers le fond du thème en bas du hero */}
      <LinearGradient
        colors={['transparent', theme.background]}
        style={styles.fade}
        pointerEvents="none"
      />

      {/* Contenu */}
      <View style={{ paddingTop: insets.top + 18, paddingHorizontal: 28 }}>
        <Text style={styles.label}>PROCHAINE PRIÈRE</Text>
        <View style={styles.nameRow}>
          <Text style={styles.arabic}>{next.arabic}</Text>
          <Text style={styles.latin}>
            {next.name}
            {clock.next.tomorrow ? ' (demain)' : ''}
          </Text>
        </View>

        <View style={styles.countdown}>
          <Text style={styles.cdValue}>{seg1.value}</Text>
          <Text style={styles.cdUnit}>{seg1.unit}</Text>
          <Text style={styles.cdSep}>·</Text>
          <Text style={styles.cdValue}>{seg2.value}</Text>
          <Text style={styles.cdUnit}>{seg2.unit}</Text>
        </View>
      </View>

      {/* Bandeau bas : en cours · mosquée */}
      <View style={[styles.tag, { bottom: 50 }]}>
        <View style={styles.tagLeft}>
          {clock.current ? (
            <>
              <PulsingDot />
              <Text style={styles.tagText}>
                {PRAYERS[clock.current.key].name.toUpperCase()} EN COURS
              </Text>
            </>
          ) : (
            <Text style={styles.tagText}>À VENIR</Text>
          )}
        </View>
        <Text style={styles.tagText}>{mosqueName}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 120 },
  label: {
    fontFamily: Font.regular,
    fontSize: 10,
    letterSpacing: 3.5,
    color: 'rgba(255,255,255,0.7)',
    marginBottom: 4,
  },
  nameRow: { flexDirection: 'row', alignItems: 'baseline', marginBottom: 12 },
  arabic: { fontFamily: Font.arabicBold, fontSize: 32, color: '#fff', lineHeight: 40 },
  latin: { fontFamily: Font.light, fontSize: 16, color: 'rgba(255,255,255,0.7)', marginLeft: 8 },
  countdown: { flexDirection: 'row', alignItems: 'baseline' },
  cdValue: {
    fontFamily: Font.thin,
    fontSize: 64,
    color: '#fff',
    letterSpacing: -2,
    lineHeight: 68,
  },
  cdUnit: { fontFamily: Font.extraLight, fontSize: 18, color: 'rgba(255,255,255,0.8)', marginLeft: 3 },
  cdSep: { fontFamily: Font.thin, fontSize: 44, color: 'rgba(255,255,255,0.45)', marginHorizontal: 6 },
  tag: {
    position: 'absolute',
    left: 24,
    right: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tagLeft: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#fff',
  },
  tagText: {
    fontFamily: Font.regular,
    fontSize: 11,
    letterSpacing: 1.5,
    color: '#fff',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
});

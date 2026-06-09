/**
 * Écran Focus — après « Je vais prier maintenant ».
 *
 * Bismillah animé (fondu), cercles de respiration concentriques, décompte des
 * minutes de blocage, phrase d'accompagnement. Deux actions : « J'ai terminé ma
 * prière » (confirme + débloque + retour accueil) et « Annuler » (retour blocage).
 */
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrayerBackdrop } from '@/components/PrayerBackdrop';
import { usePrayerClock } from '@/hooks/usePrayerClock';
import { confirmPrayed } from '@/services/blocking/blockingController';
import { Font } from '@/theme/fonts';
import { PRAYERS, type PrayerKey } from '@/theme/prayers';
import { useBlockingStore } from '@/store/useBlockingStore';
import { useLocationStore } from '@/store/useLocationStore';
import { useSettingsStore } from '@/store/useSettingsStore';

/** Cercles concentriques qui « respirent » (scale + opacité en boucle). */
function BreathingCircles({ minutes }: { minutes: number }) {
  const rings = [useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current];

  useEffect(() => {
    const loops = rings.map((v, i) => {
      const anim = Animated.loop(
        Animated.sequence([
          Animated.timing(v, { toValue: 1, duration: 4000, useNativeDriver: true }),
          Animated.timing(v, { toValue: 0, duration: 4000, useNativeDriver: true }),
        ]),
      );
      // Décalage entre les anneaux.
      const t = setTimeout(() => anim.start(), i * 1000);
      return { anim, t };
    });
    return () => loops.forEach((l) => { clearTimeout(l.t); l.anim.stop(); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.breath}>
      {rings.map((v, i) => (
        <Animated.View
          key={i}
          style={[
            styles.ring,
            {
              opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0.15] }),
              transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.18] }) }],
            },
          ]}
        />
      ))}
      <View style={styles.breathCenter}>
        <Text style={styles.minutes}>{minutes}</Text>
        <Text style={styles.minutesUnit}>MINUTES</Text>
      </View>
    </View>
  );
}

export default function FocusScreen() {
  const insets = useSafeAreaInsets();
  const coords = useLocationStore((s) => s.coords);
  const method = useSettingsStore((s) => s.calculationMethod);
  const storePrayer = useBlockingStore((s) => s.prayer);
  const durationMin = useBlockingStore((s) => s.durationMin);

  const clock = usePrayerClock(coords, method);
  const prayer: PrayerKey = storePrayer ?? clock.current?.key ?? 'fajr';
  const meta = PRAYERS[prayer];

  // Décompte des minutes restantes du focus.
  const startRef = useRef(Date.now());
  const [remaining, setRemaining] = useState(durationMin);
  useEffect(() => {
    const id = setInterval(() => {
      const elapsedSec = (Date.now() - startRef.current) / 1000;
      setRemaining(Math.max(0, Math.ceil(durationMin - elapsedSec / 60)));
    }, 1000);
    return () => clearInterval(id);
  }, [durationMin]);

  const onFinish = () => {
    confirmPrayed(prayer, clock.day.times[prayer]);
    router.dismissAll();
  };

  return (
    <View style={{ flex: 1 }}>
      <PrayerBackdrop prayer={prayer} />

      <View style={[styles.content, { paddingTop: insets.top + 50 }]}>
        <Text style={styles.bismillah}>بِسْمِ اللَّهِ</Text>
        <BreathingCircles minutes={remaining} />
        <Text style={styles.phrase}>
          {meta.focusPhrase}
          {'\n'}Toutes les apps sont en pause.
        </Text>
      </View>

      <View style={[styles.actions, { paddingBottom: insets.bottom + 22 }]}>
        <Pressable style={styles.btnFinish} onPress={onFinish}>
          <Text style={styles.btnFinishText}>J'ai terminé ma prière</Text>
        </Pressable>
        <Pressable style={styles.btnCancel} onPress={() => router.back()}>
          <Text style={styles.btnCancelText}>Annuler</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, alignItems: 'center', paddingHorizontal: 22 },
  bismillah: {
    fontFamily: Font.arabic,
    fontSize: 26,
    color: 'rgba(255,255,255,0.85)',
    letterSpacing: 1,
    marginBottom: 36,
  },
  breath: { width: 180, height: 180, alignItems: 'center', justifyContent: 'center', marginBottom: 26 },
  ring: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  breathCenter: { alignItems: 'center' },
  minutes: { fontFamily: Font.thin, fontSize: 72, color: '#fff', lineHeight: 76, letterSpacing: -2 },
  minutesUnit: { fontFamily: Font.light, fontSize: 9, letterSpacing: 4, color: 'rgba(255,255,255,0.7)' },
  phrase: {
    fontFamily: Font.serifItalic,
    fontSize: 15,
    color: 'rgba(255,255,255,0.9)',
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: 240,
  },
  actions: { paddingHorizontal: 22, alignItems: 'center', gap: 4 },
  btnFinish: {
    backgroundColor: 'rgba(0,0,0,0.32)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    borderRadius: 100,
    paddingVertical: 12,
    paddingHorizontal: 26,
  },
  btnFinishText: { fontFamily: Font.medium, fontSize: 13, color: '#fff' },
  btnCancel: { paddingVertical: 8, paddingHorizontal: 16 },
  btnCancelText: { fontFamily: Font.regular, fontSize: 10, letterSpacing: 1, color: 'rgba(255,255,255,0.45)' },
});

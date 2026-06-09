/**
 * Écran de blocage plein écran (par-dessus tout).
 *
 * Ambiance de la prière en cours, pastille « <app> en pause », nom arabe en
 * grand, phrase contextuelle, minuteur vers la prochaine prière, silhouette de
 * mosquée et 3 actions : prier maintenant / rappel 5 min / j'ai déjà prié.
 * Mode strict : seul « Je vais prier maintenant » (→ focus) débloque.
 */
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PrayerBackdrop } from '@/components/PrayerBackdrop';
import { usePrayerClock } from '@/hooks/usePrayerClock';
import {
  canSnooze,
  confirmPrayed,
  MAX_REPORTS,
  snoozeBlocking,
} from '@/services/blocking/blockingController';
import { Font } from '@/theme/fonts';
import { PRAYERS, type PrayerKey } from '@/theme/prayers';
import { useBlockingStore } from '@/store/useBlockingStore';
import { useLocationStore } from '@/store/useLocationStore';
import { useSettingsStore } from '@/store/useSettingsStore';

function durationLabel(from: Date, to: Date): string {
  const ms = Math.max(0, to.getTime() - from.getTime());
  const h = Math.floor(ms / 3_600_000);
  const m = Math.floor((ms % 3_600_000) / 60_000);
  return h >= 1 ? `${h}h ${m}m` : `${m}m`;
}

export default function BlocageScreen() {
  const insets = useSafeAreaInsets();
  const coords = useLocationStore((s) => s.coords);
  const method = useSettingsStore((s) => s.calculationMethod);
  const strictMode = useSettingsStore((s) => s.strictMode);

  const storePrayer = useBlockingStore((s) => s.prayer);
  const blockedApps = useBlockingStore((s) => s.blockedApps);
  const reportCount = useBlockingStore((s) => s.reportCount);

  const clock = usePrayerClock(coords, method);
  // Prière bloquée : celle du store, sinon la prière en cours, sinon Fajr.
  const prayer: PrayerKey = storePrayer ?? clock.current?.key ?? 'fajr';
  const meta = PRAYERS[prayer];
  const adhanTime = clock.day.times[prayer];

  const appName = blockedApps[0]?.name ?? 'Tes apps';
  const showSnooze = canSnooze(strictMode);
  const showAlready = !strictMode;
  const firm = reportCount >= MAX_REPORTS;

  const onPrayNow = () => router.push('/focus');
  const onSnooze = () => {
    snoozeBlocking();
    router.back();
  };
  const onAlready = () => {
    confirmPrayed(prayer, adhanTime);
    router.back();
  };

  return (
    <View style={{ flex: 1 }}>
      <PrayerBackdrop prayer={prayer} />

      {/* Pastille « app en pause » */}
      <View style={[styles.pill, { top: insets.top + 14 }]}>
        <View style={styles.pillDot} />
        <Text style={styles.pillText}>{appName} en pause</Text>
      </View>

      {/* Contenu central */}
      <View style={styles.center}>
        <Text style={styles.arabic}>{meta.arabic}</Text>
        <View style={styles.divider} />
        <Text style={styles.phrase}>{meta.blockingPhrase}</Text>
        {firm && (
          <Text style={styles.firm}>
            Tu as déjà reporté {MAX_REPORTS} fois. Il est temps de prier.
          </Text>
        )}
      </View>

      {/* Minuteur prochaine prière */}
      <View style={styles.timer}>
        <Text style={styles.timerLabel}>PROCHAINE PRIÈRE</Text>
        <View style={styles.timerRow}>
          <Text style={styles.timerNext}>{PRAYERS[clock.next.key].arabic}</Text>
          <View style={styles.timerSep} />
          <Text style={styles.timerValue}>{durationLabel(clock.now, clock.next.time)}</Text>
        </View>
      </View>

      {/* Actions */}
      <View style={[styles.actions, { paddingBottom: insets.bottom + 18 }]}>
        <Pressable style={[styles.btn, styles.btnPrimary]} onPress={onPrayNow}>
          <Text style={styles.btnPrimaryText}>Je vais prier maintenant</Text>
        </Pressable>

        {showSnooze && (
          <Pressable style={[styles.btn, styles.btnSecondary]} onPress={onSnooze}>
            <Text style={styles.btnSecondaryText}>Rappel dans 5 minutes</Text>
          </Pressable>
        )}

        {showAlready && (
          <Pressable style={styles.btnAlready} onPress={onAlready}>
            <Text style={styles.btnAlreadyText}>✓ J'ai déjà prié</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

// Note : on utilise le Text natif (texte blanc fixe sur l'ambiance), pas le
// composant thématisé qui s'adapterait au thème clair/sombre.
const styles = StyleSheet.create({
  pill: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingVertical: 5,
    paddingHorizontal: 12,
    borderRadius: 100,
    backgroundColor: 'rgba(0,0,0,0.32)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  pillDot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: '#ff5a5a' },
  pillText: { fontFamily: Font.regular, fontSize: 11, color: 'rgba(255,255,255,0.85)' },

  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 36 },
  arabic: {
    fontFamily: Font.arabicBold,
    fontSize: 52,
    color: '#fff',
    marginBottom: 18,
    textAlign: 'center',
  },
  divider: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: 'rgba(255,255,255,0.5)', marginBottom: 18 },
  phrase: {
    fontFamily: Font.serifItalic,
    fontSize: 18,
    color: 'rgba(255,255,255,0.95)',
    textAlign: 'center',
    lineHeight: 26,
  },
  firm: {
    fontFamily: Font.medium,
    fontSize: 13,
    color: '#ffd9a0',
    textAlign: 'center',
    marginTop: 16,
  },

  timer: { alignItems: 'center', gap: 6, marginBottom: 18 },
  timerLabel: { fontFamily: Font.regular, fontSize: 9, letterSpacing: 3, color: 'rgba(255,255,255,0.4)' },
  timerRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  timerNext: { fontFamily: Font.arabic, fontSize: 16, color: 'rgba(255,255,255,0.85)' },
  timerSep: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: 'rgba(255,255,255,0.35)' },
  timerValue: {
    fontFamily: Font.extraLight,
    fontSize: 16,
    color: 'rgba(255,255,255,0.95)',
    letterSpacing: 1,
  },

  actions: { paddingHorizontal: 28, gap: 8 },
  btn: { borderRadius: 12, paddingVertical: 13, paddingHorizontal: 16, alignItems: 'center', borderWidth: 1 },
  btnPrimary: { backgroundColor: 'rgba(0,0,0,0.42)', borderColor: 'rgba(255,255,255,0.2)' },
  btnPrimaryText: { fontFamily: Font.medium, fontSize: 14, color: '#fff' },
  btnSecondary: { backgroundColor: 'rgba(0,0,0,0.32)', borderColor: 'rgba(255,255,255,0.15)' },
  btnSecondaryText: { fontFamily: Font.regular, fontSize: 13, color: 'rgba(255,255,255,0.95)' },
  btnAlready: {
    alignSelf: 'center',
    marginTop: 3,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
  },
  btnAlreadyText: { fontFamily: Font.regular, fontSize: 11, color: 'rgba(255,255,255,0.75)' },
});

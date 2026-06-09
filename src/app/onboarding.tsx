/**
 * Onboarding — 7 écrans.
 *
 * Bienvenue → Profil → Permission localisation → Mosquée de référence →
 * Permission apps (simulée) → Sélection des apps → Premium (skippable).
 * Halo doré, dots de progression. Les choix sont écrits directement dans les
 * stores persistés ; « terminer » marque l'onboarding comme complété.
 */
import * as Location from 'expo-location';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Icon, Text } from '@/components';
import { BLOCKABLE_APPS } from '@/data/apps';
import { MOSQUES } from '@/data/mosques';
import { Font } from '@/theme/fonts';
import { Radius, Spacing } from '@/theme/layout';
import { useResolvedThemeName, useTheme } from '@/theme/useTheme';
import { useBlockingStore } from '@/store/useBlockingStore';
import { useLocationStore } from '@/store/useLocationStore';
import { useMosqueStore } from '@/store/useMosqueStore';
import { useOnboardingStore, type Gender, type PracticeLevel } from '@/store/useOnboardingStore';

const STEPS = 7;

/** Halo doré décoratif en haut de l'écran. */
function Halo() {
  return (
    <View style={styles.haloWrap} pointerEvents="none">
      {[260, 180, 110].map((d, i) => (
        <View
          key={d}
          style={{
            position: 'absolute',
            width: d,
            height: d,
            borderRadius: d / 2,
            backgroundColor: '#d89c50',
            opacity: [0.05, 0.08, 0.12][i],
          }}
        />
      ))}
    </View>
  );
}

function Dots({ step }: { step: number }) {
  const theme = useTheme();
  return (
    <View style={styles.dots}>
      {Array.from({ length: STEPS }).map((_, i) => (
        <View
          key={i}
          style={{
            width: i === step ? 18 : 6,
            height: 6,
            borderRadius: 3,
            backgroundColor: i === step ? theme.accent : theme.surfaceBorder,
          }}
        />
      ))}
    </View>
  );
}

/** Puce sélectionnable (profil, mosquée…). */
function Choice({ label, sub, selected, onPress }: { label: string; sub?: string; selected: boolean; onPress: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.choice,
        {
          backgroundColor: selected ? theme.accentSoft : theme.surface,
          borderColor: selected ? theme.accent : theme.surfaceBorder,
        },
      ]}>
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong" color={selected ? 'accent' : 'primary'}>
          {label}
        </Text>
        {sub && (
          <Text variant="caption" color="secondary">
            {sub}
          </Text>
        )}
      </View>
      {selected && <Icon name="check" size={16} color={theme.accent} />}
    </Pressable>
  );
}

export default function OnboardingScreen() {
  const theme = useTheme();
  const dark = useResolvedThemeName() === 'dark';
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);

  const { gender, practiceLevel, setGender, setPracticeLevel, complete } = useOnboardingStore();
  const { referenceId, setReference } = useMosqueStore();
  const blockedApps = useBlockingStore((s) => s.blockedApps);
  const loadLocation = useLocationStore((s) => s.load);

  const [selectedApps, setSelectedApps] = useState<Set<string>>(
    () => new Set(blockedApps.map((a) => a.id)),
  );

  const next = () => setStep((s) => Math.min(STEPS - 1, s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));

  const finish = () => {
    useBlockingStore.setState({ blockedApps: BLOCKABLE_APPS.filter((a) => selectedApps.has(a.id)) });
    complete();
    router.replace('/');
  };

  const askLocation = async () => {
    await Location.requestForegroundPermissionsAsync();
    loadLocation();
    next();
  };

  const toggleApp = (id: string) =>
    setSelectedApps((prev) => {
      const n = new Set(prev);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <LinearGradient
        colors={[dark ? 'rgba(216,156,80,0.12)' : 'rgba(216,156,80,0.2)', 'transparent']}
        style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 320 }}
      />
      <Halo />

      <View style={{ paddingTop: insets.top + 16, alignItems: 'center' }}>
        <Dots step={step} />
      </View>

      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingHorizontal: Spacing.xl, paddingTop: 24, paddingBottom: 16 }}
        showsVerticalScrollIndicator={false}>
        {/* 1 — Bienvenue */}
        {step === 0 && (
          <View style={styles.center}>
            <Text style={styles.bigArabic}>﷽</Text>
            <Text variant="title" style={{ fontSize: 28, textAlign: 'center', marginTop: 16 }}>
              Bienvenue sur BlockAppli
            </Text>
            <Text variant="body" color="secondary" style={{ textAlign: 'center', marginTop: 12, lineHeight: 22, maxWidth: 300 }}>
              Ne manque plus tes 5 prières. À chaque adhan, tes apps de divertissement se mettent en pause — avec douceur, jamais par la contrainte.
            </Text>
          </View>
        )}

        {/* 2 — Profil */}
        {step === 1 && (
          <View style={{ gap: Spacing.xl }}>
            <StepTitle title="Parle-nous de toi" sub="Pour adapter l'accompagnement." />
            <View style={{ gap: Spacing.sm }}>
              <Text variant="label" color="tertiary">Genre</Text>
              {(['femme', 'homme'] as const).map((g) => (
                <Choice key={g} label={g === 'femme' ? 'Femme' : 'Homme'} selected={gender === g} onPress={() => setGender(g as Gender)} />
              ))}
            </View>
            <View style={{ gap: Spacing.sm }}>
              <Text variant="label" color="tertiary">Niveau de pratique</Text>
              {([
                ['debutant', 'Débutant·e', 'Je commence, accompagne-moi'],
                ['regulier', 'Régulier·ère', 'Je prie souvent'],
                ['assidu', 'Assidu·e', 'Je veux la perfection'],
              ] as const).map(([id, label, sub]) => (
                <Choice key={id} label={label} sub={sub} selected={practiceLevel === id} onPress={() => setPracticeLevel(id as PracticeLevel)} />
              ))}
            </View>
          </View>
        )}

        {/* 3 — Permission localisation */}
        {step === 2 && (
          <View style={styles.center}>
            <IconBubble name="mosque" />
            <StepTitle center title="Ta position" sub="Pour calculer tes horaires de prière au plus juste, localement. Rien n'est envoyé sur internet." />
          </View>
        )}

        {/* 4 — Mosquée de référence */}
        {step === 3 && (
          <View style={{ gap: Spacing.lg }}>
            <StepTitle title="Ta mosquée de référence" sub="Tu pourras la changer à tout moment." />
            {MOSQUES.map((m) => (
              <Choice key={m.id} label={m.name} sub={m.address} selected={referenceId === m.id} onPress={() => setReference(m.id)} />
            ))}
          </View>
        )}

        {/* 5 — Permission apps (simulée) */}
        {step === 4 && (
          <View style={styles.center}>
            <IconBubble name="clock" />
            <StepTitle center title="Mettre les apps en pause" sub="BlockAppli a besoin d'autoriser la mise en pause des apps à l'heure des prières. (Étape simulée pour cette version.)" />
          </View>
        )}

        {/* 6 — Sélection des apps */}
        {step === 5 && (
          <View style={{ gap: Spacing.lg }}>
            <StepTitle title="Quelles apps mettre en pause ?" sub="Tu pourras ajuster plus tard." />
            <View style={{ gap: Spacing.sm }}>
              {BLOCKABLE_APPS.map((a) => (
                <Choice key={a.id} label={a.name} selected={selectedApps.has(a.id)} onPress={() => toggleApp(a.id)} />
              ))}
            </View>
          </View>
        )}

        {/* 7 — Premium */}
        {step === 6 && (
          <View style={{ gap: Spacing.lg }}>
            <View style={{ alignItems: 'center', gap: 8 }}>
              <IconBubble emoji="👑" />
              <Text variant="label" color="accent">BLOCKAPPLI PREMIUM</Text>
              <Text variant="title" style={{ fontSize: 24, textAlign: 'center' }}>
                Va plus loin dans ta régularité
              </Text>
            </View>
            {[
              'Statistiques avancées et historique illimité',
              'Applications bloquées en illimité',
              'Plusieurs mosquées favorites',
              'Choix du muezzin pour l\'adhan',
            ].map((b) => (
              <View key={b} style={styles.benefit}>
                <Icon name="check" size={14} color={theme.accent} />
                <Text variant="body" style={{ flex: 1 }}>{b}</Text>
              </View>
            ))}
            <View style={[styles.plan, { borderColor: theme.accent, backgroundColor: theme.accentSoft }]}>
              <View style={{ flex: 1 }}>
                <Text variant="bodyStrong">Annuel · 7 jours offerts</Text>
                <Text variant="caption" color="secondary">3,33 €/mois · facturé 39,99 €/an</Text>
              </View>
              <Text variant="bodyStrong" color="accent">−33%</Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Footer */}
      <View style={{ paddingHorizontal: Spacing.xl, paddingBottom: insets.bottom + 16, gap: 10 }}>
        <Button
          label={step === 0 ? 'Commencer' : step === 2 ? 'Autoriser ma position' : step === 6 ? 'Essayer gratuitement' : 'Continuer'}
          onPress={step === 2 ? askLocation : step === STEPS - 1 ? finish : next}
        />
        {step === 2 && <Button label="Plus tard" variant="ghost" onPress={next} />}
        {step === 6 && <Button label="Continuer en version gratuite" variant="ghost" onPress={finish} />}
        {step > 0 && step !== 6 && (
          <Pressable onPress={back} style={{ alignSelf: 'center', padding: 6 }}>
            <Text variant="caption" color="tertiary">Retour</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

function StepTitle({ title, sub, center }: { title: string; sub?: string; center?: boolean }) {
  return (
    <View style={{ gap: 8, alignItems: center ? 'center' : 'flex-start' }}>
      <Text variant="title" style={{ fontSize: 24, textAlign: center ? 'center' : 'left' }}>
        {title}
      </Text>
      {sub && (
        <Text variant="body" color="secondary" style={{ textAlign: center ? 'center' : 'left', lineHeight: 21, maxWidth: 320 }}>
          {sub}
        </Text>
      )}
    </View>
  );
}

function IconBubble({ name, emoji }: { name?: 'mosque' | 'clock'; emoji?: string }) {
  const theme = useTheme();
  return (
    <View style={[styles.bubble, { backgroundColor: theme.accentSoft, borderColor: theme.accentBorder }]}>
      {emoji ? <Text style={{ fontSize: 30 }}>{emoji}</Text> : name ? <Icon name={name} size={30} color={theme.accent} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  haloWrap: { position: 'absolute', top: -60, left: 0, right: 0, alignItems: 'center', justifyContent: 'center', height: 260 },
  dots: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 40 },
  bigArabic: { fontFamily: Font.arabicBold, fontSize: 60, color: '#d89c50' },
  choice: { flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 1, borderRadius: Radius.lg, paddingVertical: 13, paddingHorizontal: 16 },
  bubble: { width: 72, height: 72, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  benefit: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1.5, borderRadius: Radius.xl, padding: 14 },
});

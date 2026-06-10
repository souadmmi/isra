/**
 * Réglages — Jalon 6 (complet).
 *
 * Groupes : Apparence, Horaires, Blocage, Notifications & son, Personnel, Compte.
 * Toggles et sélecteurs branchés sur les stores persistés. Accès debug en bas.
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card, Icon, Text, type IconName } from '@/components';
import { getMosque } from '@/data/mosques';
import { NOTIFICATIONS_AVAILABLE } from '@/services/notifications/notifications';
import { CALCULATION_METHODS } from '@/services/prayer/types';
import { BottomNavInset, Radius, Spacing } from '@/theme/layout';
import { Palette } from '@/theme/colors';
import { useTheme } from '@/theme/useTheme';
import { useCycleStore } from '@/store/useCycleStore';
import { useMosqueStore } from '@/store/useMosqueStore';
import { useOnboardingStore } from '@/store/useOnboardingStore';
import {
  ADHAN_TYPES,
  BLOCKING_DURATIONS,
  REMINDER_OPTIONS,
  useSettingsStore,
} from '@/store/useSettingsStore';
import { useThemeStore, type ThemePreference } from '@/store/useThemeStore';

/* ----- Petits composants de réglage ----- */

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: Spacing.sm }}>
      <Text variant="label" color="tertiary" style={{ marginLeft: 4 }}>
        {title}
      </Text>
      <Card padded={false}>{children}</Card>
    </View>
  );
}

function RowIcon({ name }: { name: IconName }) {
  const theme = useTheme();
  return (
    <View style={{ width: 32, height: 32, borderRadius: 9, backgroundColor: theme.accentSoft, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={name} size={16} color={theme.accent} />
    </View>
  );
}

function Toggle({ value, onToggle }: { value: boolean; onToggle: () => void }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onToggle}
      style={{ width: 42, height: 25, borderRadius: 13, backgroundColor: value ? theme.accent : theme.surfaceBorder, justifyContent: 'center' }}>
      <View style={{ position: 'absolute', left: value ? 20 : 3, width: 19, height: 19, borderRadius: 10, backgroundColor: '#fff' }} />
    </Pressable>
  );
}

function Divider({ first }: { first?: boolean }) {
  const theme = useTheme();
  if (first) return null;
  return <View style={{ height: 1, backgroundColor: theme.separator, marginLeft: 60 }} />;
}

function Row({
  icon,
  title,
  sub,
  right,
  onPress,
  first,
}: {
  icon: IconName;
  title: string;
  sub?: string;
  right?: React.ReactNode;
  onPress?: () => void;
  first?: boolean;
}) {
  const theme = useTheme();
  return (
    <>
      <Divider first={first} />
      <Pressable
        onPress={onPress}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 13, paddingHorizontal: 15 }}>
        <RowIcon name={icon} />
        <View style={{ flex: 1 }}>
          <Text variant="bodyStrong" style={{ fontSize: 13.5 }}>{title}</Text>
          {sub && <Text variant="caption" color="tertiary">{sub}</Text>}
        </View>
        {right ?? (onPress ? <Icon name="chevron-right" size={16} color={theme.textTertiary} /> : null)}
      </Pressable>
    </>
  );
}

/** Ligne avec sélection : se déplie en puces de choix. */
function SelectRow<T extends string | number>({
  icon,
  title,
  sub,
  value,
  options,
  format,
  onSelect,
  first,
}: {
  icon: IconName;
  title: string;
  sub?: string;
  value: T;
  options: readonly T[];
  format: (v: T) => string;
  onSelect: (v: T) => void;
  first?: boolean;
}) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <>
      <Divider first={first} />
      <Pressable
        onPress={() => setOpen((o) => !o)}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 13, paddingVertical: 13, paddingHorizontal: 15 }}>
        <RowIcon name={icon} />
        <View style={{ flex: 1 }}>
          <Text variant="bodyStrong" style={{ fontSize: 13.5 }}>{title}</Text>
          {sub && <Text variant="caption" color="tertiary">{sub}</Text>}
        </View>
        <Text variant="bodyStrong" color="accent" style={{ fontSize: 12.5 }}>{format(value)}</Text>
      </Pressable>
      {open && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, paddingHorizontal: 15, paddingBottom: 12, paddingLeft: 60 }}>
          {options.map((opt) => {
            const active = opt === value;
            return (
              <Pressable
                key={String(opt)}
                onPress={() => { onSelect(opt); setOpen(false); }}
                style={{ paddingVertical: 6, paddingHorizontal: 12, borderRadius: Radius.pill, borderWidth: 1, backgroundColor: active ? theme.accent : theme.surface, borderColor: active ? theme.accent : theme.surfaceBorder }}>
                <Text variant="caption" color={active ? '#fff' : 'secondary'}>{format(opt)}</Text>
              </Pressable>
            );
          })}
        </View>
      )}
    </>
  );
}

const THEME_OPTIONS: { id: ThemePreference; label: string }[] = [
  { id: 'system', label: 'Système' },
  { id: 'light', label: 'Clair' },
  { id: 'dark', label: 'Sombre' },
];

/* ----- Écran ----- */

export default function SettingsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const themePref = useThemeStore((s) => s.preference);
  const setThemePref = useThemeStore((s) => s.setPreference);

  const settings = useSettingsStore();
  const cycle = useCycleStore();
  const reference = getMosque(useMosqueStore((s) => s.referenceId));
  const onboarding = useOnboardingStore();

  const methodLabel = CALCULATION_METHODS.find((m) => m.id === settings.calculationMethod)?.label ?? '';
  const practiceLabel = onboarding.practiceLevel === 'debutant' ? 'Débutant·e' : onboarding.practiceLevel === 'regulier' ? 'Régulier·ère' : onboarding.practiceLevel === 'assidu' ? 'Assidu·e' : 'Non défini';

  const signOut = () => {
    onboarding.reset();
    router.replace('/onboarding');
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{ paddingTop: insets.top + Spacing.lg, paddingHorizontal: Spacing.xl, paddingBottom: BottomNavInset + insets.bottom, gap: Spacing.xl }}
      showsVerticalScrollIndicator={false}>
      <Text variant="title">Réglages</Text>

      {/* Apparence */}
      <View style={{ gap: Spacing.sm }}>
        <Text variant="label" color="tertiary" style={{ marginLeft: 4 }}>Apparence</Text>
        <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
          {THEME_OPTIONS.map((opt) => {
            const active = themePref === opt.id;
            return (
              <Pressable
                key={opt.id}
                onPress={() => setThemePref(opt.id)}
                style={{ flex: 1, paddingVertical: Spacing.md, borderRadius: Radius.md, alignItems: 'center', backgroundColor: active ? theme.accent : theme.surface, borderWidth: 1, borderColor: active ? theme.accent : theme.surfaceBorder }}>
                <Text variant="bodyStrong" color={active ? '#fff' : 'secondary'}>{opt.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Horaires */}
      <Group title="Horaires">
        <SelectRow first icon="clock" title="Méthode de calcul" sub="Angles Fajr/Isha" value={settings.calculationMethod} options={CALCULATION_METHODS.map((m) => m.id)} format={(v) => CALCULATION_METHODS.find((m) => m.id === v)?.label ?? String(v)} onSelect={settings.setCalculationMethod} />
      </Group>

      {/* Blocage */}
      <Group title="Blocage">
        <Row first icon="clock" title="Blocage activé" sub="À l'heure des prières" right={<Toggle value={settings.blockingEnabled} onToggle={() => settings.setBlockingEnabled(!settings.blockingEnabled)} />} />
        <SelectRow icon="clock" title="Durée de blocage" sub="Après l'adhan, par prière" value={settings.blockingDurationMin} options={BLOCKING_DURATIONS} format={(v) => `${v} min`} onSelect={settings.setBlockingDurationMin} />
        <Row icon="alert" title="Mode strict" sub="Blocage non contournable" right={<Toggle value={settings.strictMode} onToggle={() => settings.setStrictMode(!settings.strictMode)} />} />
      </Group>

      {/* Notifications & son */}
      <Group title="Notifications & son">
        <Row first icon="bell" title="Activer l'adhan" sub="Notification à l'heure de la prière" right={<Toggle value={settings.adhanEnabled} onToggle={() => settings.setAdhanEnabled(!settings.adhanEnabled)} />} />
        <SelectRow icon="bell" title="Type d'adhan" value={settings.adhanType} options={ADHAN_TYPES} format={(v) => v} onSelect={settings.setAdhanType} />
        <SelectRow icon="bell" title="Rappel avant prière" value={settings.reminderBeforeMin} options={REMINDER_OPTIONS} format={(v) => (v === 0 ? 'Aucun' : `${v} min`)} onSelect={settings.setReminderBeforeMin} />
      </Group>
      {!NOTIFICATIONS_AVAILABLE && (
        <Text variant="caption" color="tertiary" style={{ marginTop: -Spacing.md, marginLeft: 4 }}>
          Les notifications nécessitent un build natif (indisponibles dans Expo Go).
        </Text>
      )}

      {/* Personnel */}
      <Group title="Personnel">
        <Row first icon="settings" title="Profil & pratique" sub={practiceLabel} onPress={() => {}} />
        <Row icon="alert" title="Mode menstrues" sub="Suspend prières & blocage" right={<Toggle value={cycle.active} onToggle={() => cycle.toggle()} />} />
        <Row icon="mosque" title="Ma mosquée" sub={reference?.name ?? '—'} onPress={() => router.navigate('/mosque')} />
      </Group>

      {/* Compte */}
      <Group title="Compte">
        <Row first icon="trend" title="BlockAppli Premium" sub="Gérer l'abonnement" onPress={() => router.push('/paywall')} />
        <Divider />
        <Pressable onPress={signOut} style={{ paddingVertical: 14, alignItems: 'center' }}>
          <Text variant="bodyStrong" style={{ color: Palette.danger }}>Se déconnecter</Text>
        </Pressable>
      </Group>

      {/* Debug */}
      <Pressable onPress={() => router.push('/debug')}>
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ flex: 1 }}>
              <Text variant="bodyStrong">Écran de debug</Text>
              <Text variant="caption" color="secondary">Simuler une prière, blocage, démo, reset…</Text>
            </View>
            <Icon name="chevron-right" size={16} color={theme.textTertiary} />
          </View>
        </Card>
      </Pressable>

      <Text variant="caption" color="tertiary" style={{ textAlign: 'center' }}>Version 1.0.0</Text>
    </ScrollView>
  );
}

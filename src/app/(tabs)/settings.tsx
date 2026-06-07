/**
 * Réglages — Jalon 1 (socle).
 *
 * On câble dès maintenant ce qui est utile pour tester : la commutation de
 * thème (système / sombre / clair) et le choix de la méthode de calcul, plus
 * un accès à l'écran de debug. Les groupes complets (blocage, notifications,
 * compte…) sont construits au Jalon 6.
 */
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Card, Icon, Screen, Text } from '@/components';
import { CALCULATION_METHODS } from '@/services/prayer/types';
import { Radius, Spacing } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useThemeStore, type ThemePreference } from '@/store/useThemeStore';

const THEME_OPTIONS: { id: ThemePreference; label: string }[] = [
  { id: 'system', label: 'Système' },
  { id: 'light', label: 'Clair' },
  { id: 'dark', label: 'Sombre' },
];

export default function SettingsScreen() {
  const theme = useTheme();
  const { preference, setPreference } = useThemeStore();
  const { calculationMethod, setCalculationMethod } = useSettingsStore();

  return (
    <Screen withBottomNav>
      <View style={{ gap: Spacing.xl, paddingTop: Spacing.lg }}>
        <Text variant="title">Réglages</Text>

        {/* Apparence : segmented control thème */}
        <View style={{ gap: Spacing.sm }}>
          <Text variant="label" color="tertiary" style={{ marginLeft: 4 }}>
            Apparence
          </Text>
          <View style={{ flexDirection: 'row', gap: Spacing.sm }}>
            {THEME_OPTIONS.map((opt) => {
              const active = preference === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => setPreference(opt.id)}
                  style={{
                    flex: 1,
                    paddingVertical: Spacing.md,
                    borderRadius: Radius.md,
                    alignItems: 'center',
                    backgroundColor: active ? theme.accent : theme.surface,
                    borderWidth: 1,
                    borderColor: active ? theme.accent : theme.surfaceBorder,
                  }}>
                  <Text variant="bodyStrong" color={active ? '#fff' : 'secondary'}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Méthode de calcul */}
        <View style={{ gap: Spacing.sm }}>
          <Text variant="label" color="tertiary" style={{ marginLeft: 4 }}>
            Méthode de calcul
          </Text>
          <Card padded={false}>
            {CALCULATION_METHODS.map((m, i) => {
              const active = calculationMethod === m.id;
              return (
                <Pressable
                  key={m.id}
                  onPress={() => setCalculationMethod(m.id)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingVertical: Spacing.md,
                    paddingHorizontal: Spacing.lg,
                    borderTopWidth: i === 0 ? 0 : 1,
                    borderTopColor: theme.separator,
                  }}>
                  <Text variant="body" style={{ flex: 1 }} color={active ? 'accent' : 'primary'}>
                    {m.label}
                  </Text>
                  {active && <Icon name="check" size={18} color={theme.accent} strokeWidth={2} />}
                </Pressable>
              );
            })}
          </Card>
        </View>

        {/* Accès debug */}
        <Pressable onPress={() => router.push('/debug')}>
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <Text variant="bodyStrong">Écran de debug</Text>
                <Text variant="caption" color="secondary">
                  Simuler une prière, déclencher le blocage, réinitialiser…
                </Text>
              </View>
              <Icon name="chevron-right" size={18} color={theme.textTertiary} />
            </View>
          </Card>
        </Pressable>

        <Text variant="caption" color="tertiary" style={{ textAlign: 'center' }}>
          Version 1.0.0 · Jalon 1
        </Text>
      </View>
    </Screen>
  );
}

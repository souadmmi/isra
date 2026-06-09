/**
 * Écran de debug (accessible depuis les Réglages).
 *
 * Permet de : déclencher l'écran de blocage pour chaque prière, ouvrir le focus,
 * remplir le tracker de données de démonstration, et réinitialiser l'app.
 */
import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card, Icon, PrayerIcon, Text } from '@/components';
import { blockingService, dismissBlocking } from '@/services/blocking/blockingController';
import { Radius, Spacing } from '@/theme/layout';
import { PRAYER_LIST } from '@/theme/prayers';
import { useTheme } from '@/theme/useTheme';
import { useBlockingStore } from '@/store/useBlockingStore';
import { useCycleStore } from '@/store/useCycleStore';
import { useHistoryStore } from '@/store/useHistoryStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useThemeStore } from '@/store/useThemeStore';

export default function DebugScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const durationMin = useSettingsStore((s) => s.blockingDurationMin);
  const recordCount = useHistoryStore((s) => s.records.length);
  const blockingActive = useBlockingStore((s) => s.active);
  const cycleActive = useCycleStore((s) => s.active);

  const triggerPrayer = (key: (typeof PRAYER_LIST)[number]['key']) => {
    // Le subscriber du layout racine ouvre l'écran de blocage.
    blockingService.startBlocking(key, durationMin);
  };

  const reset = () => {
    dismissBlocking();
    useHistoryStore.getState().clear();
    useSettingsStore.setState({
      calculationMethod: 'MWL',
      blockingEnabled: true,
      blockingDurationMin: 15,
      strictMode: false,
    });
    useThemeStore.getState().setPreference('system');
    useCycleStore.setState({ active: false, pauseDates: [] });
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{
        paddingTop: insets.top + Spacing.lg,
        paddingHorizontal: Spacing.xl,
        paddingBottom: insets.bottom + Spacing.xxl,
        gap: Spacing.xl,
      }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text variant="title">Debug</Text>
        <Pressable onPress={() => router.back()}>
          <Text variant="bodyStrong" color="accent">
            Fermer
          </Text>
        </Pressable>
      </View>

      {/* État courant */}
      <Card>
        <Text variant="caption" color="secondary">
          Blocage actif : <Text variant="bodyStrong">{blockingActive ? 'oui' : 'non'}</Text>
          {'   ·   '}Enregistrements : <Text variant="bodyStrong">{recordCount}</Text>
        </Text>
      </Card>

      {/* Déclencher le blocage par prière */}
      <View style={{ gap: Spacing.sm }}>
        <Text variant="label" color="tertiary" style={{ marginLeft: 4 }}>
          Déclencher le blocage
        </Text>
        <Card padded={false}>
          {PRAYER_LIST.map((p, i) => (
            <Pressable
              key={p.key}
              onPress={() => triggerPrayer(p.key)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: Spacing.md,
                paddingVertical: Spacing.md,
                paddingHorizontal: Spacing.lg,
                borderTopWidth: i === 0 ? 0 : 1,
                borderTopColor: theme.separator,
              }}>
              <PrayerIcon prayer={p.key} size={28} radius={8} />
              <Text variant="body" style={{ flex: 1 }}>
                {p.name} <Text variant="arabicLight" color="secondary">{p.arabic}</Text>
              </Text>
              <Icon name="chevron-right" size={16} color={theme.textTertiary} />
            </Pressable>
          ))}
        </Card>
      </View>

      {/* Autres actions */}
      <View style={{ gap: Spacing.sm }}>
        <Text variant="label" color="tertiary" style={{ marginLeft: 4 }}>
          Données & navigation
        </Text>

        <Pressable onPress={() => router.push('/focus')}>
          <Card>
            <Text variant="bodyStrong">Ouvrir l'écran focus</Text>
          </Card>
        </Pressable>

        <Pressable onPress={() => useHistoryStore.getState().seedDemo()}>
          <Card>
            <Text variant="bodyStrong">Remplir le tracker (démo)</Text>
            <Text variant="caption" color="secondary">
              Génère ~7 jours de prières (alimente le tracker)
            </Text>
          </Card>
        </Pressable>

        <Pressable onPress={() => useCycleStore.getState().toggle()}>
          <Card>
            <Text variant="bodyStrong" color={cycleActive ? theme.menstrues : 'primary'}>
              Mode menstrues : {cycleActive ? 'activé' : 'désactivé'}
            </Text>
            <Text variant="caption" color="secondary">
              Marque les 5 derniers jours « en pause » dans le tracker
            </Text>
          </Card>
        </Pressable>

        <Pressable onPress={reset}>
          <Card>
            <Text variant="bodyStrong" color={theme.danger}>
              Réinitialiser l'app
            </Text>
            <Text variant="caption" color="secondary">
              Efface l'historique, le blocage et les réglages
            </Text>
          </Card>
        </Pressable>
      </View>
    </ScrollView>
  );
}

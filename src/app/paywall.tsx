/**
 * Paywall Premium (Réglages → Premium). Plans annuel/mensuel, bénéfices, essai
 * gratuit. Achats in-app non implémentés dans cette phase : les boutons ferment
 * simplement l'écran.
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Icon, Text } from '@/components';
import { Font } from '@/theme/fonts';
import { Radius, Spacing } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';

const BENEFITS = [
  'Statistiques avancées et historique illimité',
  'Applications bloquées en illimité',
  'Plusieurs mosquées favorites',
  "Choix du muezzin pour l'adhan",
  'Thèmes & ambiances exclusifs',
];

export default function PaywallScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [plan, setPlan] = useState<'annual' | 'monthly'>('annual');

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: Spacing.xl, alignItems: 'flex-end' }}>
        <Pressable onPress={() => router.back()} style={[styles.close, { backgroundColor: theme.surface }]}>
          <Text style={{ fontSize: 16, color: theme.textSecondary }}>✕</Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: Spacing.xl, paddingBottom: 16, gap: Spacing.lg }}
        showsVerticalScrollIndicator={false}>
        <View style={{ alignItems: 'center', gap: 10, marginTop: 4 }}>
          <View style={[styles.crown, { backgroundColor: theme.accentSoft, borderColor: theme.accentBorder }]}>
            <Text style={{ fontSize: 30 }}>👑</Text>
          </View>
          <Text variant="label" color="accent">BLOCKAPPLI PREMIUM</Text>
          <Text variant="title" style={{ fontSize: 25, textAlign: 'center', fontFamily: Font.light }}>
            Va plus loin dans{'\n'}ta régularité
          </Text>
        </View>

        <View style={{ gap: 13 }}>
          {BENEFITS.map((b) => (
            <View key={b} style={styles.benefit}>
              <View style={[styles.benefitIc, { backgroundColor: theme.accentSoft, borderColor: theme.accentBorder }]}>
                <Icon name="check" size={14} color={theme.accent} />
              </View>
              <Text variant="body" style={{ flex: 1 }}>{b}</Text>
            </View>
          ))}
        </View>

        <View style={{ gap: 10 }}>
          <PlanCard
            selected={plan === 'annual'}
            onPress={() => setPlan('annual')}
            name="Annuel"
            sub="3,33 €/mois · facturé 39,99 €/an"
            right="−33%"
            tag="7 jours offerts"
          />
          <PlanCard
            selected={plan === 'monthly'}
            onPress={() => setPlan('monthly')}
            name="Mensuel"
            sub="Sans engagement"
            right="4,99 €"
          />
        </View>
      </ScrollView>

      <View style={{ paddingHorizontal: Spacing.xl, paddingBottom: insets.bottom + 16, gap: 8 }}>
        <Button label="Essayer gratuitement" onPress={() => router.back()} />
        <Pressable onPress={() => router.back()} style={{ alignSelf: 'center', padding: 6 }}>
          <Text variant="caption" color="secondary">Continuer en version gratuite</Text>
        </Pressable>
        <Text variant="caption" color="tertiary" style={{ textAlign: 'center', fontSize: 9, lineHeight: 13 }}>
          Sans engagement · résiliable à tout moment · renouvellement automatique après l'essai
        </Text>
      </View>
    </View>
  );
}

function PlanCard({ selected, onPress, name, sub, right, tag }: { selected: boolean; onPress: () => void; name: string; sub: string; right: string; tag?: string }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[styles.plan, { borderColor: selected ? theme.accent : theme.surfaceBorder, backgroundColor: selected ? theme.accentSoft : theme.surface }]}>
      {tag && (
        <View style={[styles.planTag, { backgroundColor: theme.accent }]}>
          <Text style={{ fontSize: 8.5, letterSpacing: 1, color: '#fff', fontFamily: Font.semibold, textTransform: 'uppercase' }}>{tag}</Text>
        </View>
      )}
      <View style={[styles.radio, { borderColor: selected ? theme.accent : theme.ring }]}>
        {selected && <View style={[styles.radioDot, { backgroundColor: theme.accent }]} />}
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong">{name}</Text>
        <Text variant="caption" color="secondary">{sub}</Text>
      </View>
      <Text variant="bodyStrong" color="accent">{right}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  close: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  crown: { width: 66, height: 66, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  benefit: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  benefitIc: { width: 34, height: 34, borderRadius: 11, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1.5, borderRadius: Radius.xl, padding: 14 },
  planTag: { position: 'absolute', top: -9, right: 14, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 7 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  radioDot: { width: 10, height: 10, borderRadius: 5 },
});

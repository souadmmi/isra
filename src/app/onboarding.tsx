import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Screen, Text } from '@/components';
import { Spacing } from '@/theme/layout';

export default function OnboardingScreen() {
  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.md }}>
        <Text variant="title">Onboarding</Text>
        <Text variant="body" color="secondary" style={{ textAlign: 'center' }}>
          7 écrans : bienvenue → profil → permissions → mosquée → apps → paywall
        </Text>
        <Text variant="label" color="accent">
          Jalon 6
        </Text>
        <Pressable onPress={() => router.back()} style={{ marginTop: Spacing.lg }}>
          <Text variant="bodyStrong" color="accent">
            Retour
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
}

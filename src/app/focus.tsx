import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Screen, Text } from '@/components';
import { Spacing } from '@/theme/layout';

export default function FocusScreen() {
  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.md }}>
        <Text variant="title">Écran focus</Text>
        <Text variant="body" color="secondary" style={{ textAlign: 'center' }}>
          Bismillah + cercles de respiration + décompte
        </Text>
        <Text variant="label" color="accent">
          Jalon 3
        </Text>
        <Pressable onPress={() => router.back()} style={{ marginTop: Spacing.lg }}>
          <Text variant="bodyStrong" color="accent">
            Fermer
          </Text>
        </Pressable>
      </View>
    </Screen>
  );
}

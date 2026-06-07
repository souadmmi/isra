import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Screen, Text } from '@/components';
import { Spacing } from '@/theme/layout';

export default function BlocageScreen() {
  return (
    <Screen scroll={false}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.md }}>
        <Text variant="title">Écran de blocage</Text>
        <Text variant="body" color="secondary" style={{ textAlign: 'center' }}>
          Ambiances par prière + MockBlockingService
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

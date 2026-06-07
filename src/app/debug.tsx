import { router } from 'expo-router';
import { Pressable, View } from 'react-native';

import { Screen, Text } from '@/components';
import { Spacing } from '@/theme/layout';

export default function DebugScreen() {
  return (
    <Screen>
      <View style={{ gap: Spacing.md, paddingTop: Spacing.lg }}>
        <Text variant="title">Debug</Text>
        <Text variant="body" color="secondary">
          Simuler une heure de prière, déclencher le blocage, remplir le tracker
          de données de démo, réinitialiser l'app.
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

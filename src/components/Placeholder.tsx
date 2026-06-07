/**
 * Écran provisoire affiché tant qu'un jalon n'a pas encore construit l'écran
 * réel. Permet de naviguer dans toute l'app dès le Jalon 1.
 */
import { View } from 'react-native';

import { Spacing } from '@/theme/layout';
import { Screen } from './Screen';
import { Text } from './Text';

interface PlaceholderProps {
  title: string;
  subtitle?: string;
  /** Jalon prévu pour la construction de cet écran. */
  milestone?: string;
  withBottomNav?: boolean;
}

export function Placeholder({ title, subtitle, milestone, withBottomNav }: PlaceholderProps) {
  return (
    <Screen withBottomNav={withBottomNav}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.sm, paddingVertical: 120 }}>
        <Text variant="title">{title}</Text>
        {subtitle && (
          <Text variant="body" color="secondary" style={{ textAlign: 'center' }}>
            {subtitle}
          </Text>
        )}
        {milestone && (
          <Text variant="label" color="accent" style={{ marginTop: Spacing.sm }}>
            {milestone}
          </Text>
        )}
      </View>
    </Screen>
  );
}

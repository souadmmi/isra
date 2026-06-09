/** Grille « En un coup d'œil » : 4 cartes (valeur + libellé + sous-texte). */
import { View } from 'react-native';

import { Card } from '@/components/Card';
import { Text } from '@/components/Text';
import { Font } from '@/theme/fonts';
import { Spacing } from '@/theme/layout';

export interface GlanceItem {
  value: string;
  label: string;
  sub?: string;
  /** true → valeur en police texte (ex. « Fajr ») plutôt qu'en chiffre fin. */
  isText?: boolean;
}

export function Glance({ items }: { items: GlanceItem[] }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      {items.map((it, i) => (
        <Card key={i} style={{ flexBasis: '47%', flexGrow: 1, paddingVertical: 14, gap: 4 }}>
          <Text
            style={{
              fontFamily: it.isText ? Font.light : Font.extraLight,
              fontSize: it.isText ? 26 : 30,
              letterSpacing: -1,
              marginBottom: Spacing.sm,
            }}>
            {it.value}
          </Text>
          <Text variant="bodyStrong">{it.label}</Text>
          {it.sub && (
            <Text variant="caption" color="tertiary">
              {it.sub}
            </Text>
          )}
        </Card>
      ))}
    </View>
  );
}

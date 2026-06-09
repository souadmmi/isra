/** Sélecteur de période du tracker : Jour / Sem. / Mois. */
import { Pressable, View } from 'react-native';

import { Text } from '@/components/Text';
import { Radius } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';

export type Period = 'day' | 'week' | 'month';

const OPTIONS: { id: Period; label: string }[] = [
  { id: 'day', label: 'Jour' },
  { id: 'week', label: 'Sem.' },
  { id: 'month', label: 'Mois' },
];

export function PeriodToggle({ value, onChange }: { value: Period; onChange: (p: Period) => void }) {
  const theme = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: theme.surface,
        borderRadius: 20,
        padding: 3,
        gap: 2,
      }}>
      {OPTIONS.map((o) => {
        const active = value === o.id;
        return (
          <Pressable
            key={o.id}
            onPress={() => onChange(o.id)}
            style={{
              paddingVertical: 5,
              paddingHorizontal: 11,
              borderRadius: Radius.lg,
              backgroundColor: active ? theme.accent : 'transparent',
            }}>
            <Text
              style={{ fontSize: 10, letterSpacing: 1 }}
              color={active ? '#fff' : 'tertiary'}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

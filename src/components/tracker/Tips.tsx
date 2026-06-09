/** Conseils personnalisés : cartes (icône colorée + titre + texte). */
import { StyleSheet, View } from 'react-native';

import { Card } from '@/components/Card';
import { Icon, type IconName } from '@/components/Icon';
import { Text } from '@/components/Text';
import { Palette } from '@/theme/colors';
import { Radius } from '@/theme/layout';

export type TipTone = 'warn' | 'ok' | 'progress' | 'info' | 'urgent';

export interface Tip {
  tone: TipTone;
  title: string;
  text: string;
}

const TONE: Record<TipTone, { icon: IconName; color: string; bg: string }> = {
  warn: { icon: 'alert', color: Palette.gold, bg: 'rgba(216,156,80,0.18)' },
  ok: { icon: 'check', color: Palette.successAlt, bg: 'rgba(76,165,118,0.18)' },
  progress: { icon: 'trend', color: Palette.gold, bg: 'rgba(216,156,80,0.12)' },
  info: { icon: 'bell', color: Palette.gold, bg: 'rgba(216,156,80,0.1)' },
  urgent: { icon: 'clock', color: Palette.dangerSoft, bg: 'rgba(184,87,70,0.18)' },
};

export function Tips({ tips }: { tips: Tip[] }) {
  if (tips.length === 0) return null;
  return (
    <View style={{ gap: 8 }}>
      {tips.map((tip, i) => {
        const t = TONE[tip.tone];
        return (
          <Card key={i} style={styles.card}>
            <View style={[styles.icon, { backgroundColor: t.bg }]}>
              <Icon name={t.icon} size={16} color={t.color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text variant="bodyStrong" style={{ marginBottom: 3 }}>
                {tip.title}
              </Text>
              <Text variant="caption" color="secondary" style={{ lineHeight: 17 }}>
                {tip.text}
              </Text>
            </View>
          </Card>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 12 },
  icon: { width: 32, height: 32, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
});

/** Carte d'une mosquée dans la liste « Autour de toi ». */
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import { Radius } from '@/theme/layout';
import { useResolvedThemeName, useTheme } from '@/theme/useTheme';

function DomeAvatar({ color }: { color: string }) {
  return (
    <Svg width={18} height={18} viewBox="0 0 24 24">
      <Path d="M5 20 v-6 a7 7 0 0 1 14 0 v6 z" fill={color} />
      <Path d="M12 3 l-1.5 3 h3 z" fill={color} />
      <Rect x="11" y="14" width="2" height="6" fill="rgba(255,255,255,0.3)" />
    </Svg>
  );
}

interface MosqueListItemProps {
  name: string;
  distanceLabel: string;
  nextLabel: string;
  isFavorite: boolean;
  onPress: () => void;
  onToggleFavorite: () => void;
  onGo: () => void;
}

export function MosqueListItem({
  name,
  distanceLabel,
  nextLabel,
  isFavorite,
  onPress,
  onToggleFavorite,
  onGo,
}: MosqueListItemProps) {
  const theme = useTheme();
  const dark = useResolvedThemeName() === 'dark';

  return (
    <Pressable style={styles.row} onPress={onPress}>
      <View style={[styles.avatar, { backgroundColor: dark ? '#1f2231' : '#ede4d2' }]}>
        <DomeAvatar color={theme.accent} />
      </View>

      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong" numberOfLines={1}>
          {name}
        </Text>
        <View style={styles.meta}>
          <Text variant="caption" color="secondary">
            {distanceLabel}
          </Text>
          <View style={[styles.sep, { backgroundColor: theme.textTertiary }]} />
          <Text variant="caption" color="secondary">
            Prochaine <Text variant="caption" color="accent">{nextLabel}</Text>
          </Text>
        </View>
      </View>

      <Pressable onPress={onToggleFavorite} hitSlop={8} style={styles.starBtn}>
        <Svg width={14} height={14} viewBox="0 0 24 24">
          <Path
            d="M12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 Z"
            fill={isFavorite ? theme.accent : 'none'}
            stroke={isFavorite ? theme.accent : theme.textTertiary}
            strokeWidth={2}
            strokeLinejoin="round"
          />
        </Svg>
      </Pressable>

      <Pressable onPress={onGo} hitSlop={6} style={[styles.goBtn, { borderColor: theme.accentBorder }]}>
        <Icon name="navigation" size={12} color={theme.accent} />
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 12, borderRadius: Radius.lg },
  avatar: { width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  sep: { width: 2.5, height: 2.5, borderRadius: 1.5 },
  starBtn: { width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  goBtn: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, backgroundColor: 'rgba(216,156,80,0.13)', alignItems: 'center', justifyContent: 'center' },
});

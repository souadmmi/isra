/**
 * Barre de navigation flottante en pilule avec effet de verre dépoli (blur).
 * Branchée comme `tabBar` personnalisé d'expo-router → reproduit la nav des
 * prototypes (Accueil / Tracker / Mosquée / Réglages).
 */
import { BlurView } from 'expo-blur';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';

import { Radius } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';
import { Icon, type IconName } from './Icon';
import { Text } from './Text';

/** Association nom de route → libellé + icône. */
const TABS: Record<string, { label: string; icon: IconName }> = {
  index: { label: 'Accueil', icon: 'home' },
  tracker: { label: 'Tracker', icon: 'tracker' },
  mosque: { label: 'Mosquée', icon: 'mosque' },
  settings: { label: 'Réglages', icon: 'settings' },
};

export function BottomNav({ state, navigation }: BottomTabBarProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { bottom: 16 + insets.bottom }]} pointerEvents="box-none">
      <BlurView
        intensity={40}
        tint={theme.navBlurTint}
        style={[
          styles.pill,
          { backgroundColor: theme.navBackground, borderColor: theme.navBorder },
        ]}>
        {state.routes.map((route, index) => {
          const tab = TABS[route.name];
          if (!tab) return null;
          const focused = state.index === index;
          const color = focused ? theme.accent : theme.textTertiary;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!focused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable key={route.key} style={styles.item} onPress={onPress}>
              <Icon name={tab.icon} size={20} color={color} />
              <Text style={[styles.label, { color }]}>{tab.label}</Text>
            </Pressable>
          );
        })}
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 16,
    right: 16,
  },
  pill: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderRadius: Radius.pill,
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
    overflow: 'hidden',
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: 3,
    paddingVertical: 8,
  },
  label: {
    fontSize: 9.5,
    letterSpacing: 0.5,
  },
});

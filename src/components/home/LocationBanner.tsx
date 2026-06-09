/**
 * Bandeau discret affiché sur l'accueil quand la position est approximative
 * (permission refusée / indisponible → repli Lyon). Tap : redemande la
 * permission, et si toujours refusée, ouvre les réglages système.
 */
import * as Location from 'expo-location';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import { Radius } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';
import { useLocationStore } from '@/store/useLocationStore';

export function LocationBanner() {
  const theme = useTheme();
  const load = useLocationStore((s) => s.load);

  const onPress = async () => {
    const { status, canAskAgain } = await Location.requestForegroundPermissionsAsync();
    if (status === 'granted') {
      load();
    } else if (!canAskAgain) {
      Linking.openSettings();
    }
  };

  return (
    <Pressable
      onPress={onPress}
      style={[styles.banner, { backgroundColor: theme.surface, borderColor: theme.surfaceBorder }]}>
      <Icon name="mosque" size={15} color={theme.accent} />
      <View style={{ flex: 1 }}>
        <Text variant="caption" color="secondary">
          Position approximative (Lyon)
        </Text>
      </View>
      <Text variant="caption" color="accent">
        Activer
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
});

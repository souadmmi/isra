/** Bannière violette du mode menstrues (en haut des 3 vues quand actif). */
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { Text } from '@/components/Text';
import { Palette } from '@/theme/colors';
import { Radius } from '@/theme/layout';

export function MenstruesBanner({ onToggle }: { onToggle?: () => void }) {
  return (
    <View style={styles.banner}>
      <View style={styles.icon}>
        <Svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke={Palette.menstruesLight} strokeWidth={2} strokeLinecap="round">
          <Circle cx="12" cy="9" r="5" />
          <Path d="M12 14v7M9 18h6" />
        </Svg>
      </View>
      <View style={{ flex: 1 }}>
        <Text variant="bodyStrong">Mode menstrues actif</Text>
        <Text variant="caption" color="secondary">
          Prières et blocage suspendus
        </Text>
      </View>
      <Pressable onPress={onToggle} style={styles.toggle}>
        <View style={styles.knob} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: Radius.xl,
    backgroundColor: 'rgba(176,141,194,0.13)',
    borderWidth: 1,
    borderColor: 'rgba(176,141,194,0.4)',
  },
  icon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(176,141,194,0.25)',
  },
  toggle: {
    width: 42,
    height: 25,
    borderRadius: 13,
    backgroundColor: Palette.menstrues,
    justifyContent: 'center',
  },
  knob: {
    position: 'absolute',
    left: 20,
    width: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: '#fff',
  },
});

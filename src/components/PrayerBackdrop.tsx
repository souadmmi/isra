/**
 * Fond plein écran d'une prière : ambiance (dégradé) + éléments célestes +
 * silhouette de mosquée en bas. Partagé par les écrans Blocage et Focus.
 */
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { Celestial } from '@/components/home/Celestial';
import { MosqueSilhouette } from '@/components/MosqueSilhouette';
import { PRAYERS, type PrayerKey } from '@/theme/prayers';

export function PrayerBackdrop({ prayer }: { prayer: PrayerKey }) {
  const { width } = useWindowDimensions();
  const { gradient } = PRAYERS[prayer];

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <LinearGradient
        colors={gradient.colors as [string, string, ...string[]]}
        locations={gradient.locations as [number, number, ...number[]]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Celestial prayer={prayer} skyColor={gradient.colors[0]} />
      <View style={styles.mosque}>
        <MosqueSilhouette width={width} color="rgba(0,0,0,0.4)" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mosque: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});

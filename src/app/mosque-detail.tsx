/**
 * Fiche mosquée (Jalon 5) : hero d'ambiance + silhouette, nom/adresse, stats
 * (distance / trajet / qibla), horaires du jour (prochaine surlignée), et
 * actions « Y aller » + « Définir comme référence ».
 */
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Card, Icon, Text } from '@/components';
import { MosqueSilhouette } from '@/components/MosqueSilhouette';
import { getMosque, MOSQUES } from '@/data/mosques';
import { usePrayerClock } from '@/hooks/usePrayerClock';
import { formatTime, getQiblaDirection } from '@/services/prayer/prayerTimes';
import { distanceKm, driveMinutes, formatDistance } from '@/services/geo/geo';
import { openDirections } from '@/services/geo/links';
import { Font } from '@/theme/fonts';
import { Radius, Spacing } from '@/theme/layout';
import { PRAYER_LIST } from '@/theme/prayers';
import { useResolvedThemeName, useTheme } from '@/theme/useTheme';
import { useLocationStore } from '@/store/useLocationStore';
import { useMosqueStore } from '@/store/useMosqueStore';
import { useSettingsStore } from '@/store/useSettingsStore';

export default function MosqueDetailScreen() {
  const theme = useTheme();
  const dark = useResolvedThemeName() === 'dark';
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { id } = useLocalSearchParams<{ id: string }>();

  const coords = useLocationStore((s) => s.coords);
  const method = useSettingsStore((s) => s.calculationMethod);
  const { referenceId, setReference, favorites, toggleFavorite } = useMosqueStore();
  const clock = usePrayerClock(coords, method);

  const mosque = getMosque(id ?? '') ?? MOSQUES[0];
  const km = distanceKm(coords, mosque.coords);
  const qibla = Math.round(getQiblaDirection(coords));
  const isReference = mosque.id === referenceId;
  const isFav = favorites.includes(mosque.id);

  const setAsReference = () => {
    setReference(mosque.id);
    router.back();
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      {/* Hero */}
      <View style={{ height: 188 + insets.top }}>
        <LinearGradient
          colors={['#2e85c8', '#70a8d0', '#c2a878', theme.background]}
          locations={[0, 0.35, 0.75, 1]}
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.silhouette]} pointerEvents="none">
          <MosqueSilhouette width={width * 0.5} color={dark ? 'rgba(13,14,18,0.5)' : 'rgba(160,120,60,0.4)'} />
        </View>
        <View style={[styles.topbar, { top: insets.top + 8 }]}>
          <Pressable onPress={() => router.back()} style={styles.round}>
            <Icon name="chevron-left" size={18} color="#fff" />
          </Pressable>
          <Pressable onPress={() => toggleFavorite(mosque.id)} style={styles.round}>
            <Svg width={17} height={17} viewBox="0 0 24 24">
              <Path
                d="M12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 Z"
                fill={isFav ? '#d89c50' : 'none'}
                stroke="#fff"
                strokeWidth={2}
                strokeLinejoin="round"
              />
            </Svg>
          </Pressable>
        </View>
      </View>

      <View style={{ flex: 1, paddingHorizontal: Spacing.xl }}>
        <Text variant="title" style={{ marginTop: Spacing.md, fontSize: 22 }}>
          {mosque.name}
        </Text>
        <Text variant="body" color="secondary" style={{ marginTop: 4 }}>
          {mosque.address}
        </Text>

        {/* Stats */}
        <View style={{ flexDirection: 'row', gap: 8, marginTop: Spacing.lg }}>
          <Stat value={formatDistance(km)} label="Distance" />
          <Stat value={`${driveMinutes(km)} min`} label="Trajet" />
          <Stat value={`${qibla}°`} label="Qibla" />
        </View>

        {/* Horaires du jour */}
        <Text variant="label" color="tertiary" style={{ marginTop: Spacing.xl, marginBottom: Spacing.sm, marginLeft: 4 }}>
          Horaires du jour
        </Text>
        <Card padded={false}>
          {PRAYER_LIST.map((p, i) => {
            const isNext = p.key === clock.next.key;
            return (
              <View
                key={p.key}
                style={[
                  styles.timeRow,
                  i > 0 && { borderTopWidth: 1, borderTopColor: theme.separator },
                  isNext && { backgroundColor: theme.accentSoft },
                ]}>
                <Text variant="bodyStrong" color={isNext ? 'accent' : 'primary'}>
                  {p.name}
                </Text>
                {isNext && (
                  <Text style={styles.badge} color="accent">
                    PROCHAINE
                  </Text>
                )}
                <Text
                  variant="bodyStrong"
                  color={isNext ? 'accent' : 'secondary'}
                  style={{ marginLeft: 'auto' }}>
                  {formatTime(clock.day.times[p.key])}
                </Text>
              </View>
            );
          })}
        </Card>
      </View>

      {/* Actions bas */}
      <View style={[styles.actions, { paddingBottom: insets.bottom + 16, borderTopColor: theme.separator, backgroundColor: theme.background }]}>
        <Pressable onPress={() => openDirections(mosque.coords, mosque.name)} style={[styles.btnGo, { backgroundColor: theme.accent }]}>
          <Icon name="navigation" size={16} color="#fff" />
          <Text style={styles.btnGoText}>Y aller</Text>
        </Pressable>
        <Pressable
          onPress={setAsReference}
          disabled={isReference}
          style={[styles.btnRef, { backgroundColor: theme.surface, borderColor: theme.surfaceBorder, opacity: isReference ? 0.6 : 1 }]}>
          <Icon name="check" size={16} color={isReference ? theme.success : theme.text} />
        </Pressable>
      </View>
    </View>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  const theme = useTheme();
  return (
    <Card style={{ flex: 1, alignItems: 'center', paddingVertical: 12 }}>
      <Text style={{ fontFamily: Font.semibold, fontSize: 15, color: theme.accent }}>{value}</Text>
      <Text variant="caption" color="tertiary" style={{ fontSize: 9.5, letterSpacing: 1, textTransform: 'uppercase', marginTop: 3 }}>
        {label}
      </Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  silhouette: { position: 'absolute', bottom: 0, left: 0, right: 0, alignItems: 'center', opacity: 0.9 },
  topbar: { position: 'absolute', left: 22, right: 22, flexDirection: 'row', justifyContent: 'space-between' },
  round: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.3)' },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12, paddingHorizontal: 16 },
  badge: { fontFamily: Font.semibold, fontSize: 9, letterSpacing: 1 },
  actions: { flexDirection: 'row', gap: 10, paddingHorizontal: Spacing.xl, paddingTop: 14, borderTopWidth: 1 },
  btnGo: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 15, borderRadius: 15 },
  btnGoText: { fontFamily: Font.semibold, fontSize: 13, color: '#fff' },
  btnRef: { width: 52, borderRadius: 15, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});

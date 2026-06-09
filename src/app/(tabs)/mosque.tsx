/**
 * Mosquée — Jalon 5.
 *
 * Recherche, carte stylisée (SVG, pas de vraie carte), mosquée de référence
 * avec mini-horaires + actions, liste « autour de toi » avec rayon et favoris,
 * indicateur Qibla réel. Tap sur une mosquée → fiche détail.
 */
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, Text } from '@/components';
import { MosqueListItem, MosqueMap, ReferenceCard } from '@/components/mosque';
import { MOSQUES, getMosque } from '@/data/mosques';
import { usePrayerClock } from '@/hooks/usePrayerClock';
import { formatTime, getQiblaDirection } from '@/services/prayer/prayerTimes';
import { distanceKm, driveMinutes, formatDistance } from '@/services/geo/geo';
import { callPhone, openDirections } from '@/services/geo/links';
import { BottomNavInset, Radius, Spacing } from '@/theme/layout';
import { useTheme } from '@/theme/useTheme';
import { useLocationStore } from '@/store/useLocationStore';
import { useMosqueStore, type Radius as RadiusKm } from '@/store/useMosqueStore';
import { useSettingsStore } from '@/store/useSettingsStore';

const RADII: RadiusKm[] = [1, 5, 10];

export default function MosqueScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const coords = useLocationStore((s) => s.coords);
  const method = useSettingsStore((s) => s.calculationMethod);
  const { referenceId, favorites, radiusKm, setRadius, toggleFavorite } = useMosqueStore();

  const clock = usePrayerClock(coords, method);
  const qibla = useMemo(() => getQiblaDirection(coords), [coords.latitude, coords.longitude]);
  const reference = getMosque(referenceId) ?? MOSQUES[0];
  const [query, setQuery] = useState('');

  // Mosquées avec distance, hors référence, filtrées par rayon + recherche.
  const around = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MOSQUES.filter((m) => m.id !== referenceId)
      .map((m) => ({ mosque: m, km: distanceKm(coords, m.coords) }))
      .filter((x) => x.km <= radiusKm + 0.001)
      .filter((x) => (q ? x.mosque.name.toLowerCase().includes(q) : true))
      .sort((a, b) => a.km - b.km);
  }, [coords.latitude, coords.longitude, referenceId, radiusKm, query]);

  const refKm = distanceKm(coords, reference.coords);
  const nextLabel = formatTime(clock.next.time);

  const openDetail = (id: string) => router.push({ pathname: '/mosque-detail', params: { id } });

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: theme.background }}
      contentContainerStyle={{
        paddingTop: insets.top + Spacing.lg,
        paddingHorizontal: Spacing.xl,
        paddingBottom: BottomNavInset + insets.bottom,
        gap: Spacing.lg,
      }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
      {/* Entête */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text variant="title">
          Mosquée{'  '}
          <Text variant="arabicLight" color="tertiary">المسجد</Text>
        </Text>
      </View>

      {/* Recherche */}
      <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}>
        <View style={[styles.search, { backgroundColor: theme.surface, borderColor: theme.surfaceBorder }]}>
          <Icon name="search" size={13} color={theme.textTertiary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Rechercher une mosquée…"
            placeholderTextColor={theme.textTertiary}
            style={{ flex: 1, color: theme.text, fontSize: 12, padding: 0 }}
          />
        </View>
      </View>

      {/* Carte */}
      <MosqueMap mosques={MOSQUES} referenceId={referenceId} qiblaDeg={qibla} onPressMarker={openDetail} />

      {/* Référence */}
      <ReferenceCard
        mosque={reference}
        distanceLabel={formatDistance(refKm)}
        driveLabel={`${driveMinutes(refKm)} min en voiture`}
        clock={clock}
        onPress={() => openDetail(reference.id)}
        onGo={() => openDirections(reference.coords, reference.name)}
        onChange={() => openDetail(reference.id)}
        onCall={() => callPhone(reference.phone)}
      />

      {/* Autour de toi */}
      <View style={{ gap: Spacing.md }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text variant="label" color="tertiary">Autour de toi</Text>
          <View style={[styles.radiusToggle, { backgroundColor: theme.surface }]}>
            {RADII.map((r) => {
              const active = r === radiusKm;
              return (
                <Text
                  key={r}
                  onPress={() => setRadius(r)}
                  style={[styles.radiusBtn, active && { backgroundColor: theme.accent }]}
                  color={active ? '#fff' : 'secondary'}>
                  {r}km
                </Text>
              );
            })}
          </View>
        </View>

        {around.length === 0 ? (
          <Text variant="caption" color="tertiary" style={{ textAlign: 'center', paddingVertical: 16 }}>
            Aucune mosquée dans ce rayon.
          </Text>
        ) : (
          around.map(({ mosque, km }) => (
            <MosqueListItem
              key={mosque.id}
              name={mosque.name}
              distanceLabel={formatDistance(km)}
              nextLabel={nextLabel}
              isFavorite={favorites.includes(mosque.id)}
              onPress={() => openDetail(mosque.id)}
              onToggleFavorite={() => toggleFavorite(mosque.id)}
              onGo={() => openDirections(mosque.coords, mosque.name)}
            />
          ))
        )}
      </View>
    </ScrollView>
  );
}

const styles = {
  search: {
    flex: 1,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 8,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: Radius.pill,
    borderWidth: 1,
  },
  radiusToggle: { flexDirection: 'row' as const, borderRadius: 100, padding: 2, gap: 1 },
  radiusBtn: {
    fontSize: 9,
    fontWeight: '600' as const,
    letterSpacing: 0.5,
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: 100,
    overflow: 'hidden' as const,
  },
};

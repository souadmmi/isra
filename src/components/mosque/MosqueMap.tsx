/**
 * Carte stylisée (PAS une vraie carte) reproduisant le SVG du prototype mosquée :
 * routes, parc, rivière, pâtés de maisons, étiquettes de rues. Par-dessus :
 * marqueurs (référence en or + halo pulsant, position utilisateur en bleu),
 * indicateur Qibla et boutons d'action.
 */
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Path, RadialGradient, Rect, Stop, Text as SvgText } from 'react-native-svg';

import { Icon } from '@/components/Icon';
import { Text } from '@/components/Text';
import { Radius } from '@/theme/layout';
import { useResolvedThemeName, useTheme } from '@/theme/useTheme';
import type { Mosque } from '@/data/mosques';

const MAP_HEIGHT = 260;

/** Petite coupole pour l'intérieur des marqueurs. */
function Dome({ color }: { color: string }) {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24">
      <Path d="M5 20 v-6 a7 7 0 0 1 14 0 v6 z" fill={color} />
      <Path d="M12 3 l-1.5 3 h3 z" fill={color} />
      <Rect x="11" y="14" width="2" height="6" fill="rgba(255,255,255,0.35)" />
    </Svg>
  );
}

/** Halo qui pulse (réutilisé pour la référence et l'utilisateur). */
function PulseHalo({ size, color }: { size: number; color: string }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(v, { toValue: 1, duration: 2200, useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [v]);
  return (
    <Animated.View
      style={{
        position: 'absolute',
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: color,
        opacity: v.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0] }),
        transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.9] }) }],
      }}
    />
  );
}

function MapBackground({ mode }: { mode: 'dark' | 'light' }) {
  const dark = mode === 'dark';
  const p = dark
    ? {
        bg: '#171a24', bgL: '#1f2331', park: '#1e2a1f', parkL: '#243528',
        water: '#0e1928', waterL: '#14223a', road: '#2c3148', roadHi: '#3d435d',
        road2: '#1f2331', bld: '#1c1f2c', bldA: '#22263a', text: 'rgba(255,255,255,0.12)',
      }
    : {
        bg: '#ede4d2', bgL: '#f3ecdc', park: '#cfdcbe', parkL: '#d8e4c8',
        water: '#b6d1e4', waterL: '#c2dbed', road: '#ffffff', roadHi: '#fbf7ed',
        road2: '#f7eed8', bld: '#e0d4ba', bldA: '#d9ccac', text: 'rgba(60,45,30,0.15)',
      };

  return (
    <Svg width="100%" height={MAP_HEIGHT} viewBox="0 0 320 260" preserveAspectRatio="xMidYMid slice">
      <Defs>
        <RadialGradient id="vig" cx="50%" cy="50%" r="70%">
          <Stop offset="60%" stopColor={p.bgL} stopOpacity={0} />
          <Stop offset="100%" stopColor={p.bg} stopOpacity={0.6} />
        </RadialGradient>
      </Defs>
      <Rect width={320} height={260} fill={p.bg} />

      {/* Rivière (coin haut-droit) */}
      <Path d="M 240,-10 Q 230,40 280,60 Q 320,80 340,40 L 340,-10 Z" fill={p.water} opacity={0.95} />
      {/* Parc (bas-gauche) */}
      <Path d="M 0,200 Q 30,180 70,185 Q 100,190 110,220 L 105,260 L 0,260 Z" fill={p.park} />
      <Circle cx={25} cy={220} r={3} fill={p.parkL} opacity={0.8} />
      <Circle cx={50} cy={235} r={2.5} fill={p.parkL} opacity={0.7} />
      <Circle cx={80} cy={215} r={2.8} fill={p.parkL} opacity={0.75} />
      <Circle cx={90} cy={240} r={3} fill={p.parkL} opacity={0.7} />

      {/* Pâtés de maisons */}
      <Rect x={135} y={20} width={40} height={28} fill={p.bld} opacity={0.5} rx={2} />
      <Rect x={180} y={20} width={35} height={30} fill={p.bldA} opacity={0.45} rx={2} />
      <Rect x={135} y={55} width={55} height={35} fill={p.bld} opacity={0.5} rx={2} />
      <Rect x={200} y={100} width={32} height={22} fill={p.bld} opacity={0.55} rx={2} />
      <Rect x={240} y={105} width={40} height={25} fill={p.bldA} opacity={0.4} rx={2} />
      <Rect x={135} y={170} width={48} height={30} fill={p.bld} opacity={0.5} rx={2} />
      <Rect x={195} y={170} width={35} height={32} fill={p.bldA} opacity={0.45} rx={2} />
      <Rect x={245} y={170} width={42} height={30} fill={p.bld} opacity={0.5} rx={2} />

      {/* Routes principales */}
      <Path d="M 0,140 Q 50,135 120,138 Q 200,142 320,140" stroke={p.road} strokeWidth={11} fill="none" strokeLinecap="round" />
      <Path d="M 120,0 Q 122,80 125,138 Q 128,200 130,260" stroke={p.road} strokeWidth={9} fill="none" strokeLinecap="round" />
      {/* Routes secondaires */}
      <Path d="M 0,90 Q 60,88 130,90" stroke={p.road2} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.85} />
      <Path d="M 200,0 L 195,138" stroke={p.road2} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.85} />
      <Path d="M 260,0 L 264,140" stroke={p.road2} strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.8} />
      <Path d="M 130,170 L 320,168" stroke={p.road2} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.85} />

      <SvgText x={60} y={135} fontSize={6} fill={p.text} letterSpacing={1.5}>RUE DES MARTYRS</SvgText>
      <SvgText x={170} y={86} fontSize={6} fill={p.text} letterSpacing={1.5}>AV. JEAN JAURÈS</SvgText>

      <Rect width={320} height={260} fill="url(#vig)" />
      {/* Trait pointillé : guide utilisateur → mosquée de référence */}
      <Path d="M 160,162 Q 180,135 200,108" stroke="#d89c50" strokeWidth={1.5} fill="none" strokeDasharray="3 3" opacity={0.7} />
    </Svg>
  );
}

interface MarkerProps {
  isReference: boolean;
  top: string;
  left: string;
  onPress: () => void;
}

function Marker({ isReference, top, left, onPress }: MarkerProps) {
  const size = isReference ? 38 : 28;
  return (
    <Pressable
      onPress={onPress}
      style={[styles.marker, { top: top as any, left: left as any }]}
      hitSlop={8}>
      {isReference && (
        <View style={styles.haloWrap} pointerEvents="none">
          <PulseHalo size={38} color="rgba(216,156,80,0.45)" />
        </View>
      )}
      {isReference ? (
        <LinearGradient
          colors={['#e6b46a', '#c88a3a']}
          style={[styles.pin, { width: size, height: size }]}>
          <View style={{ transform: [{ rotate: '45deg' }] }}>
            <Dome color="#fff" />
          </View>
        </LinearGradient>
      ) : (
        <View style={[styles.pin, styles.pinPlain, { width: size, height: size }]}>
          <View style={{ transform: [{ rotate: '45deg' }] }}>
            <Dome color="#2a2118" />
          </View>
        </View>
      )}
    </Pressable>
  );
}

interface MosqueMapProps {
  mosques: Mosque[];
  referenceId: string;
  qiblaDeg: number;
  onPressMarker: (id: string) => void;
}

export function MosqueMap({ mosques, referenceId, qiblaDeg, onPressMarker }: MosqueMapProps) {
  const theme = useTheme();
  const themeName = useResolvedThemeName();

  return (
    <View style={styles.container}>
      <MapBackground mode={themeName} />

      {/* Marqueurs des mosquées */}
      {mosques.map((m) => (
        <Marker
          key={m.id}
          isReference={m.id === referenceId}
          top={m.mapTop}
          left={m.mapLeft}
          onPress={() => onPressMarker(m.id)}
        />
      ))}

      {/* Position utilisateur */}
      <View style={[styles.user, { top: '62%', left: '50%' }]} pointerEvents="none">
        <PulseHalo size={28} color="rgba(58,132,232,0.5)" />
        <View style={styles.userDot} />
      </View>

      {/* Indicateur Qibla */}
      <View style={[styles.qibla, { backgroundColor: theme.surfaceStrong, borderColor: theme.accentBorder }]}>
        <View style={[styles.qiblaDisc, { borderColor: theme.accent, transform: [{ rotate: `${qiblaDeg}deg` }] }]}>
          <Svg width={6} height={6} viewBox="0 0 12 12">
            <Path d="M6 0 L9 8 L6 6.5 L3 8 Z" fill={theme.accent} />
          </Svg>
        </View>
        <Text style={{ fontSize: 9, letterSpacing: 1.2, color: theme.accent, fontWeight: '600' }}>
          QIBLA · {Math.round(qiblaDeg)}°
        </Text>
      </View>

      {/* Boutons carte (décoratifs) */}
      <View style={styles.actions}>
        <View style={[styles.actionBtn, { backgroundColor: theme.surfaceStrong, borderColor: theme.surfaceBorder }]}>
          <Icon name="navigation" size={14} color={theme.textSecondary} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: MAP_HEIGHT,
    borderRadius: Radius.xxl,
    overflow: 'hidden',
    position: 'relative',
  },
  marker: { position: 'absolute', alignItems: 'center', justifyContent: 'center', marginLeft: -14, marginTop: -38 },
  haloWrap: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
  pin: {
    borderRadius: 19,
    borderBottomLeftRadius: 2,
    transform: [{ rotate: '-45deg' }],
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  pinPlain: { backgroundColor: 'rgba(255,255,255,0.95)' },
  user: { position: 'absolute', alignItems: 'center', justifyContent: 'center', marginLeft: -7, marginTop: -7 },
  userDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#3a84e8', borderWidth: 2.5, borderColor: '#fff' },
  qibla: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 100,
    borderWidth: 1,
  },
  qiblaDisc: { width: 14, height: 14, borderRadius: 7, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  actions: { position: 'absolute', top: 10, right: 10, gap: 6 },
  actionBtn: { width: 32, height: 32, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});

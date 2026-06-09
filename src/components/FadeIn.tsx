/**
 * Petite animation d'entrée (fondu + légère montée), pilotée par RN Animated
 * (pas de worklet). Rejoue à chaque changement de `key`.
 */
import { useEffect, useRef } from 'react';
import { Animated, type ViewStyle } from 'react-native';

interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  /** Décalage vertical initial (px). 0 pour un simple fondu. */
  offset?: number;
  style?: ViewStyle;
}

export function FadeIn({ children, delay = 0, duration = 280, offset = 8, style }: FadeInProps) {
  const v = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration, delay, useNativeDriver: true }).start();
  }, [v, duration, delay]);

  return (
    <Animated.View
      style={[
        { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [offset, 0] }) }] },
        style,
      ]}>
      {children}
    </Animated.View>
  );
}

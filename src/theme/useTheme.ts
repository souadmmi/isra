/**
 * Hook central pour accéder au thème résolu (dark ou light).
 *
 * Combine la préférence utilisateur (store) avec le thème système.
 * Tous les composants passent par ici — jamais par `useColorScheme` directement.
 */
import { useColorScheme } from 'react-native';

import { useThemeStore } from '@/store/useThemeStore';
import { Themes, type Theme, type ThemeName } from './colors';

export function useResolvedThemeName(): ThemeName {
  const preference = useThemeStore((s) => s.preference);
  const system = useColorScheme();
  if (preference === 'system') {
    return system === 'light' ? 'light' : 'dark';
  }
  return preference;
}

export function useTheme(): Theme {
  const name = useResolvedThemeName();
  return Themes[name];
}

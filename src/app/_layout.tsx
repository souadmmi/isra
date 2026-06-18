/**
 * Layout racine de l'application.
 *
 * 
 * 
 * 
 * 
 * 
 * Responsabilités :
 *  - charger les polices + réhydrater les stores persistés (AsyncStorage) ;
 *  - rediriger vers l'onboarding tant qu'il n'est pas terminé ;
 *  - initialiser la position + planifier les notifications de prière ;
 *  - poser le fond thématisé + la StatusBar système ;
 *  - déclarer la pile de navigation (onglets + écrans plein écran).
 */
import { useFonts } from 'expo-font';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useBlockingWatcher } from '@/hooks/useBlockingWatcher';
import { useHydrated } from '@/hooks/useHydrated';
import { useNotificationScheduler } from '@/hooks/useNotificationScheduler';
import { blockingService } from '@/services/blocking/blockingController';
import { useBlockingStore } from '@/store/useBlockingStore';
import { useCycleStore } from '@/store/useCycleStore';
import { useHistoryStore } from '@/store/useHistoryStore';
import { useLocationStore } from '@/store/useLocationStore';
import { useMosqueStore } from '@/store/useMosqueStore';
import { useOnboardingStore } from '@/store/useOnboardingStore';
import { useSettingsStore } from '@/store/useSettingsStore';
import { useThemeStore } from '@/store/useThemeStore';
import { FontAssets } from '@/theme/fonts';
import { useResolvedThemeName, useTheme } from '@/theme/useTheme';

SplashScreen.preventAutoHideAsync();

// Stores persistés à réhydrater avant de décider de la route initiale.
const PERSISTED = [
  useThemeStore,
  useSettingsStore,
  useMosqueStore,
  useHistoryStore,
  useCycleStore,
  useBlockingStore,
  useOnboardingStore,
];

export default function RootLayout() {
  const [fontsLoaded] = useFonts(FontAssets);
  const hydrated = useHydrated(PERSISTED);
  const theme = useTheme();
  const themeName = useResolvedThemeName();
  const loadLocation = useLocationStore((s) => s.load);
  const coords = useLocationStore((s) => s.coords);
  const method = useSettingsStore((s) => s.calculationMethod);
  const onboardingDone = useOnboardingStore((s) => s.completed);

  const ready = fontsLoaded && hydrated;

  useEffect(() => {
    loadLocation();
  }, [loadLocation]);

  // Une fois prêt : rediriger vers l'onboarding si besoin, puis masquer le splash.
  useEffect(() => {
    if (!ready) return;
    if (!onboardingDone) router.replace('/onboarding');
    SplashScreen.hideAsync();
  }, [ready, onboardingDone]);

  // Le déclenchement du blocage (auto ou debug) ouvre l'écran plein écran.
  useEffect(() => {
    const unsubscribe = blockingService.onBlockingTriggered(() => {
      router.push('/blocage');
    });
    return unsubscribe;
  }, []);

  useBlockingWatcher(coords, method);
  useNotificationScheduler(coords, method);

  if (!ready) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <View style={{ flex: 1, backgroundColor: theme.background }}>
          <StatusBar style={themeName === 'dark' ? 'light' : 'dark'} />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: theme.background },
            }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen
              name="blocage"
              options={{ presentation: 'fullScreenModal', gestureEnabled: false, animation: 'fade' }}
            />
            <Stack.Screen
              name="focus"
              options={{ presentation: 'fullScreenModal', gestureEnabled: false, animation: 'fade' }}
            />
            <Stack.Screen name="mosque-detail" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="onboarding" options={{ gestureEnabled: false, animation: 'fade' }} />
            <Stack.Screen name="paywall" options={{ presentation: 'modal' }} />
            <Stack.Screen name="debug" options={{ presentation: 'modal' }} />
          </Stack>
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

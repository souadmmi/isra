/**
 * Layout racine de l'application.
 *
 * Responsabilités :
 *  - charger les polices (Amiri + Outfit) et masquer le splash une fois prêt ;
 *  - initialiser la position de l'utilisateur ;
 *  - poser le fond thématisé + la StatusBar système (claire/sombre) ;
 *  - déclarer la pile de navigation : groupe d'onglets + écrans plein écran
 *    (blocage, focus), onboarding et paywall.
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
import { blockingService } from '@/services/blocking/blockingController';
import { FontAssets } from '@/theme/fonts';
import { useResolvedThemeName, useTheme } from '@/theme/useTheme';
import { useLocationStore } from '@/store/useLocationStore';
import { useSettingsStore } from '@/store/useSettingsStore';

// Garde le splash visible tant que les polices ne sont pas chargées.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts(FontAssets);
  const theme = useTheme();
  const themeName = useResolvedThemeName();
  const loadLocation = useLocationStore((s) => s.load);
  const coords = useLocationStore((s) => s.coords);
  const method = useSettingsStore((s) => s.calculationMethod);

  // Charge la position dès le démarrage (repli Lyon si refus/émulateur).
  useEffect(() => {
    loadLocation();
  }, [loadLocation]);

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  // Le déclenchement du blocage (auto ou debug) ouvre l'écran plein écran.
  useEffect(() => {
    const unsubscribe = blockingService.onBlockingTriggered(() => {
      router.push('/blocage');
    });
    return unsubscribe;
  }, []);

  // Surveille l'arrivée de l'heure des prières pour déclencher le blocage.
  useBlockingWatcher(coords, method);

  if (!fontsLoaded) {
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
            <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
            <Stack.Screen name="paywall" options={{ presentation: 'modal' }} />
            <Stack.Screen name="debug" options={{ presentation: 'modal' }} />
          </Stack>
        </View>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

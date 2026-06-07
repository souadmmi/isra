/**
 * Groupe d'onglets : Accueil / Tracker / Mosquée / Réglages.
 * Utilise les onglets JS d'expo-router avec notre barre flottante personnalisée
 * (verre dépoli) en lieu et place de la tab bar native.
 */
import { Tabs } from 'expo-router/js-tabs';

import { BottomNav } from '@/components/BottomNav';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <BottomNav {...props} />}
      screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" options={{ title: 'Accueil' }} />
      <Tabs.Screen name="tracker" options={{ title: 'Tracker' }} />
      <Tabs.Screen name="mosque" options={{ title: 'Mosquée' }} />
      <Tabs.Screen name="settings" options={{ title: 'Réglages' }} />
    </Tabs>
  );
}

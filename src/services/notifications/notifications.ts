/**
 * Notifications locales (expo-notifications) : rappel à l'heure de chaque prière
 * + rappel anticipé optionnel. 100 % local, compatible Expo Go (Android).
 */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { computeDayTimes } from '@/services/prayer/prayerTimes';
import type { CalculationMethodId, Coords } from '@/services/prayer/types';
import { PRAYER_LIST } from '@/theme/prayers';

// Affiche les notifications même quand l'app est au premier plan.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
  }),
});

export interface NotificationSettings {
  adhanEnabled: boolean;
  reminderBeforeMin: number;
}

/** Demande la permission de notifier + prépare le canal Android. */
export async function ensureNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('prayers', {
      name: 'Prières',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
    });
  }
  const { status } = await Notifications.getPermissionsAsync();
  if (status === 'granted') return true;
  const req = await Notifications.requestPermissionsAsync();
  return req.status === 'granted';
}

/**
 * (Re)planifie les notifications des prières restantes aujourd'hui.
 * Annule d'abord toutes les notifications déjà programmées.
 */
export async function scheduleForToday(
  coords: Coords,
  method: CalculationMethodId,
  settings: NotificationSettings,
): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  if (!settings.adhanEnabled) return;

  const now = new Date();
  const { times } = computeDayTimes(coords, now, method);

  for (const p of PRAYER_LIST) {
    const time = times[p.key];

    // Rappel anticipé.
    if (settings.reminderBeforeMin > 0) {
      const remindAt = new Date(time.getTime() - settings.reminderBeforeMin * 60000);
      if (remindAt > now) {
        await Notifications.scheduleNotificationAsync({
          content: { title: `${p.name} bientôt`, body: `L'adhan dans ${settings.reminderBeforeMin} min.` },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: remindAt, channelId: 'prayers' },
        });
      }
    }

    // Notification à l'heure de la prière.
    if (time > now) {
      await Notifications.scheduleNotificationAsync({
        content: { title: `🕌 ${p.name} — ${p.arabic}`, body: "C'est l'heure de la prière." },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: time, channelId: 'prayers' },
      });
    }
  }
}

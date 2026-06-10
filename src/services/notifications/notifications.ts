/**
 * Notifications locales de prière (expo-notifications).
 *
 * ⚠️ Depuis le SDK 53, expo-notifications n'est PAS supporté dans Expo Go
 * (l'import seul déclenche une erreur). On le charge donc paresseusement et
 * UNIQUEMENT hors Expo Go : dans Expo Go, tout devient un no-op silencieux ;
 * dans un development build, les notifications fonctionnent automatiquement.
 */
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';
import type * as NotificationsModule from 'expo-notifications';

import { computeDayTimes } from '@/services/prayer/prayerTimes';
import type { CalculationMethodId, Coords } from '@/services/prayer/types';
import { PRAYER_LIST } from '@/theme/prayers';

/** true si on tourne dans l'app Expo Go (où expo-notifications est indisponible). */
export const NOTIFICATIONS_AVAILABLE =
  Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;

let handlerConfigured = false;

/** Charge expo-notifications à la demande, seulement si disponible. */
function getNotifications(): typeof NotificationsModule | null {
  if (!NOTIFICATIONS_AVAILABLE) return null;
  // require paresseux : jamais évalué dans Expo Go → pas d'erreur.
  const N = require('expo-notifications') as typeof NotificationsModule;
  if (!handlerConfigured) {
    N.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });
    handlerConfigured = true;
  }
  return N;
}

export interface NotificationSettings {
  adhanEnabled: boolean;
  reminderBeforeMin: number;
}

/** Demande la permission + prépare le canal Android. No-op dans Expo Go. */
export async function ensureNotificationPermission(): Promise<boolean> {
  const N = getNotifications();
  if (!N) return false;

  if (Platform.OS === 'android') {
    await N.setNotificationChannelAsync('prayers', {
      name: 'Prières',
      importance: N.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
    });
  }
  const { status } = await N.getPermissionsAsync();
  if (status === 'granted') return true;
  const req = await N.requestPermissionsAsync();
  return req.status === 'granted';
}

/** (Re)planifie les notifications des prières restantes aujourd'hui. */
export async function scheduleForToday(
  coords: Coords,
  method: CalculationMethodId,
  settings: NotificationSettings,
): Promise<void> {
  const N = getNotifications();
  if (!N) return;

  await N.cancelAllScheduledNotificationsAsync();
  if (!settings.adhanEnabled) return;

  const now = new Date();
  const { times } = computeDayTimes(coords, now, method);

  for (const p of PRAYER_LIST) {
    const time = times[p.key];

    if (settings.reminderBeforeMin > 0) {
      const remindAt = new Date(time.getTime() - settings.reminderBeforeMin * 60000);
      if (remindAt > now) {
        await N.scheduleNotificationAsync({
          content: { title: `${p.name} bientôt`, body: `L'adhan dans ${settings.reminderBeforeMin} min.` },
          trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: remindAt, channelId: 'prayers' },
        });
      }
    }

    if (time > now) {
      await N.scheduleNotificationAsync({
        content: { title: `🕌 ${p.name} — ${p.arabic}`, body: "C'est l'heure de la prière." },
        trigger: { type: N.SchedulableTriggerInputTypes.DATE, date: time, channelId: 'prayers' },
      });
    }
  }
}

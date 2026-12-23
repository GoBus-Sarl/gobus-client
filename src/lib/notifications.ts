import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { api } from './api';

/**
 * Push notifications sent by the GoBus backend (trip reminders: the day before and 2 h before
 * departure). The app only registers this device's Expo push token for the signed-in user.
 */

export const supported = Platform.OS !== 'web';

/** Must match `ANDROID_CHANNEL` in the backend PushService. */
const CHANNEL = 'trip-reminders';
const KIND = 'trip-reminder';

if (supported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: 'Rappels de voyage',
    description: 'Rappels avant le départ de vos voyages.',
    importance: AndroidImportance.HIGH,
  });
}

/** Current permission, prompting the user only when `ask` is true and the OS still allows it. */
export async function ensurePermission(ask: boolean): Promise<boolean> {
  if (!supported) return false;
  await ensureChannel(); // Android 13+ only shows the prompt once a channel exists.
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!ask || !current.canAskAgain) return false;
  const next = await Notifications.requestPermissionsAsync();
  return next.granted;
}

/** Token sent to the backend for the current session (needed to unregister at sign-out). */
let registeredToken: string | null = null;

/** Sends this device's push token to the backend for the signed-in user. */
export async function registerPushToken() {
  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  const { data: token } = await Notifications.getExpoPushTokenAsync({ projectId });
  if (token === registeredToken) return;
  await api('/push-tokens', { method: 'POST', body: { token, platform: Platform.OS } });
  registeredToken = token;
}

/** Detaches the device from the account. Best effort: must be called while the JWT is still stored. */
export async function unregisterPushToken() {
  const token = registeredToken;
  registeredToken = null;
  if (!token) return;
  await api('/push-tokens/unregister', { method: 'POST', body: { token } }).catch(() => {});
}

/** Booking id carried by a tapped trip reminder, if any. */
export function bookingIdFromResponse(response: Notifications.NotificationResponse | null | undefined) {
  const data = response?.notification.request.content.data;
  return data?.kind === KIND && typeof data.bookingId === 'string' ? data.bookingId : undefined;
}

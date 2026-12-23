import * as Notifications from 'expo-notifications';
import { AndroidImportance } from 'expo-notifications';
import { Platform } from 'react-native';

import { bookingState, departureAt, depTime, routeTitle } from './format';
import type { Booking } from './types';

/**
 * Local reminders for upcoming trips. They are scheduled on the device from the user's bookings
 * (no push server needed) and re-synced every time the bookings list changes.
 */

export const supported = Platform.OS !== 'web';

const CHANNEL = 'trip-reminders';
const KIND = 'trip-reminder';
const HOUR = 60 * 60_000;
/** iOS keeps at most 64 pending local notifications per app. */
const MAX_SCHEDULED = 60;

type Reminder = { id: string; date: Date; title: string; body: string; bookingId: string };

/** Offsets before departure, with the wording of each reminder. */
const offsets: { key: string; before: number; title: string; body: (b: Booking) => string }[] = [
  {
    key: '24h',
    before: 24 * HOUR,
    title: 'Votre voyage est demain',
    body: (b) => `${routeTitle(b.trip.departureCity, b.trip.arrivalCity)} — départ demain à ${depTime(b.trip)}. Pensez à préparer votre billet.`,
  },
  {
    key: '2h',
    before: 2 * HOUR,
    title: 'Départ dans 2 heures',
    body: (b) => `${routeTitle(b.trip.departureCity, b.trip.arrivalCity)} à ${depTime(b.trip)}. Présentez-vous en avance avec votre QR code.`,
  },
];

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

/** Reminders to schedule for a set of bookings: paid, valid trips whose reminder time is still ahead. */
export function plannedReminders(bookings: Booking[], now = new Date()): Reminder[] {
  return bookings
    .filter((b) => b.status === 'CONFIRMED' && bookingState(b) === 'Valide')
    .flatMap((b) => {
      const dep = +departureAt(b.trip);
      return offsets
        .map((o) => ({
          id: `${KIND}-${b.id}-${o.key}`,
          date: new Date(dep - o.before),
          title: o.title,
          body: o.body(b),
          bookingId: b.id,
        }))
        .filter((r) => +r.date > +now);
    })
    .sort((a, z) => +a.date - +z.date)
    .slice(0, MAX_SCHEDULED);
}

async function ensureChannel() {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(CHANNEL, {
    name: 'Rappels de voyage',
    description: 'Rappels avant le départ de vos voyages.',
    importance: AndroidImportance.HIGH,
  });
}

/** Current permission, asking the user only if they have never been asked (or `ask` is forced). */
export async function ensurePermission(ask: boolean): Promise<boolean> {
  if (!supported) return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!ask || !current.canAskAgain) return false;
  await ensureChannel(); // Android 13+ only shows the prompt once a channel exists.
  const next = await Notifications.requestPermissionsAsync();
  return next.granted;
}

/** Removes every trip reminder previously scheduled by the app. */
export async function cancelTripReminders() {
  if (!supported) return;
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((n) => n.content.data?.kind === KIND)
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
}

/** Replaces the scheduled reminders with the ones matching `bookings`. */
export async function syncTripReminders(bookings: Booking[]) {
  if (!supported) return;
  const reminders = plannedReminders(bookings);
  await cancelTripReminders();
  if (!reminders.length) return;
  await ensureChannel();
  for (const r of reminders) {
    await Notifications.scheduleNotificationAsync({
      identifier: r.id,
      content: { title: r.title, body: r.body, sound: true, data: { kind: KIND, bookingId: r.bookingId } },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.date, channelId: CHANNEL },
    });
  }
}

/** Booking id carried by a tapped trip reminder, if any. */
export function bookingIdFromResponse(response: Notifications.NotificationResponse | null | undefined) {
  const data = response?.notification.request.content.data;
  return data?.kind === KIND && typeof data.bookingId === 'string' ? data.bookingId : undefined;
}

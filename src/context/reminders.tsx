import { router } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { useAuth } from '@/context/auth';
import {
  bookingIdFromResponse,
  cancelTripReminders,
  ensurePermission,
  plannedReminders,
  supported,
  syncTripReminders,
} from '@/lib/notifications';
import { useBookings } from '@/lib/queries';
import { keys, storage } from '@/lib/storage';

type RemindersValue = {
  supported: boolean;
  /** User preference (on by default). */
  enabled: boolean;
  /** Turns reminders on/off. Resolves `false` when turning on fails because notifications are not allowed. */
  setEnabled: (on: boolean) => Promise<boolean>;
};

const RemindersContext = createContext<RemindersValue | null>(null);

/** Keeps the device's trip reminders in sync with the signed-in user's bookings. */
export function RemindersProvider({ children }: { children: ReactNode }) {
  const { signedIn } = useAuth();
  const { data: bookings } = useBookings();
  const [enabled, setEnabledState] = useState(true);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    storage
      .get(keys.tripReminders)
      .then((v) => setEnabledState(v !== '0'))
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!supported || !loaded) return;
    if (!signedIn || !enabled) {
      void cancelTripReminders().catch(() => {});
      return;
    }
    if (!bookings) return;
    let cancelled = false;
    (async () => {
      // Only ask for permission once the user actually has a trip to be reminded of.
      const ask = plannedReminders(bookings).length > 0;
      const granted = await ensurePermission(ask);
      if (cancelled) return;
      await (granted ? syncTripReminders(bookings) : cancelTripReminders());
    })().catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [signedIn, enabled, bookings, loaded]);

  const setEnabled = useCallback(async (on: boolean) => {
    if (on && !(await ensurePermission(true))) return false;
    setEnabledState(on);
    await storage.set(keys.tripReminders, on ? '1' : '0');
    return true;
  }, []);

  const value = useMemo(() => ({ supported, enabled, setEnabled }), [enabled, setEnabled]);
  return <RemindersContext.Provider value={value}>{children}</RemindersContext.Provider>;
}

export function useReminders() {
  const ctx = useContext(RemindersContext);
  if (!ctx) throw new Error('useReminders must be used inside RemindersProvider');
  return ctx;
}

/** Opens the ticket when the user taps a trip reminder (also when it launched the app). */
export function useReminderTaps(active: boolean) {
  useEffect(() => {
    if (!supported || !active) return;
    const open = (response: Notifications.NotificationResponse | null) => {
      const id = bookingIdFromResponse(response);
      if (!id) return;
      Notifications.clearLastNotificationResponse();
      router.push(`/ticket/${id}`);
    };
    open(Notifications.getLastNotificationResponse());
    const sub = Notifications.addNotificationResponseReceivedListener(open);
    return () => sub.remove();
  }, [active]);
}

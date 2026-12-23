import { router } from 'expo-router';
import * as Notifications from 'expo-notifications';
import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';

import { useAuth } from '@/context/auth';
import { bookingState } from '@/lib/format';
import { bookingIdFromResponse, ensurePermission, registerPushToken, supported, unregisterPushToken } from '@/lib/notifications';
import { useBookings, useUpdatePreferences } from '@/lib/queries';

type RemindersValue = {
  supported: boolean;
  /** Account preference `notifyPush` (on by default). */
  enabled: boolean;
  /** Turns reminders on/off. Resolves `false` when turning on fails because notifications are not allowed. */
  setEnabled: (on: boolean) => Promise<boolean>;
};

const RemindersContext = createContext<RemindersValue | null>(null);

/** Registers this device for the backend's trip reminder pushes while the user is signed in. */
export function RemindersProvider({ children }: { children: ReactNode }) {
  const { signedIn, user } = useAuth();
  const { data: bookings } = useBookings();
  const update = useUpdatePreferences();
  const enabled = user?.notifyPush !== false;
  // Ask for permission only once the user has a paid trip ahead (contextual prompt).
  const hasUpcomingTrip = !!bookings?.some((b) => b.status === 'CONFIRMED' && bookingState(b) === 'Valide');

  useEffect(() => {
    if (!supported || !signedIn || !user) return;
    if (!enabled) {
      void unregisterPushToken();
      return;
    }
    (async () => {
      if (await ensurePermission(hasUpcomingTrip)) await registerPushToken();
    })().catch(() => {});
  }, [signedIn, user, enabled, hasUpcomingTrip]);

  const { mutateAsync } = update;
  const setEnabled = useCallback(
    async (on: boolean) => {
      if (on && !(await ensurePermission(true))) return false;
      await mutateAsync({ notifyPush: on });
      return true;
    },
    [mutateAsync],
  );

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

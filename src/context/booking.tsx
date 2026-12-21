import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { localDay } from '@/lib/format';
import { keys, storage } from '@/lib/storage';
import type { Booking, PaymentInit, Trip } from '@/lib/types';

export type ExtraPassenger = { name: string; age: string };

/** Search criteria and the in-progress booking, shared across the booking flow screens. */
type BookingValue = {
  from: string;
  to: string;
  date: Date;
  count: number;
  recent: [string, string][];
  trip: Trip | null;
  /** Passengers other than the buyer (the backend adds the buyer's ticket itself). */
  extras: ExtraPassenger[];
  /** Existing PENDING booking being paid again (repay flow). */
  resume: Booking | null;
  payment: (PaymentInit & { methodLabel: string; phone: string }) | null;
  setFrom: (c: string) => void;
  setTo: (c: string) => void;
  setDate: (d: Date) => void;
  setCount: (n: number) => void;
  pushRecent: (from: string, to: string) => void;
  setTrip: (t: Trip | null) => void;
  setExtras: (p: ExtraPassenger[]) => void;
  setResume: (b: Booking | null) => void;
  setPayment: (p: BookingValue['payment']) => void;
};

const BookingContext = createContext<BookingValue | null>(null);

export function BookingProvider({ children }: { children: ReactNode }) {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [date, setDate] = useState(() => localDay(new Date()));
  const [count, setCount] = useState(1);
  const [recent, setRecent] = useState<[string, string][]>([]);
  const [trip, setTrip] = useState<Trip | null>(null);
  const [extras, setExtras] = useState<ExtraPassenger[]>([]);
  const [resume, setResume] = useState<Booking | null>(null);
  const [payment, setPayment] = useState<BookingValue['payment']>(null);

  useEffect(() => {
    storage.getJSON<[string, string][]>(keys.recent, []).then((r) => {
      setRecent(r);
      if (r[0]) {
        setFrom((f) => f || r[0][0]);
        setTo((t) => t || r[0][1]);
      }
    });
  }, []);

  const pushRecent = useCallback((a: string, b: string) => {
    setRecent((prev) => {
      const next = [[a, b] as [string, string], ...prev.filter(([x, y]) => x !== a || y !== b)].slice(0, 3);
      storage.setJSON(keys.recent, next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      from, to, date, count, recent, trip, extras, resume, payment,
      setFrom, setTo, setDate, setCount, pushRecent, setTrip, setExtras, setResume, setPayment,
    }),
    [from, to, date, count, recent, trip, extras, resume, payment, pushRecent],
  );
  return <BookingContext.Provider value={value}>{children}</BookingContext.Provider>;
}

export function useBooking() {
  const ctx = useContext(BookingContext);
  if (!ctx) throw new Error('useBooking must be used inside BookingProvider');
  return ctx;
}

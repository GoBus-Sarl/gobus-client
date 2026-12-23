import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/context/auth';
import { api, apiData } from './api';
import { isoDay } from './format';
import type { Booking, PaymentInit, PaymentState, TicketQr, TripsPage, User } from './types';

export const qk = {
  bookings: ['bookings'] as const,
  booking: (id: string) => ['booking', id] as const,
  trips: (from: string, to: string, day: string, seats: number) => ['trips', from, to, day, seats] as const,
  qr: (ticketId: string) => ['qr', ticketId] as const,
};

/** Public trip search (no auth). The backend matches cities with `contains`, so results are re-filtered exactly. */
export function useTrips(from: string, to: string, date: Date, seats: number) {
  const day = isoDay(date);
  return useQuery({
    queryKey: qk.trips(from, to, day, seats),
    enabled: !!from && !!to,
    queryFn: async () => {
      const res = await api<TripsPage>('/trips-public', {
        auth: false,
        params: { departureCity: from, arrivalCity: to, date: day, per_page: 100 },
      });
      return (res?.trips_data?.data ?? []).filter(
        (t) =>
          t.status === 'SCHEDULED' &&
          t.departureCity.toLowerCase() === from.toLowerCase() &&
          t.arrivalCity.toLowerCase() === to.toLowerCase(),
      );
    },
  });
}

export function useCities() {
  return useQuery({
    queryKey: ['cities'],
    staleTime: 10 * 60_000,
    queryFn: async () => {
      const [dep, arr] = await Promise.all([
        apiData<{ departureCity: string }[]>('/trips-public/departureCities', { auth: false }),
        apiData<{ arrivalCity: string }[]>('/trips-public/arrivalCities', { auth: false }),
      ]);
      const departures = [...new Set((dep ?? []).map((c) => c.departureCity.trim()))].sort((a, b) => a.localeCompare(b, 'fr'));
      const arrivals = [...new Set((arr ?? []).map((c) => c.arrivalCity.trim()))].sort((a, b) => a.localeCompare(b, 'fr'));
      return { departures, arrivals };
    },
  });
}

export function useBookings() {
  const { signedIn } = useAuth();
  return useQuery({
    queryKey: qk.bookings,
    enabled: signedIn,
    queryFn: () => apiData<Booking[]>('/booking/all'),
  });
}

export function useBookingDetail(id: string) {
  const { signedIn } = useAuth();
  const qc = useQueryClient();
  return useQuery({
    queryKey: qk.booking(id),
    enabled: signedIn && !!id,
    // The detail route has boarding points but no payments; payments come from the list route.
    queryFn: async (): Promise<Booking> => {
      const [detail, list] = await Promise.all([
        apiData<Booking>(`/booking/${id}`),
        qc.fetchQuery({ queryKey: qk.bookings, queryFn: () => apiData<Booking[]>('/booking/all'), staleTime: 10_000 }),
      ]);
      return { ...detail, payments: list?.find((x) => x.id === id)?.payments ?? [] };
    },
    placeholderData: () => qc.getQueryData<Booking[]>(qk.bookings)?.find((b) => b.id === id),
  });
}

export function useTicketQr(ticketId: string | undefined, enabled: boolean) {
  return useQuery({
    queryKey: qk.qr(ticketId ?? ''),
    enabled: !!ticketId && enabled,
    queryFn: () => apiData<TicketQr>(`/ticket-qr/ticket/${ticketId}`),
  });
}

export function useCancelBooking() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      api<{ id: string; status: 'CANCELLED'; refundPending: boolean }>(`/booking/${id}/cancel`, { method: 'PATCH' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.bookings }),
  });
}

export type PayRequest = {
  phoneNumber: string;
  network: string;
} & ({ tripId: string; passengersNb: number; tickets: { passengerName: string; passengerAge: number }[] } | { bookingId: string; paymentId: string });

export function usePay() {
  return useMutation({
    mutationFn: (body: PayRequest) =>
      apiData<PaymentInit>('bookingId' in body ? '/payment-public/repay' : '/payment-public/request', {
        method: 'POST',
        body,
      }),
  });
}

export const fetchPaymentStatus = (paymentId: string) =>
  apiData<PaymentState>(`/payment-public/status/${paymentId}`);

export function useUpdateProfile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: { name?: string; fullName?: string; email?: string; phoneNumber?: string }) =>
      apiData<User>('/users/update/profile', { method: 'PUT', body }),
    onSuccess: (user) => qc.setQueryData(['me'], (old: User | undefined) => ({ ...old, ...user })),
  });
}

export function useUpdatePreferences() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: Partial<Pick<User, 'notifySms' | 'notifyEmail' | 'notifyPromotions' | 'notifyPush'>>) =>
      apiData<User>('/users/update/preference', { method: 'PATCH', body }),
    onMutate: (body) => {
      const previous = qc.getQueryData<User>(['me']);
      qc.setQueryData(['me'], (old: User | undefined) => (old ? { ...old, ...body } : old));
      return { previous };
    },
    onError: (_e, _b, ctx) => qc.setQueryData(['me'], ctx?.previous),
  });
}

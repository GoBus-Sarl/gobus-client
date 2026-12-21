import type { Booking, Payment, Trip } from './types';

/**
 * Trips are stored with Côte d'Ivoire local times as UTC (GMT+0), like the backend's `departureAt`
 * helper. All trip date/time maths therefore uses UTC getters, and calendar days are plain local days.
 */

export const localDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const sameDay = (a: Date, b: Date) => +localDay(a) === +localDay(b);

/** `YYYY-MM-DD` for the backend `date` filter (interpreted as a UTC day). */
export const isoDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('fr-FR', opts);
const shortFmt = fmt({ weekday: 'short', day: 'numeric', month: 'short' });
const longFmt = fmt({ weekday: 'long', day: 'numeric', month: 'long' });
const monthFmt = fmt({ month: 'long', year: 'numeric' });
const stripFmt = fmt({ weekday: 'short', day: 'numeric' });

export const shortDate = (d: Date) => shortFmt.format(d);
export const longDate = (d: Date) => longFmt.format(d);
export const monthName = (d: Date) => monthFmt.format(d);
export const stripDate = (d: Date) => stripFmt.format(d);
export const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const price = (n: number) => `${new Intl.NumberFormat('fr-FR').format(Math.round(n))} FCFA`;
export const passengerCount = (n: number) => `${n} passager${n === 1 ? '' : 's'}`;
export const routeTitle = (from: string, to: string) => `${from} – ${to}`;
export const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const hhmm = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
};
export const depTime = (t: Trip) => hhmm(t.departureTime);
export const arrTime = (t: Trip) => hhmm(t.arrivalTime);

/** Departure instant (date of `departureDate` + time of `departureTime`, both UTC). */
export const departureAt = (t: Pick<Trip, 'departureDate' | 'departureTime'>) => {
  const d = new Date(t.departureDate);
  const h = new Date(t.departureTime);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h.getUTCHours(), h.getUTCMinutes()));
};

/** Calendar day of the trip, as a local Date (for display with Intl). */
export const tripDay = (t: Pick<Trip, 'departureDate'>) => {
  const d = new Date(t.departureDate);
  return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
};

export const durationMinutes = (t: Trip) => {
  const dep = new Date(t.departureTime);
  const arr = new Date(t.arrivalTime);
  let m = (arr.getUTCHours() * 60 + arr.getUTCMinutes()) - (dep.getUTCHours() * 60 + dep.getUTCMinutes());
  if (m <= 0) m += 24 * 60;
  return m;
};
export const duration = (t: Trip) => {
  const m = durationMinutes(t);
  return `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}`;
};

export const dayPart = (t: Trip) => {
  const h = new Date(t.departureTime).getUTCHours();
  return h < 12 ? 'Matin' : h < 18 ? 'Après-midi' : 'Soir';
};

/** GoBus service fee per booking (mirrors backend `bookingServiceFee`): 200 + 1.8 % × (tickets + 200), rounded up. */
export const serviceFee = (ticketsPrice: number) => 200 + Math.ceil(((ticketsPrice + 200) * 18) / 1000);

export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((n) => n[0] ?? '')
    .join('')
    .toUpperCase();

/** Most recent payment of a booking. */
export const latestPayment = (b: Booking): Payment | undefined =>
  [...(b.payments ?? [])].sort((a, z) => +new Date(z.createdAt) - +new Date(a.createdAt))[0];

export type TicketState = 'Valide' | 'En attente' | 'Annulé' | 'Utilisé' | 'Expiré';
export const bookingState = (b: Booking): TicketState => {
  if (b.status === 'CANCELLED' || b.payments?.some((p) => p.status === 'REFUND')) return 'Annulé';
  if (b.status === 'PENDING') return 'En attente';
  if (b.tickets.length > 0 && b.tickets.every((t) => t.usedAt)) return 'Utilisé';
  if (departureAt(b.trip) < new Date()) return 'Expiré';
  return 'Valide';
};
export const bookingStatusLabel = (b: Booking) =>
  b.status === 'CANCELLED' ? 'Annulée' : b.status === 'PENDING' ? 'En attente' : 'Confirmée';

export const paymentStatusLabel = (p: Payment) =>
  p.status === 'PAID' ? 'Payé' : p.status === 'REFUND' ? 'Remboursé' : p.status === 'FAILED' ? 'Échoué' : 'Non payé';

/** Mobile money methods shown in the design, mapped to FeexPay networks for Côte d'Ivoire. */
export const methods = [
  { label: 'Orange Money', network: 'orange_ci', initials: 'OM', logo: require('@/assets/images/payment/orange.png') },
  { label: 'Moov Money', network: 'moov_ci', initials: 'MM', logo: require('@/assets/images/payment/moov.png'), zoom: true },
  { label: 'MTN Mobile Money', network: 'mtn_ci', initials: 'MTN', logo: require('@/assets/images/payment/mtn.png') },
  { label: 'Wave', network: 'wave_ci', initials: 'W', logo: require('@/assets/images/payment/wave.jpg') },
] as const;
export type Method = (typeof methods)[number];
export const methodFromPayment = (p?: Payment): Method | undefined =>
  methods.find((m) => p?.method === `feexpay-${m.network}`);

/** Ivorian mobile number → digits with country code, as FeexPay expects (e.g. 2250700000000). */
export const COUNTRY_CODE = '225';
export const toMobileMoney = (phone: string) => {
  const digits = phone.replace(/\D/g, '');
  return digits.startsWith(COUNTRY_CODE) && digits.length > 10 ? digits : `${COUNTRY_CODE}${digits}`;
};
export const localPhone = (phone: string) => {
  const digits = phone.replace(/\D/g, '');
  return digits.startsWith(COUNTRY_CODE) && digits.length > 10 ? digits.slice(COUNTRY_CODE.length) : digits;
};

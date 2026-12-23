/** Shapes returned by the GoBus backend (gobus_backend, Prisma models). Dates are ISO strings. */

export type BookingStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED';
export type PaymentStatus = 'UNPAID' | 'PAID' | 'REFUND' | 'FAILED';

export type LocationPoint = {
  id: string;
  name: string;
  address: string | null;
  city: string;
  type: 'BOARDING' | 'DROPPING';
};

export type Trip = {
  id: string;
  companyId: string;
  busType: 'STANDARD' | 'ECONOMY' | 'EXPRESS' | 'VIP';
  status: 'SCHEDULED' | 'CANCELLED' | 'COMPLETED';
  departureDate: string;
  departureCity: string;
  arrivalCity: string;
  departureTime: string;
  arrivalTime: string;
  price: number;
  totalSeat: number;
  availableSeat: number;
  comfortFeature?: { id: string; name: string }[];
  locationPointTrip?: LocationPoint[];
  company?: { id: string; name: string; companyLogo: string | null };
};

export type Ticket = {
  id: string;
  bookingId: string;
  seatNumber: number | null;
  passengerName: string;
  passengerAge: string;
  usedAt: string | null;
};

export type Payment = {
  id: string;
  amount: number;
  method: string;
  status: PaymentStatus;
  reference: string | null;
  commission: number | null;
  bookingId: string;
  createdAt: string;
};

export type Booking = {
  id: string;
  userId: string;
  tripId: string;
  status: BookingStatus;
  createdAt: string;
  trip: Trip;
  tickets: Ticket[];
  payments?: Payment[];
};

export type User = {
  id: string;
  name: string;
  fullName: string | null;
  email: string;
  PhoneNumber: string;
  userType: 'CLIENT' | 'COMPANY' | 'ADMIN';
  notifySms: boolean | null;
  notifyEmail: boolean | null;
  notifyPromotions: boolean | null;
  notifyPush?: boolean | null;
};

export type AuthPayload = {
  token: string;
  user: { id: string; name: string; email: string; phoneNumber: string; userType: string };
};

export type PaymentInit = {
  paymentId: string;
  bookingId: string;
  reference: string | null;
  status: string;
  amount: number;
  currency: string;
  paymentUrl: string | null;
  instructions: string;
};

export type PaymentState = {
  paymentId: string;
  reference: string | null;
  paymentStatus: PaymentStatus;
  bookingId: string;
  bookingStatus: BookingStatus;
  amount: number;
  currency: string;
};

export type TicketQr = {
  state: 'VALID' | 'USED' | 'EXPIRED' | 'CANCELLED';
  payload: string | null;
  expiresAt: string;
  usedAt: string | null;
};

export type TripsPage = {
  trips_data: { data: Trip[]; totalItems: number; totalPages: number; currentPage: number };
};

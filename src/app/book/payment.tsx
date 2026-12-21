import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button, Empty, Field, Group, MethodLogo, Row, Screen, SectionTitle, Step, T } from '@/components/ui';
import { useAuth } from '@/context/auth';
import { useBooking } from '@/context/booking';
import { ApiError, errorMessage } from '@/lib/api';
import {
  latestPayment,
  localPhone,
  methodFromPayment,
  methods,
  price,
  routeTitle,
  serviceFee,
  shortDate,
  toMobileMoney,
  tripDay,
  type Method,
} from '@/lib/format';
import { useBookings, usePay } from '@/lib/queries';

/** Step 2: summary, mobile money method and number, then FeexPay request (or repay for a pending booking). */
export default function Payment() {
  const { user } = useAuth();
  const b = useBooking();
  const pay = usePay();
  const { refetch: refetchBookings } = useBookings();
  const resume = b.resume;
  const previous = resume ? latestPayment(resume) : undefined;
  const [method, setMethod] = useState<Method>(methodFromPayment(previous) ?? methods[0]);
  const [phone, setPhone] = useState(localPhone(user?.PhoneNumber ?? ''));
  const [error, setError] = useState('');

  const trip = resume?.trip ?? b.trip;
  if (!trip) {
    return (
      <Screen>
        <Empty heading="Voyage introuvable">
          <Button variant="secondary" label="Retour à l’accueil" onPress={() => router.dismissTo('/')} />
        </Empty>
      </Screen>
    );
  }

  const passengers = resume ? resume.tickets.length : b.count;
  const tickets = trip.price * passengers;
  const fee = serviceFee(tickets);
  const total = previous?.amount ?? tickets + fee;

  const submit = () => {
    const digits = phone.replace(/\D/g, '');
    if (digits.length !== 10) return setError('Saisissez un numéro de téléphone à 10 chiffres.');
    setError('');
    const common = { phoneNumber: toMobileMoney(digits), network: method.network };
    pay.mutate(
      resume && previous
        ? { ...common, bookingId: resume.id, paymentId: previous.id }
        : {
            ...common,
            tripId: trip.id,
            passengersNb: b.count,
            tickets: b.extras.map((p) => ({ passengerName: p.name.trim(), passengerAge: Number(p.age) })),
          },
      {
        onSuccess: (init) => {
          b.setPayment({ ...init, methodLabel: method.label, phone: digits });
          router.push('/book/waiting');
        },
        onError: async (e) => {
          setError(errorMessage(e));
          // A provider error (502) leaves the new booking PENDING: switch to repay instead of booking twice.
          if (!resume && e instanceof ApiError && e.status === 502) {
            const { data } = await refetchBookings();
            const pending = (data ?? [])
              .filter((x) => x.tripId === trip.id && x.status === 'PENDING')
              .sort((a, z) => +new Date(z.createdAt) - +new Date(a.createdAt))[0];
            if (pending) b.setResume(pending);
          }
        },
      },
    );
  };

  return (
    <Screen
      title="Paiement"
      bottom={
        <>
          <Button label={`Payer ${price(total)}`} loading={pay.isPending} onPress={submit} />
          <T variant="small" tone="muted" style={{ marginTop: 8, textAlign: 'center' }}>
            Paiement sécurisé par FeexPay
          </T>
        </>
      }>
      <Step n={2} />
      <View style={{ marginBottom: 20 }}>
        <SectionTitle>Récapitulatif</SectionTitle>
        <Group>
          <Row label="Voyage" sub={routeTitle(trip.departureCity, trip.arrivalCity)} />
          <Row label="Date" value={shortDate(tripDay(trip))} />
          <Row label="Passagers" value={passengers} />
          <Row label="Prix par passager" value={price(trip.price)} />
          {!previous ? <Row label="Frais de service" value={price(fee)} /> : null}
          <Row label={<T weight="700">Total</T>} value={<T weight="700">{price(total)}</T>} />
        </Group>
      </View>

      <SectionTitle>Moyen de paiement</SectionTitle>
      <Group>
        {methods.map((m) => (
          <Row
            key={m.network}
            label={m.label}
            icon={<MethodLogo label={m.label} />}
            selected={method.network === m.network}
            onPress={() => setMethod(m)}
            accessibilityLabel={m.label}
          />
        ))}
      </Group>

      <Group style={{ marginTop: 16 }}>
        <Field
          label="Numéro de téléphone"
          prefix="+225"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          textContentType="telephoneNumber"
          autoComplete="tel"
          error={error}
        />
      </Group>
      <T tone="muted" style={{ marginTop: 8 }}>
        {method.network.startsWith('wave')
          ? 'Une page Wave s’ouvrira pour valider le paiement.'
          : 'Vous recevrez une demande de confirmation sur ce numéro.'}
      </T>
    </Screen>
  );
}

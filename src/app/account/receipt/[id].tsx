import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { Button, Empty, Group, Loading, MethodLogo, Row, Screen, T } from '@/components/ui';
import { methodFromPayment, paymentStatusLabel, price, routeTitle, shortDate } from '@/lib/format';
import { useBookings } from '@/lib/queries';

export default function Receipt() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, isLoading } = useBookings();
  const booking = data?.find((b) => b.payments?.some((p) => p.id === id));
  const payment = booking?.payments?.find((p) => p.id === id);

  if (isLoading) return <Screen><Loading /></Screen>;
  if (!booking || !payment) return <Screen><Empty heading="Paiement introuvable" /></Screen>;

  const method = methodFromPayment(payment);
  return (
    <Screen title="Détail du paiement">
      <View style={{ marginBottom: 20 }}>
        <T variant="heading">{price(payment.amount)}</T>
        <T tone={payment.status === 'PAID' || payment.status === 'REFUND' ? 'accent' : 'muted'}>{paymentStatusLabel(payment)}</T>
      </View>
      <Group>
        <Row label="Date" value={shortDate(new Date(payment.createdAt))} />
        <Row
          label="Moyen de paiement"
          sub={method?.label ?? 'Mobile money'}
          icon={method ? <MethodLogo label={method.label} /> : undefined}
        />
        {payment.commission ? <Row label="Dont frais de service" value={price(payment.commission)} /> : null}
        <Row label="Référence" value={<T variant="small">{payment.reference ?? `PM-${payment.id.slice(0, 8).toUpperCase()}`}</T>} />
        <Row
          label="Billet concerné"
          sub={routeTitle(booking.trip.departureCity, booking.trip.arrivalCity)}
          onPress={() => router.push(`/ticket/${booking.id}`)}
        />
        {payment.status === 'REFUND' ? <Row label="Montant remboursé" value={price(payment.amount)} /> : null}
      </Group>
      <Button variant="secondary" label="Besoin d’aide pour ce paiement ?" style={{ marginTop: 16 }} onPress={() => router.push('/account/help')} />
    </Screen>
  );
}

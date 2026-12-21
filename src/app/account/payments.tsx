import { router } from 'expo-router';
import { View } from 'react-native';

import { Button, Empty, Group, Loading, Row, Screen, SectionTitle, T } from '@/components/ui';
import { errorMessage } from '@/lib/api';
import { capitalize, monthName, paymentStatusLabel, price, routeTitle, shortDate } from '@/lib/format';
import { useBookings } from '@/lib/queries';

export default function Payments() {
  const { data, isLoading, error, refetch } = useBookings();

  const payments = (data ?? [])
    .flatMap((b) => (b.payments ?? []).map((p) => ({ p, b })))
    .sort((a, z) => +new Date(z.p.createdAt) - +new Date(a.p.createdAt));
  const months = [...new Set(payments.map(({ p }) => monthName(new Date(p.createdAt))))];

  return (
    <Screen title="Paiements">
      {isLoading ? (
        <Loading />
      ) : error ? (
        <Empty heading="Une erreur est survenue" body={errorMessage(error)}>
          <Button label="Réessayer" onPress={() => refetch()} />
        </Empty>
      ) : !payments.length ? (
        <Empty heading="Aucun paiement pour le moment." />
      ) : (
        months.map((month) => (
          <View key={month} style={{ marginBottom: 20 }}>
            <SectionTitle>{capitalize(month)}</SectionTitle>
            <Group>
              {payments
                .filter(({ p }) => monthName(new Date(p.createdAt)) === month)
                .map(({ p, b }) => (
                  <Row
                    key={p.id}
                    label={routeTitle(b.trip.departureCity, b.trip.arrivalCity)}
                    sub={shortDate(new Date(p.createdAt))}
                    value={
                      <>
                        <T weight="700">
                          {p.status === 'PAID' ? '−' : ''}
                          {price(p.amount)}
                        </T>
                        <T variant="small" tone={p.status === 'PAID' || p.status === 'REFUND' ? 'accent' : 'muted'}>
                          {paymentStatusLabel(p)}
                        </T>
                      </>
                    }
                    onPress={() => router.push(`/account/receipt/${p.id}`)}
                  />
                ))}
            </Group>
          </View>
        ))
      )}
    </Screen>
  );
}

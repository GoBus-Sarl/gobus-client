import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OfflineBanner } from '@/components/offline';
import { Button, Dot, Empty, Group, Loading, Segments, T } from '@/components/ui';
import { useAuth } from '@/context/auth';
import { useBooking } from '@/context/booking';
import { errorMessage } from '@/lib/api';
import { bookingState, bookingStatusLabel, departureAt, depTime, latestPayment, price, routeTitle, shortDate, tripDay } from '@/lib/format';
import { useBookings } from '@/lib/queries';
import type { Booking } from '@/lib/types';
import { useTheme } from '@/theme/theme';

const tabs = ['À venir', 'Passés', 'Annulés'] as const;

export default function Tickets() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { signedIn } = useAuth();
  const b = useBooking();
  const [filter, setFilter] = useState<string>(tabs[0]);
  const { data, isLoading, error, refetch, isRefetching } = useBookings();

  const list = useMemo(() => {
    const now = new Date();
    const items = (data ?? []).filter((x) => {
      const st = bookingState(x);
      if (filter === 'Annulés') return st === 'Annulé';
      if (st === 'Annulé') return false;
      const upcoming = departureAt(x.trip) >= now && st !== 'Utilisé';
      return filter === 'À venir' ? upcoming : !upcoming;
    });
    const dir = filter === 'À venir' ? 1 : -1;
    return items.sort((a, z) => dir * (+departureAt(a.trip) - +departureAt(z.trip)));
  }, [data, filter]);

  const pay = (x: Booking) => {
    b.setResume(x);
    b.setTrip(null);
    router.push('/book/payment');
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.paper }}>
      <OfflineBanner />
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: Math.max(40, insets.top + 16), paddingBottom: 112 }}
        refreshControl={signedIn ? <RefreshControl refreshing={isRefetching} onRefresh={() => void refetch()} tintColor={colors.accent} /> : undefined}>
        <T variant="title" accessibilityRole="header" style={{ marginBottom: 16 }}>
          Mes billets
        </T>
        {!signedIn ? (
          <Empty heading="Connectez-vous pour voir vos billets" body="Vos réservations et vos QR codes apparaissent ici.">
            <Button label="Se connecter" onPress={() => router.push('/login')} />
            <Button variant="secondary" label="Créer un compte" onPress={() => router.push('/signup')} />
          </Empty>
        ) : (
          <>
            <Segments items={tabs} current={filter} label="État des voyages" onChange={setFilter} />
            {isLoading ? (
              <Loading />
            ) : error ? (
              <Empty heading="Une erreur est survenue" body={errorMessage(error)}>
                <Button label="Réessayer" onPress={() => refetch()} />
              </Empty>
            ) : list.length ? (
              <Group style={{ marginTop: 16 }}>
                {list.map((x) => {
                  const confirmed = x.status === 'CONFIRMED';
                  const canPay = x.status === 'PENDING' && filter === 'À venir';
                  const payment = latestPayment(x);
                  return (
                    <View key={x.id}>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => router.push(`/ticket/${x.id}`)}
                        style={({ pressed }) => [
                          { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, minHeight: 80, paddingHorizontal: 14, paddingVertical: 12 },
                          pressed && { backgroundColor: colors.active },
                        ]}>
                        <View style={{ flex: 1, minWidth: 0 }}>
                          <T variant="section" weight="700">
                            {routeTitle(x.trip.departureCity, x.trip.arrivalCity)}
                          </T>
                          <T tone="muted">
                            {shortDate(tripDay(x.trip))}, {depTime(x.trip)}
                          </T>
                          <T variant="small" tone="muted">
                            {x.tickets.length} billet{x.tickets.length > 1 ? 's' : ''}
                          </T>
                        </View>
                        <View style={{ marginTop: 4, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <Dot color={x.status === 'PENDING' ? colors.pending : confirmed ? colors.accent : colors.muted} />
                          <T variant="small" tone={confirmed ? 'accent' : 'muted'}>
                            {bookingStatusLabel(x)}
                          </T>
                        </View>
                      </Pressable>
                      {canPay ? (
                        <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 14, paddingBottom: 14 }}>
                          <Button
                            label={payment ? `Payer ${price(payment.amount)}` : 'Payer'}
                            onPress={() => pay(x)}
                            style={{ flex: 1, width: 'auto', paddingHorizontal: 8 }}
                          />
                          <Button
                            variant="outline"
                            label="Voir les détails"
                            onPress={() => router.push(`/ticket/${x.id}`)}
                            style={{ flex: 1, width: 'auto', paddingHorizontal: 8 }}
                          />
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </Group>
            ) : (
              <Empty heading={filter === 'À venir' ? 'Aucun voyage à venir' : filter === 'Passés' ? 'Aucun voyage passé' : 'Aucun voyage annulé'}>
                <Button variant="secondary" label="Rechercher un voyage" onPress={() => router.navigate('/')} />
              </Empty>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}

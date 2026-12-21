import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Icon } from '@/components/icon';
import { TimeRow } from '@/components/trip-bits';
import { Button, CompanyBadge, Empty, Group, Row, Screen, SectionTitle, Sheet, T } from '@/components/ui';
import { useAuth } from '@/context/auth';
import { useBooking } from '@/context/booking';
import { arrTime, capitalize, depTime, longDate, price, routeTitle, tripDay } from '@/lib/format';
import { useTheme } from '@/theme/theme';

export default function TripDetail() {
  const { colors } = useTheme();
  const { signedIn } = useAuth();
  const b = useBooking();
  const [policy, setPolicy] = useState(false);
  const trip = b.trip;

  if (!trip) {
    return (
      <Screen>
        <Empty heading="Voyage introuvable">
          <Button variant="secondary" label="Modifier la recherche" onPress={() => router.replace('/')} />
        </Empty>
      </Screen>
    );
  }

  const points = trip.locationPointTrip ?? [];
  const boarding = points.filter((p) => p.type === 'BOARDING');
  const dropping = points.filter((p) => p.type === 'DROPPING');
  const stops: [string, string, string][] = [
    [trip.departureCity, boarding.map((p) => p.name).join(', '), depTime(trip)],
    [trip.arrivalCity, dropping.map((p) => p.name).join(', '), arrTime(trip)],
  ];

  const book = () => {
    b.setResume(null);
    b.setExtras(Array.from({ length: b.count - 1 }, () => ({ name: '', age: '' })));
    if (!signedIn) router.push({ pathname: '/login', params: { next: '/book/passengers' } });
    else router.push('/book/passengers');
  };

  return (
    <Screen
      title={routeTitle(trip.departureCity, trip.arrivalCity)}
      bottom={
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <View style={{ flexShrink: 0 }}>
            <T variant="section">{price(trip.price)}</T>
            <T tone="muted">par passager</T>
          </View>
          <Button label="Réserver" onPress={book} style={{ flex: 1, width: 'auto' }} />
        </View>
      }>
      <T tone="muted" style={{ marginTop: -4, marginBottom: 8 }}>
        {capitalize(longDate(tripDay(trip)))}
      </T>
      <TimeRow trip={trip} />

      <View style={{ marginVertical: 20, marginLeft: 8, borderLeftWidth: 1, borderLeftColor: colors.accent, paddingLeft: 16, gap: 16 }}>
        {stops.map(([city, stop, time], i) => (
          <View key={i} style={{ flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
            <View
              style={{
                position: 'absolute',
                top: 6,
                left: -22,
                width: 10,
                height: 10,
                borderRadius: 5,
                borderWidth: 1,
                borderColor: colors.accent,
                backgroundColor: i === 0 ? colors.accent : colors.paper,
              }}
            />
            <View style={{ flex: 1 }}>
              <T variant="section">{city}</T>
              {stop ? <T tone="muted">{stop}</T> : null}
            </View>
            <T weight="600">{time}</T>
          </View>
        ))}
      </View>

      <Group>
        <Row label="Compagnie" value={<CompanyBadge name={trip.company?.name ?? 'Compagnie'} />} />
        <Row label="Places disponibles" value={trip.availableSeat} />
        <Row label="Bagages" sub="Conditions à vérifier auprès de la compagnie." />
        <Row label="Conditions d’annulation" onPress={() => setPolicy(true)} />
      </Group>

      {trip.comfortFeature?.length ? (
        <View style={{ marginTop: 20 }}>
          <SectionTitle>Équipements</SectionTitle>
          <Group>
            {trip.comfortFeature.map((f) => (
              <Row key={f.id} label={f.name} icon={<Icon name="check" size={18} color={colors.accent} />} />
            ))}
          </Group>
        </View>
      ) : null}

      <Sheet visible={policy} heading="Conditions d’annulation" onClose={() => setPolicy(false)}>
        <T tone="muted" style={{ marginBottom: 16 }}>
          Vous pouvez annuler une réservation depuis votre billet tant que le départ n’a pas eu lieu. Le remboursement d’un billet payé
          est traité par l’équipe GoBus.
        </T>
        <Button label="Fermer" onPress={() => setPolicy(false)} />
      </Sheet>
    </Screen>
  );
}

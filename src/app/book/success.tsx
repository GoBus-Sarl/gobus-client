import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { Icon } from '@/components/icon';
import { Button, Empty, Group, Row, Screen, T } from '@/components/ui';
import { depTime, routeTitle, shortDate, tripDay } from '@/lib/format';
import { useBookingDetail } from '@/lib/queries';
import { useTheme } from '@/theme/theme';

export default function Success() {
  const { colors } = useTheme();
  const { bookingId, ok } = useLocalSearchParams<{ bookingId: string; ok?: string }>();
  const { data: booking } = useBookingDetail(bookingId);
  const honoured = ok !== '0';

  return (
    <Screen back={false}>
      <View
        style={{
          marginTop: 32,
          alignSelf: 'center',
          width: 56,
          height: 56,
          borderRadius: 28,
          borderWidth: 1,
          borderColor: colors.accent,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Icon name="check" size={28} color={colors.accent} />
      </View>
      <Empty
        heading="Paiement confirmé"
        body={
          honoured
            ? 'Votre billet est prêt. Vous le recevez aussi par e-mail.'
            : 'Le paiement est reçu mais la réservation n’a pas pu être honorée. Le remboursement sera traité par l’équipe GoBus.'
        }>
        {booking ? (
          <Group style={{ marginBottom: 16 }}>
            <Row
              label={<T weight="700">{routeTitle(booking.trip.departureCity, booking.trip.arrivalCity)}</T>}
              sub={`${shortDate(tripDay(booking.trip))}, ${depTime(booking.trip)}`}
            />
            <Row label={booking.tickets.map((t) => t.passengerName).join(', ')} />
          </Group>
        ) : null}
        {honoured ? <Button label="Voir mon billet" onPress={() => router.dismissTo(`/ticket/${bookingId}`)} /> : null}
        <Button variant="secondary" label="Retour à l’accueil" onPress={() => router.dismissTo('/')} />
      </Empty>
    </Screen>
  );
}

import { router, useLocalSearchParams } from 'expo-router';

import { Button, Empty, Screen } from '@/components/ui';
import { useBooking } from '@/context/booking';
import { useBookings } from '@/lib/queries';

export default function Fail() {
  const { expired } = useLocalSearchParams<{ expired?: string }>();
  const b = useBooking();
  const { data: bookings } = useBookings();

  // After a failed request the booking stays PENDING: retry through repay on that booking.
  const retry = () => {
    const pending = bookings?.find((x) => x.id === b.payment?.bookingId && x.status === 'PENDING');
    if (pending) b.setResume(pending);
    router.back();
  };

  if (expired === '1') {
    return (
      <Screen back={false}>
        <Empty heading="Réservation expirée" body="Le paiement n’a pas été validé à temps. Aucun montant n’a été débité.">
          <Button label="Rechercher un voyage" onPress={() => router.dismissTo('/')} />
        </Empty>
      </Screen>
    );
  }

  return (
    <Screen onBack={() => router.dismissTo('/')}>
      <Empty heading="Paiement non abouti" body="Le paiement n’a pas été confirmé. Aucun montant n’a été débité.">
        <Button label="Réessayer" onPress={retry} />
        <Button variant="secondary" label="Choisir un autre moyen de paiement" onPress={retry} />
        <Button variant="secondary" label="Contacter l’assistance" onPress={() => router.push('/account/help')} />
      </Empty>
    </Screen>
  );
}

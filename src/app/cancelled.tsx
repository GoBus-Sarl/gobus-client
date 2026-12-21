import { router, useLocalSearchParams } from 'expo-router';

import { Button, Empty, Screen } from '@/components/ui';

export default function Cancelled() {
  const { refund } = useLocalSearchParams<{ refund?: string }>();
  return (
    <Screen back={false}>
      <Empty
        heading="Réservation annulée"
        body={
          refund === '1'
            ? 'Le remboursement sera traité par l’équipe GoBus. Vous recevez une confirmation par e-mail.'
            : 'Votre réservation est annulée. Vous recevez une confirmation par e-mail.'
        }>
        <Button label="Voir mes billets" onPress={() => router.dismissTo('/tickets')} />
      </Empty>
    </Screen>
  );
}

import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button, Empty, ErrorText, Field, Group, Row, Screen, SectionTitle, Step, T } from '@/components/ui';
import { displayName, useAuth } from '@/context/auth';
import { useBooking } from '@/context/booking';
import { depTime, passengerCount, routeTitle, shortDate, tripDay } from '@/lib/format';

/**
 * Step 1. The buyer's ticket is created by the backend from the account name,
 * so only the other passengers are entered here (name + age, as the API requires).
 */
export default function Passengers() {
  const { user } = useAuth();
  const b = useBooking();
  const [error, setError] = useState('');
  const trip = b.trip;

  if (!trip) {
    return (
      <Screen>
        <Empty heading="Voyage introuvable">
          <Button variant="secondary" label="Retour à l’accueil" onPress={() => router.dismissTo('/')} />
        </Empty>
      </Screen>
    );
  }

  const update = (i: number, key: 'name' | 'age', v: string) =>
    b.setExtras(b.extras.map((p, j) => (j === i ? { ...p, [key]: key === 'age' ? v.replace(/\D/g, '').slice(0, 3) : v } : p)));

  const submit = () => {
    const missing = b.extras.some((p) => p.name.trim().length < 2 || !p.age);
    if (missing) return setError(`Renseignez le nom et l’âge de chaque passager (${passengerCount(b.count)} au total).`);
    setError('');
    router.push('/book/payment');
  };

  return (
    <Screen title="Passagers" bottom={<Button label="Continuer" onPress={submit} />}>
      <Step n={1} />
      <Group style={{ marginBottom: 16 }}>
        <Row label={<T weight="700">{routeTitle(trip.departureCity, trip.arrivalCity)}</T>} sub={`${shortDate(tripDay(trip))}, ${depTime(trip)}`} />
      </Group>

      <View style={{ marginBottom: 16 }}>
        <SectionTitle>Passager 1</SectionTitle>
        <Group>
          <Row label={displayName(user) || 'Titulaire du compte'} sub="Titulaire du compte. Le billet est établi à ce nom." />
        </Group>
      </View>

      {b.extras.map((p, i) => (
        <View key={i} style={{ marginBottom: 16 }}>
          <SectionTitle>Passager {i + 2}</SectionTitle>
          <Group>
            <Field label="Nom complet" value={p.name} onChangeText={(v) => update(i, 'name', v)} autoComplete="name" textContentType="name" />
            <Field label="Âge" value={p.age} onChangeText={(v) => update(i, 'age', v)} keyboardType="number-pad" />
          </Group>
        </View>
      ))}
      <ErrorText>{error}</ErrorText>
    </Screen>
  );
}

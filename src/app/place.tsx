import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { TextInput, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Button, Empty, Group, Loading, Row, Screen, SectionTitle } from '@/components/ui';
import { useBooking } from '@/context/booking';
import { errorMessage } from '@/lib/api';
import { normalize } from '@/lib/format';
import { useCities } from '@/lib/queries';
import { useTheme } from '@/theme/theme';

/** City picker for departure or arrival. Cities come from scheduled trips on the backend. */
export default function PlacePicker() {
  const { which } = useLocalSearchParams<{ which: 'from' | 'to' }>();
  const picking = which === 'to' ? 'to' : 'from';
  const { colors } = useTheme();
  const b = useBooking();
  const [query, setQuery] = useState('');
  const { data, isLoading, error, refetch } = useCities();

  const all = (picking === 'from' ? data?.departures : data?.arrivals) ?? [];
  const q = normalize(query.trim());
  const matching = all.filter((c) => normalize(c).includes(q));
  const recent = [...new Set(b.recent.map((pair) => pair[picking === 'from' ? 0 : 1]))].filter((c) => all.includes(c));

  const choose = (city: string) => {
    (picking === 'from' ? b.setFrom : b.setTo)(city);
    router.back();
  };

  return (
    <Screen
      title={picking === 'from' ? 'Départ' : 'Arrivée'}
      headerRight={<Button label="Annuler" variant="secondary" onPress={() => router.back()} style={{ width: 'auto' }} />}>
      <View
        style={{
          marginBottom: 20,
          flexDirection: 'row',
          alignItems: 'center',
          gap: 8,
          minHeight: 48,
          borderRadius: 10,
          backgroundColor: colors.surface,
          paddingHorizontal: 12,
        }}>
        <Icon name="search" size={19} color={colors.muted} />
        <TextInput
          accessibilityLabel="Rechercher une ville"
          placeholder="Rechercher une ville"
          placeholderTextColor={colors.muted}
          selectionColor={colors.accent}
          value={query}
          onChangeText={setQuery}
          autoFocus
          autoCorrect={false}
          style={{ flex: 1, minHeight: 44, fontSize: 15, color: colors.ink }}
        />
      </View>

      {isLoading ? (
        <Loading />
      ) : error ? (
        <Empty heading="Une erreur est survenue" body={errorMessage(error)}>
          <Button label="Réessayer" onPress={() => refetch()} />
        </Empty>
      ) : (
        <>
          {!q && recent.length ? (
            <View style={{ marginBottom: 20 }}>
              <SectionTitle>Récents</SectionTitle>
              <Group>
                {recent.map((city) => (
                  <Row key={city} label={city} onPress={() => choose(city)} />
                ))}
              </Group>
            </View>
          ) : null}
          {matching.length === 0 ? (
            <Empty
              heading="Aucun résultat"
              body={q ? `Aucun résultat pour « ${query} ». Essayez une autre ville.` : 'Aucune ville desservie pour le moment.'}
            />
          ) : (
            <View>
              <SectionTitle>{q ? 'Résultats' : 'Toutes les villes'}</SectionTitle>
              <Group>
                {matching.map((city) => (
                  <Row
                    key={city}
                    label={city}
                    selected={(picking === 'from' ? b.from : b.to) === city}
                    onPress={() => choose(city)}
                  />
                ))}
              </Group>
            </View>
          )}
        </>
      )}
    </Screen>
  );
}

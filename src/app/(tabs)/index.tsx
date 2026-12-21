import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/icon';
import { useOnline } from '@/components/offline';
import { DateSheet, displayDay } from '@/components/trip-bits';
import { Brand, Button, ErrorText, Group, Screen, SectionTitle, T } from '@/components/ui';
import { useBooking } from '@/context/booking';
import { addDays, departureAt, depTime, localDay, passengerCount, routeTitle, sameDay, shortDate, tripDay } from '@/lib/format';
import { useBookings, useCities } from '@/lib/queries';
import { useTheme } from '@/theme/theme';

export default function Home() {
  const { colors } = useTheme();
  const online = useOnline();
  const b = useBooking();
  const [dateOpen, setDateOpen] = useState(false);
  const [error, setError] = useState('');
  const { data: cities } = useCities();
  const { data: bookings } = useBookings();

  const next = useMemo(
    () =>
      (bookings ?? [])
        .filter((x) => x.status === 'CONFIRMED' && departureAt(x.trip) > new Date())
        .sort((a, z) => +departureAt(a.trip) - +departureAt(z.trip))[0],
    [bookings],
  );

  const frequent = (cities?.arrivals ?? []).filter((c) => c !== b.from).slice(0, 5);

  const search = (from = b.from, to = b.to) => {
    if (!from || !to) return setError('Choisissez une ville de départ et une ville d’arrivée.');
    if (from === to) return setError('Choisissez deux villes différentes.');
    if (!online) return setError('Connexion indisponible. Réessayez une fois en ligne.');
    setError('');
    b.setFrom(from);
    b.setTo(to);
    b.pushRecent(from, to);
    router.push('/results');
  };

  const day = displayDay(b.date) ?? shortDate(b.date);

  return (
    <Screen back={false} tab>
      <View style={{ marginBottom: 20, alignSelf: 'flex-start', alignItems: 'center', gap: 4 }}>
        <Brand />
        <T tone="muted" style={{ fontSize: 9, lineHeight: 18, textAlign: 'center' }}>
          Le voyage commence ici
        </T>
      </View>

      {next ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push(`/ticket/${next.id}`)}
          style={[styles.next, { borderColor: colors.edge }]}>
          <Icon name="ticket" size={20} color={colors.accent} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <T variant="small" tone="muted">
              Prochain départ
            </T>
            <T weight="600" numberOfLines={1}>
              {routeTitle(next.trip.departureCity, next.trip.arrivalCity)}
              <T tone="muted" weight="400">
                ,{' '}
                {sameDay(tripDay(next.trip), addDays(localDay(new Date()), 1)) ? 'demain' : shortDate(tripDay(next.trip))}{' '}
                {depTime(next.trip)}
              </T>
            </T>
          </View>
          <Icon name="next" size={16} color={colors.muted} />
        </Pressable>
      ) : null}

      <T variant="title" accessibilityRole="header" style={{ marginBottom: 16 }}>
        Où allez-vous ?
      </T>

      <View>
        <Group>
          {(
            [
              ['from', 'Départ', b.from],
              ['to', 'Arrivée', b.to],
            ] as const
          ).map(([key, label, city]) => (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={`${label} : ${city || 'à choisir'}`}
              onPress={() => router.push({ pathname: '/place', params: { which: key } })}
              style={({ pressed }) => [styles.place, pressed && { backgroundColor: colors.active }]}>
              <View
                style={[
                  styles.placeDot,
                  { borderColor: colors.accent, backgroundColor: key === 'from' ? colors.accent : 'transparent' },
                ]}
              />
              <View style={{ minWidth: 0, flex: 1 }}>
                <T variant="small" tone="muted">
                  {label}
                </T>
                <T variant="section" numberOfLines={1} tone={city ? 'ink' : 'muted'}>
                  {city || 'Choisir une ville'}
                </T>
              </View>
            </Pressable>
          ))}
          <Pressable
            accessibilityRole="button"
            onPress={() => setDateOpen(true)}
            style={({ pressed }) => [styles.line, pressed && { backgroundColor: colors.active }]}>
            <Icon name="calendar" size={19} color={colors.muted} />
            <T tone="muted" style={{ flex: 1 }}>
              Date
            </T>
            <T weight="600">{day}</T>
            <Icon name="next" size={15} color={colors.muted} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => setDateOpen(true)}
            style={({ pressed }) => [styles.line, pressed && { backgroundColor: colors.active }]}>
            <Icon name="people" size={19} color={colors.muted} />
            <T tone="muted" style={{ flex: 1 }}>
              Passagers
            </T>
            <T weight="600">{passengerCount(b.count)}</T>
            <Icon name="next" size={15} color={colors.muted} />
          </Pressable>
        </Group>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Inverser départ et arrivée"
          onPress={() => {
            b.setFrom(b.to);
            b.setTo(b.from);
            setError('');
          }}
          style={[styles.swap, { borderColor: colors.edge, backgroundColor: colors.paper }]}>
          <Icon name="swap" size={19} color={colors.accent} />
        </Pressable>
      </View>

      <ErrorText>{error}</ErrorText>
      <Button label="Rechercher des voyages" onPress={() => search()} style={{ marginTop: 12 }} />

      {b.recent.length ? (
        <View style={{ marginTop: 20 }}>
          <SectionTitle>Recherches récentes</SectionTitle>
          <View style={{ borderTopWidth: StyleSheet.hairlineWidth, borderBottomWidth: StyleSheet.hairlineWidth, borderColor: colors.edge }}>
            {b.recent.map(([a, z], i) => (
              <Pressable
                key={`${a}-${z}`}
                accessibilityRole="button"
                onPress={() => search(a, z)}
                style={[styles.recent, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.edge }]}>
                <T>{routeTitle(a, z)}</T>
                <Icon name="next" size={16} color={colors.muted} />
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      {frequent.length ? (
        <View style={{ marginTop: 20 }}>
          <SectionTitle>Destinations fréquentes</SectionTitle>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {frequent.map((city) => {
              const on = b.to === city;
              return (
                <Pressable
                  key={city}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  onPress={() => {
                    b.setTo(city);
                    setError('');
                  }}
                  style={[styles.chip, { backgroundColor: on ? colors.active : colors.surface }]}>
                  <T variant="small" weight="500" tone={on ? 'accent' : 'muted'}>
                    {city}
                  </T>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}

      <DateSheet
        visible={dateOpen}
        onClose={() => setDateOpen(false)}
        date={b.date}
        count={b.count}
        onConfirm={(d, n) => {
          b.setDate(d);
          b.setCount(n);
          setDateOpen(false);
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  next: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 48,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: 8,
    marginBottom: 20,
  },
  place: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 62, paddingHorizontal: 16, paddingVertical: 10, paddingRight: 68 },
  placeDot: { marginLeft: 4, width: 10, height: 10, borderRadius: 5, borderWidth: 1.5 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50, paddingHorizontal: 16 },
  swap: {
    position: 'absolute',
    top: 40,
    right: 12,
    width: 44,
    height: 44,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, minHeight: 44, paddingVertical: 8 },
  chip: { minHeight: 44, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6, justifyContent: 'center' },
});

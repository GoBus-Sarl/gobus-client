import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { Icon } from '@/components/icon';
import { TimeRow } from '@/components/trip-bits';
import { Button, CompanyBadge, Empty, Group, Loading, Row, Screen, SectionTitle, Segments, Sheet, T } from '@/components/ui';
import { useBooking } from '@/context/booking';
import { errorMessage } from '@/lib/api';
import {
  addDays,
  dayPart,
  departureAt,
  durationMinutes,
  localDay,
  passengerCount,
  price,
  routeTitle,
  sameDay,
  shortDate,
  stripDate,
} from '@/lib/format';
import { useTrips } from '@/lib/queries';
import type { Trip } from '@/lib/types';
import { useTheme } from '@/theme/theme';

const dayParts = ['Tous', 'Matin', 'Après-midi', 'Soir'] as const;
const sorts = ['Heure de départ', 'Prix croissant', 'Durée'] as const;
type Filters = { companies: string[]; max: number | null; part: string; equipment: string[] };
const clearFilters: Filters = { companies: [], max: null, part: 'Tous', equipment: [] };

const companyName = (t: Trip) => t.company?.name ?? 'Compagnie';
const features = (t: Trip) => (t.comfortFeature ?? []).map((f) => f.name);

function apply(list: Trip[], f: Filters, sort: string) {
  return list
    .filter(
      (t) =>
        (f.part === 'Tous' || dayPart(t) === f.part) &&
        (f.max === null || t.price <= f.max) &&
        (!f.companies.length || f.companies.includes(companyName(t))) &&
        f.equipment.every((x) => features(t).includes(x)),
    )
    .sort((a, z) =>
      sort === 'Prix croissant'
        ? a.price - z.price
        : sort === 'Durée'
          ? durationMinutes(a) - durationMinutes(z)
          : +departureAt(a) - +departureAt(z),
    );
}

export default function Results() {
  const { colors } = useTheme();
  const b = useBooking();
  const today = localDay(new Date());
  const [filters, setFilters] = useState<Filters>(clearFilters);
  const [draft, setDraft] = useState<Filters>(clearFilters);
  const [sort, setSort] = useState<string>(sorts[0]);
  const [sheet, setSheet] = useState<'filters' | 'sort' | null>(null);
  const { data, isLoading, error, refetch, isRefetching } = useTrips(b.from, b.to, b.date, b.count);

  const all = useMemo(() => data ?? [], [data]);
  const list = useMemo(() => apply(all, filters, sort), [all, filters, sort]);
  const companies = useMemo(() => [...new Set(all.map(companyName))].sort(), [all]);
  const equipment = useMemo(() => [...new Set(all.flatMap(features))].sort(), [all]);
  const prices = all.map((t) => t.price);
  const priceSteps = useMemo(() => {
    if (!prices.length) return [];
    const lo = Math.min(...prices);
    const hi = Math.max(...prices);
    if (lo === hi) return [];
    const step = Math.max(500, Math.ceil((hi - lo) / 4 / 500) * 500);
    const out: number[] = [];
    for (let v = Math.ceil(lo / 500) * 500; v < hi; v += step) out.push(v);
    return out;
  }, [prices]);

  const windowStart = +b.date - +today < 2 * 86400000 ? today : addDays(b.date, -2);
  const days = Array.from({ length: 5 }, (_, i) => addDays(windowStart, i));
  const draftCount = apply(all, draft, sort).length;
  const toggle = (items: string[], v: string) => (items.includes(v) ? items.filter((x) => x !== v) : [...items, v]);

  return (
    <Screen title={routeTitle(b.from, b.to)}>
      <T tone="muted" style={{ marginTop: -8, marginBottom: 16 }}>
        {shortDate(b.date)}, {passengerCount(b.count)}
      </T>

      <View accessibilityLabel="Jour du voyage" style={{ flexDirection: 'row', alignItems: 'center', gap: 2, marginBottom: 12 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Jour précédent"
          disabled={sameDay(b.date, today)}
          onPress={() => b.setDate(addDays(b.date, -1))}
          style={styles.arrow}>
          <Icon name="back" size={17} color={sameDay(b.date, today) ? colors.muted : colors.accent} />
        </Pressable>
        {days.map((d) => {
          const on = sameDay(d, b.date);
          return (
            <Pressable
              key={+d}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => b.setDate(d)}
              style={[styles.day, on && { backgroundColor: colors.active }]}>
              <T variant="small" weight={on ? '600' : '400'} tone={on ? 'accent' : 'muted'} numberOfLines={1}>
                {stripDate(d)}
              </T>
            </Pressable>
          );
        })}
        <Pressable accessibilityRole="button" accessibilityLabel="Jour suivant" onPress={() => b.setDate(addDays(b.date, 1))} style={styles.arrow}>
          <Icon name="next" size={17} color={colors.accent} />
        </Pressable>
      </View>

      <Segments items={dayParts} current={filters.part} label="Heure de départ" onChange={(part) => setFilters({ ...filters, part })} />

      {isLoading ? (
        <Loading />
      ) : error ? (
        <Empty heading="Une erreur est survenue" body={errorMessage(error)}>
          <Button label="Réessayer" loading={isRefetching} onPress={() => refetch()} />
        </Empty>
      ) : list.length === 0 ? (
        <Empty
          heading="Aucun voyage ce jour-là"
          body={all.length ? 'Aucun voyage ne correspond à vos filtres.' : 'Essayez la veille ou le lendemain, ou changez de ville.'}>
          {all.length ? <Button variant="secondary" label="Réinitialiser les filtres" onPress={() => setFilters(clearFilters)} /> : null}
          <Button variant="secondary" label={`Voir le ${shortDate(addDays(b.date, 1))}`} onPress={() => b.setDate(addDays(b.date, 1))} />
          <Button variant="secondary" label="Modifier la recherche" onPress={() => router.back()} />
        </Empty>
      ) : (
        <Group style={{ marginTop: 16 }}>
          {list.map((t) => {
            const past = departureAt(t) <= new Date();
            const unavailable = t.availableSeat < b.count || past;
            const seatsText = !t.availableSeat
              ? 'Complet'
              : past
                ? 'Départ passé'
                : t.availableSeat < b.count
                  ? 'Places insuffisantes'
                  : `${t.availableSeat} place${t.availableSeat > 1 ? 's' : ''} restante${t.availableSeat > 1 ? 's' : ''}`;
            return (
              <Pressable
                key={t.id}
                accessibilityRole="button"
                accessibilityState={{ disabled: unavailable }}
                disabled={unavailable}
                onPress={() => {
                  b.setTrip(t);
                  router.push('/trip');
                }}
                style={({ pressed }) => [{ padding: 14, opacity: unavailable ? 0.55 : 1 }, pressed && { backgroundColor: colors.active }]}>
                <TimeRow trip={t} />
                <View style={{ marginTop: 8, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                  <CompanyBadge name={companyName(t)} />
                  <T weight="600" style={{ fontSize: 16 }}>
                    {price(t.price)}
                  </T>
                </View>
                <T variant="small" tone={!unavailable && t.availableSeat < 5 ? 'danger' : 'muted'} style={{ marginTop: 6 }}>
                  {seatsText}
                </T>
                {features(t).length ? (
                  <T variant="small" tone="muted" style={{ marginTop: 2 }}>
                    {features(t).join(', ')}
                  </T>
                ) : null}
              </Pressable>
            );
          })}
        </Group>
      )}

      <View style={[styles.toolbar, { borderColor: colors.edge, backgroundColor: colors.paper }]}>
        <Button
          variant="secondary"
          label="Filtrer"
          style={{ flex: 1, width: 'auto' }}
          onPress={() => {
            setDraft(filters);
            setSheet('filters');
          }}
        />
        <Button variant="secondary" label="Trier" style={{ flex: 1, width: 'auto' }} onPress={() => setSheet('sort')} />
      </View>

      <Sheet visible={sheet === 'filters'} heading="Filtres" onClose={() => setSheet(null)}>
        <View style={{ gap: 16 }}>
          {companies.length > 1 ? (
            <View>
              <SectionTitle>Compagnie</SectionTitle>
              <Group>
                {companies.map((c) => (
                  <Row
                    key={c}
                    label={c}
                    value={
                      <Switch
                        value={draft.companies.includes(c)}
                        onValueChange={() => setDraft({ ...draft, companies: toggle(draft.companies, c) })}
                        trackColor={{ true: colors.accent, false: colors.edge }}
                      />
                    }
                  />
                ))}
              </Group>
            </View>
          ) : null}
          {priceSteps.length ? (
            <View>
              <SectionTitle>Prix maximum</SectionTitle>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {[null, ...priceSteps].map((v) => {
                  const on = draft.max === v;
                  return (
                    <Pressable
                      key={String(v)}
                      accessibilityRole="button"
                      accessibilityState={{ selected: on }}
                      onPress={() => setDraft({ ...draft, max: v })}
                      style={[styles.chip, { backgroundColor: on ? colors.active : colors.surface }]}>
                      <T variant="small" weight="500" tone={on ? 'accent' : 'muted'}>
                        {v === null ? 'Tous les prix' : `≤ ${price(v)}`}
                      </T>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ) : null}
          <View>
            <SectionTitle>Heure de départ</SectionTitle>
            <Segments items={dayParts} current={draft.part} label="Filtrer par heure de départ" onChange={(part) => setDraft({ ...draft, part })} />
          </View>
          {equipment.length ? (
            <View>
              <SectionTitle>Équipements</SectionTitle>
              <Group>
                {equipment.map((e) => (
                  <Row
                    key={e}
                    label={e}
                    value={
                      <Switch
                        value={draft.equipment.includes(e)}
                        onValueChange={() => setDraft({ ...draft, equipment: toggle(draft.equipment, e) })}
                        trackColor={{ true: colors.accent, false: colors.edge }}
                      />
                    }
                  />
                ))}
              </Group>
            </View>
          ) : null}
        </View>
        <Button variant="secondary" label="Réinitialiser" style={{ marginTop: 8 }} onPress={() => setDraft(clearFilters)} />
        <Button
          label={`Afficher ${draftCount} voyage${draftCount === 1 ? '' : 's'}`}
          onPress={() => {
            setFilters(draft);
            setSheet(null);
          }}
        />
      </Sheet>

      <Sheet visible={sheet === 'sort'} heading="Trier les voyages" onClose={() => setSheet(null)}>
        <Group>
          {sorts.map((v) => (
            <Row
              key={v}
              label={v}
              selected={sort === v}
              onPress={() => {
                setSort(v);
                setSheet(null);
              }}
            />
          ))}
        </Group>
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  arrow: { width: 32, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 8 },
  day: { flex: 1, minWidth: 0, minHeight: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 8, paddingHorizontal: 2 },
  toolbar: { marginTop: 12, flexDirection: 'row', borderWidth: 1, borderRadius: 10 },
  chip: { minHeight: 44, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6, justifyContent: 'center' },
});

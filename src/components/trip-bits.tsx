import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { addDays, arrTime, depTime, duration, localDay, longDate, monthName, sameDay } from '@/lib/format';
import type { Trip } from '@/lib/types';
import { useTheme } from '@/theme/theme';
import { Button, IconButton, Sheet, T } from './ui';

export function TimeRow({ trip }: { trip: Trip }) {
  const { colors } = useTheme();
  const line = <View style={{ height: StyleSheet.hairlineWidth, minWidth: 8, flex: 1, backgroundColor: colors.edge }} />;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <T variant="heading">{depTime(trip)}</T>
      {line}
      <T variant="small" tone="muted">
        {duration(trip)}
      </T>
      {line}
      <T variant="heading">{arrTime(trip)}</T>
    </View>
  );
}

const weekdays = ['Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.', 'Dim.'];

function Calendar({ date, setDate }: { date: Date; setDate: (d: Date) => void }) {
  const { colors } = useTheme();
  const today = localDay(new Date());
  const [month, setMonth] = useState(new Date(date.getFullYear(), date.getMonth(), 1));
  const length = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const offset = (month.getDay() + 6) % 7;
  const firstMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  const cells: (Date | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ];
  return (
    <View style={{ marginBottom: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <IconButton
          icon="back"
          label="Mois précédent"
          disabled={month <= firstMonth}
          onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}
          color={colors.ink}
        />
        <T weight="600" style={{ textTransform: 'capitalize' }}>
          {monthName(month)}
        </T>
        <IconButton
          icon="next"
          label="Mois suivant"
          onPress={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}
          color={colors.ink}
        />
      </View>
      <View style={{ flexDirection: 'row' }}>
        {weekdays.map((d) => (
          <T key={d} variant="tiny" tone="muted" style={{ flex: 1, textAlign: 'center', paddingVertical: 4 }}>
            {d}
          </T>
        ))}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {cells.map((d, i) => {
          if (!d) return <View key={`pad-${i}`} style={{ width: `${100 / 7}%` }} />;
          const selected = sameDay(d, date);
          const isToday = sameDay(d, today);
          const past = d < today;
          return (
            <View key={i} style={{ width: `${100 / 7}%`, padding: 1 }}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={longDate(d)}
                accessibilityState={{ selected, disabled: past }}
                disabled={past}
                onPress={() => setDate(d)}
                style={{
                  minHeight: 44,
                  borderRadius: 8,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: selected ? colors.accent : 'transparent',
                  borderWidth: !selected && isToday ? 1 : 0,
                  borderColor: colors.accent,
                }}>
                <T
                  variant="small"
                  weight={selected ? '600' : '400'}
                  tone={selected ? 'onAccent' : isToday ? 'accent' : past ? 'muted' : 'ink'}>
                  {d.getDate()}
                </T>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

/** "Date du voyage" sheet: calendar + passenger stepper (1–5). Drafts reset on each opening. */
export function DateSheet(props: {
  visible: boolean;
  onClose: () => void;
  date: Date;
  count: number;
  onConfirm: (date: Date, count: number) => void;
}) {
  return (
    <Sheet visible={props.visible} heading="Date du voyage" onClose={props.onClose}>
      <DateSheetBody {...props} />
    </Sheet>
  );
}

function DateSheetBody({ date, count, onConfirm }: { date: Date; count: number; onConfirm: (date: Date, count: number) => void }) {
  const { colors } = useTheme();
  const [draftDate, setDraftDate] = useState(date);
  const [draftCount, setDraftCount] = useState(count);
  return (
    <>
      <Calendar date={draftDate} setDate={setDraftDate} />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderTopWidth: StyleSheet.hairlineWidth,
          borderBottomWidth: StyleSheet.hairlineWidth,
          borderColor: colors.edge,
          paddingVertical: 4,
          marginBottom: 16,
        }}>
        <T weight="600">Passagers</T>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <IconButton icon="minus" label="Retirer un passager" disabled={draftCount === 1} onPress={() => setDraftCount(draftCount - 1)} />
          <T style={{ width: 20, textAlign: 'center' }}>{draftCount}</T>
          <IconButton icon="plus" label="Ajouter un passager" disabled={draftCount === 5} onPress={() => setDraftCount(draftCount + 1)} />
        </View>
      </View>
      <Button label="Confirmer" onPress={() => onConfirm(draftDate, draftCount)} />
    </>
  );
}

export const displayDay = (d: Date) => {
  const today = localDay(new Date());
  return sameDay(d, today) ? 'Aujourd’hui' : sameDay(d, addDays(today, 1)) ? 'Demain' : null;
};

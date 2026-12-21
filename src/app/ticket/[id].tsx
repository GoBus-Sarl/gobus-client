import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, Share, StyleSheet, View } from 'react-native';

import { Button, Empty, Group, Loading, Row, Screen, Sheet, T } from '@/components/ui';
import { useToast } from '@/components/toast';
import { useBooking } from '@/context/booking';
import { API_URL, errorMessage } from '@/lib/api';
import {
  arrTime,
  bookingState,
  capitalize,
  departureAt,
  depTime,
  latestPayment,
  longDate,
  price,
  routeTitle,
  shortDate,
  tripDay,
} from '@/lib/format';
import { useBookingDetail, useCancelBooking, useTicketQr } from '@/lib/queries';
import type { Ticket } from '@/lib/types';
import { useTheme } from '@/theme/theme';

const reference = (id: string) => `GB-${id.slice(0, 8).toUpperCase()}`;

function Qr({ ticket, enabled }: { ticket: Ticket; enabled: boolean }) {
  const { colors } = useTheme();
  const { data, isLoading } = useTicketQr(ticket.id, enabled);
  if (isLoading) return <ActivityIndicator color={colors.accent} style={{ marginVertical: 80 }} />;
  if (!data?.payload || data.state !== 'VALID') return null;
  return (
    <Image
      source={{ uri: `${API_URL}/ticket-qr/qr/${data.payload}.png` }}
      style={{ alignSelf: 'center', width: '100%', maxWidth: 240, aspectRatio: 1, backgroundColor: '#fff' }}
      contentFit="contain"
      accessibilityLabel={`QR code du billet de ${ticket.passengerName}`}
    />
  );
}

export default function TicketScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const toast = useToast();
  const b = useBooking();
  const { data: booking, isLoading, error, refetch } = useBookingDetail(id);
  const cancel = useCancelBooking();
  const [index, setIndex] = useState(0);
  const [confirm, setConfirm] = useState(false);

  if (isLoading && !booking) return <Screen><Loading /></Screen>;
  if (!booking) {
    return (
      <Screen>
        <Empty heading="Billet introuvable" body={error ? errorMessage(error) : undefined}>
          {error ? <Button label="Réessayer" onPress={() => refetch()} /> : null}
          <Button variant="secondary" label="Voir mes billets" onPress={() => router.dismissTo('/tickets')} />
        </Empty>
      </Screen>
    );
  }

  const status = bookingState(booking);
  const valid = status === 'Valide';
  const ticket = booking.tickets[Math.min(index, booking.tickets.length - 1)];
  const payment = latestPayment(booking);
  const boarding = (booking.trip.locationPointTrip ?? []).filter((p) => p.type === 'BOARDING').map((p) => p.name).join(', ');
  const canCancel = (status === 'Valide' || status === 'En attente') && departureAt(booking.trip) > new Date();
  const ticketUsed = !!ticket?.usedAt;

  const share = async () => {
    const t = booking.trip;
    try {
      await Share.share({
        message: `GoBus — ${routeTitle(t.departureCity, t.arrivalCity)}, ${shortDate(tripDay(t))} à ${depTime(t)}. Réservation ${reference(booking.id)}.`,
      });
    } catch {
      toast('Partage indisponible. Réessayez plus tard.');
    }
  };

  const doCancel = () =>
    cancel.mutate(booking.id, {
      onSuccess: (res) => {
        setConfirm(false);
        router.replace({ pathname: '/cancelled', params: { refund: res.refundPending ? '1' : '0' } });
      },
      onError: (e) => {
        setConfirm(false);
        toast(errorMessage(e));
      },
    });

  return (
    <Screen title="Votre billet">
      <View style={[styles.card, { borderColor: colors.edge, backgroundColor: colors.surface }]}>
        <View style={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 20 }}>
          <T variant="small" tone="muted" style={{ marginBottom: 8 }}>
            {capitalize(longDate(tripDay(booking.trip)))}
          </T>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <T variant="heading" style={{ flexShrink: 1 }}>
              {booking.trip.departureCity}
            </T>
            <View style={{ flex: 1, minWidth: 10, height: StyleSheet.hairlineWidth, backgroundColor: colors.accent }} />
            <T variant="heading" style={{ flexShrink: 1, textAlign: 'right' }}>
              {booking.trip.arrivalCity}
            </T>
          </View>
          <View style={{ marginTop: 4, flexDirection: 'row', justifyContent: 'space-between' }}>
            <T tone="muted">{depTime(booking.trip)}</T>
            <T tone="muted">{arrTime(booking.trip)}</T>
          </View>
        </View>

        <View style={{ borderTopWidth: 1, borderStyle: 'dashed', borderColor: colors.edge }}>
          <View style={[styles.notch, { left: -1, borderColor: colors.edge, backgroundColor: colors.paper, borderLeftWidth: 0 }]} />
          <View style={[styles.notch, { right: -1, borderColor: colors.edge, backgroundColor: colors.paper, borderRightWidth: 0 }]} />
        </View>

        <View style={{ padding: 16, alignItems: 'center' }}>
          {booking.tickets.length > 1 ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12, justifyContent: 'center' }}>
              {booking.tickets.map((t, i) => (
                <Pressable
                  key={t.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: i === index }}
                  onPress={() => setIndex(i)}
                  style={{ minHeight: 36, paddingHorizontal: 12, borderRadius: 8, justifyContent: 'center', backgroundColor: i === index ? colors.active : 'transparent' }}>
                  <T variant="small" weight="500" tone={i === index ? 'accent' : 'muted'}>
                    {t.passengerName.split(' ')[0]}
                  </T>
                </Pressable>
              ))}
            </View>
          ) : null}
          {valid && ticket && !ticketUsed ? (
            <Qr ticket={ticket} enabled={valid} />
          ) : (
            <T tone="muted" style={{ paddingVertical: 32, textAlign: 'center' }}>
              {status === 'Utilisé' || ticketUsed
                ? ticket?.usedAt
                  ? `Billet utilisé le ${shortDate(new Date(ticket.usedAt))}.`
                  : 'Billet utilisé.'
                : status === 'Expiré'
                  ? 'Ce billet a expiré. Le départ est passé.'
                  : status === 'Annulé'
                    ? 'Cette réservation a été annulée.'
                    : 'Le QR sera disponible après le paiement.'}
            </T>
          )}
          <T weight="600" style={{ marginTop: 12, letterSpacing: 1.2 }}>
            {reference(booking.id)}
          </T>
          <T variant="small" weight="600" tone={valid && !ticketUsed ? 'accent' : 'muted'} style={{ marginTop: 4 }}>
            {ticketUsed && status === 'Valide' ? 'Utilisé' : status}
          </T>
        </View>
      </View>

      <Group style={{ marginTop: 16 }}>
        <Row label={booking.tickets.length > 1 ? 'Passagers' : 'Passager'} sub={booking.tickets.map((t) => t.passengerName).join(', ')} />
        {ticket?.seatNumber ? <Row label="Siège" value={ticket.seatNumber} /> : null}
        {boarding ? <Row label="Gare de départ" sub={boarding} /> : null}
      </Group>

      {valid ? (
        <T tone="muted" style={{ marginTop: 12 }}>
          Présentez ce QR à l’embarquement. Il fonctionne une seule fois et expire après l’heure du départ.
        </T>
      ) : null}

      {valid ? <Button variant="secondary" label="Partager le billet" onPress={share} style={{ marginTop: 8 }} /> : null}
      {status === 'En attente' && canCancel && payment ? (
        <Button
          label={`Payer ${price(payment.amount)}`}
          style={{ marginTop: 12 }}
          onPress={() => {
            b.setResume(booking);
            b.setTrip(null);
            router.push('/book/payment');
          }}
        />
      ) : null}
      {canCancel ? <Button variant="secondaryDanger" label="Annuler la réservation" onPress={() => setConfirm(true)} /> : null}

      <Sheet visible={confirm} heading="Annuler cette réservation ?" onClose={() => setConfirm(false)}>
        <T tone="muted" style={{ marginBottom: 16 }}>
          {payment?.status === 'PAID'
            ? `Le remboursement de ${price(payment.amount)} sera traité par l’équipe GoBus.`
            : 'Cette réservation n’a pas été payée. Aucun montant ne sera débité.'}
        </T>
        <Button variant="destructive" label="Annuler la réservation" loading={cancel.isPending} onPress={doCancel} />
        <Button variant="secondary" label="Garder mon billet" style={{ marginTop: 4 }} onPress={() => setConfirm(false)} />
      </Sheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  notch: { position: 'absolute', top: -8, width: 8, height: 16, borderWidth: 1, borderRadius: 8 },
});

import { useQueryClient } from '@tanstack/react-query';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator } from 'react-native';

import { Button, Empty, Screen, Step, T } from '@/components/ui';
import { useBooking } from '@/context/booking';
import { fetchPaymentStatus, qk } from '@/lib/queries';
import { useTheme } from '@/theme/theme';

const POLL_MS = 4000;
const TIMEOUT_MS = 3 * 60_000;

/** Step 3: polls `GET /payment-public/status/:id` until a final status (the only proof of payment). */
export default function Waiting() {
  const { colors } = useTheme();
  const qc = useQueryClient();
  const { payment } = useBooking();
  const [timedOut, setTimedOut] = useState(false);
  const started = useRef(0);
  const opened = useRef(false);

  useEffect(() => {
    if (!payment || timedOut) return;
    if (!started.current) started.current = Date.now();
    if (payment.paymentUrl && !opened.current) {
      opened.current = true;
      WebBrowser.openBrowserAsync(payment.paymentUrl).catch(() => {});
    }
    let stop = false;
    let timer: ReturnType<typeof setTimeout>;
    const tick = async () => {
      try {
        const st = await fetchPaymentStatus(payment.paymentId);
        if (stop) return;
        if (st.paymentStatus === 'PAID') {
          qc.invalidateQueries({ queryKey: qk.bookings });
          router.replace({ pathname: '/book/success', params: { bookingId: st.bookingId, ok: st.bookingStatus === 'CONFIRMED' ? '1' : '0' } });
          return;
        }
        if (st.paymentStatus === 'FAILED' || st.paymentStatus === 'REFUND' || st.bookingStatus === 'CANCELLED') {
          qc.invalidateQueries({ queryKey: qk.bookings });
          router.replace({ pathname: '/book/fail', params: { expired: st.bookingStatus === 'CANCELLED' ? '1' : '0' } });
          return;
        }
      } catch {
        // Network blip: keep polling until the timeout.
      }
      if (Date.now() - started.current > TIMEOUT_MS) return setTimedOut(true);
      timer = setTimeout(tick, POLL_MS);
    };
    timer = setTimeout(tick, POLL_MS);
    return () => {
      stop = true;
      clearTimeout(timer);
    };
  }, [payment, qc, timedOut]);

  if (!payment) {
    return (
      <Screen>
        <Empty heading="Aucun paiement en cours">
          <Button variant="secondary" label="Retour à l’accueil" onPress={() => router.dismissTo('/')} />
        </Empty>
      </Screen>
    );
  }

  return (
    <Screen back={false}>
      <Step n={3} />
      <ActivityIndicator size="large" color={colors.accent} style={{ marginTop: 40 }} />
      <Empty
        heading={payment.paymentUrl ? 'Validez le paiement sur la page Wave' : 'Confirmez le paiement sur votre téléphone'}
        body={payment.instructions || `Demande ${payment.methodLabel} envoyée au +225 ${payment.phone}.`}>
        <T tone="muted" style={{ marginBottom: 8, textAlign: 'center' }} accessibilityRole="text">
          {timedOut ? 'Toujours en attente de confirmation.' : 'En attente de confirmation…'}
        </T>
        {timedOut ? (
          <Button
            label="Vérifier à nouveau"
            onPress={() => {
              started.current = Date.now();
              setTimedOut(false);
            }}
          />
        ) : null}
        {payment.paymentUrl ? (
          <Button variant="secondary" label="Rouvrir la page de paiement" onPress={() => WebBrowser.openBrowserAsync(payment.paymentUrl!)} />
        ) : null}
        <Button variant="secondary" label="Voir mes billets" onPress={() => router.dismissTo('/tickets')} />
      </Empty>
    </Screen>
  );
}

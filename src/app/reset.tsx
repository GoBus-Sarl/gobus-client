import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button, Field, Group, Screen, T } from '@/components/ui';
import { useToast } from '@/components/toast';
import { api, errorMessage } from '@/lib/api';

/** "E-mail envoyé": enter the code received by e-mail and the new password (POST /auth/reset-password). */
export default function Reset() {
  const { email = '' } = useLocalSearchParams<{ email: string }>();
  const toast = useToast();
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (otp.trim().length < 4) return setError('Saisissez le code reçu par e-mail.');
    if (password.length < 8) return setError('Utilisez 8 caractères minimum.');
    setError('');
    setBusy(true);
    try {
      await api('/auth/reset-password', { method: 'POST', auth: false, body: { email, otp: otp.trim(), newPassword: password } });
      toast('Mot de passe modifié. Connectez-vous.');
      router.replace('/login');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const resend = async () => {
    try {
      await api('/auth/forgot-password', { method: 'POST', auth: false, body: { email } });
      toast('Nouveau code envoyé');
    } catch (e) {
      toast(errorMessage(e));
    }
  };

  return (
    <Screen title="E-mail envoyé" bottom={<Button label="Changer le mot de passe" loading={busy} onPress={submit} />}>
      <T tone="muted" style={{ marginBottom: 16 }}>
        Un code a été envoyé à {email}. Il est valable 5 minutes.
      </T>
      <Group>
        <Field label="Code" value={otp} onChangeText={setOtp} keyboardType="number-pad" autoComplete="one-time-code" textContentType="oneTimeCode" />
        <Field label="Nouveau mot de passe" value={password} onChangeText={setPassword} secure autoCapitalize="none" autoComplete="new-password" error={error} />
      </Group>
      <Button variant="secondary" label="Renvoyer le code" onPress={resend} style={{ marginTop: 8 }} />
    </Screen>
  );
}

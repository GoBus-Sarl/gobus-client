import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { Button, Field, Group, Screen, T } from '@/components/ui';
import { api, errorMessage } from '@/lib/api';

/** Sends a 6-digit reset code by e-mail (POST /auth/forgot-password). */
export default function Forgot() {
  const params = useLocalSearchParams<{ email?: string }>();
  const [email, setEmail] = useState(params.email ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const value = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(value)) return setError('Saisissez une adresse e-mail valide.');
    setError('');
    setBusy(true);
    try {
      await api('/auth/forgot-password', { method: 'POST', auth: false, body: { email: value } });
      router.replace({ pathname: '/reset', params: { email: value } });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen title="Réinitialiser le mot de passe" bottom={<Button label="Envoyer le code" loading={busy} onPress={submit} />}>
      <T tone="muted" style={{ marginBottom: 16 }}>
        Saisissez votre e-mail. Vous recevrez un code pour choisir un nouveau mot de passe.
      </T>
      <Group>
        <Field label="E-mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" error={error} />
      </Group>
    </Screen>
  );
}

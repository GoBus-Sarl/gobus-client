import { router } from 'expo-router';
import { useState } from 'react';

import { Button, Field, Group, Screen, T } from '@/components/ui';
import { useToast } from '@/components/toast';
import { api, ApiError, errorMessage } from '@/lib/api';

export default function Password() {
  const toast = useToast();
  const [values, setValues] = useState(['', '', '']);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const edit = (i: number, v: string) => setValues((p) => p.map((x, j) => (j === i ? v : x)));

  const submit = async () => {
    const [oldPassword, newPassword, confirm] = values;
    if (newPassword.length < 8 || newPassword !== confirm) return setError('Utilisez 8 caractères minimum et vérifiez la confirmation.');
    setError('');
    setBusy(true);
    try {
      await api('/users/password', { method: 'PATCH', body: { oldPassword, newPassword } });
      toast('Mot de passe modifié');
      router.back();
    } catch (e) {
      // 401 here means the current password is wrong; it must not sign the user out.
      setError(e instanceof ApiError && e.status === 401 ? 'Mot de passe actuel incorrect.' : errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen title="Changer le mot de passe" bottom={<Button label="Mettre à jour le mot de passe" loading={busy} onPress={submit} />}>
      <Group>
        {['Mot de passe actuel', 'Nouveau mot de passe', 'Confirmer le nouveau mot de passe'].map((label, i) => (
          <Field
            key={label}
            label={label}
            value={values[i]}
            onChangeText={(v) => edit(i, v)}
            secure
            autoCapitalize="none"
            textContentType={i === 0 ? 'password' : 'newPassword'}
            error={i === 2 ? error : undefined}
          />
        ))}
      </Group>
      <T tone="muted" style={{ marginTop: 8 }}>
        8 caractères minimum
      </T>
    </Screen>
  );
}

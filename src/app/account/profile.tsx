import { router } from 'expo-router';
import { useState } from 'react';

import { Button, Field, Group, Loading, Row, Screen, Sheet, T } from '@/components/ui';
import { useToast } from '@/components/toast';
import { displayName, useAuth } from '@/context/auth';
import { api, apiData, errorMessage } from '@/lib/api';
import { localPhone } from '@/lib/format';
import type { User } from '@/lib/types';
import { useUpdateProfile } from '@/lib/queries';

export default function Profile() {
  const { user } = useAuth();
  if (!user) return <Screen title="Informations personnelles"><Loading /></Screen>;
  return <ProfileForm key={user.id} user={user} />;
}

function ProfileForm({ user }: { user: User }) {
  const { signOut } = useAuth();
  const toast = useToast();
  const update = useUpdateProfile();
  const initial = { name: displayName(user), phone: localPhone(user.PhoneNumber), email: user.email };
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [password, setPassword] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [busy, setBusy] = useState(false);

  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);

  const save = () => {
    if (draft.name.trim().length < 2) return setError('Saisissez votre nom complet.');
    if (!/^\S+@\S+\.\S+$/.test(draft.email.trim())) return setError('Saisissez une adresse e-mail valide.');
    setError('');
    update.mutate(
      {
        fullName: draft.name.trim(),
        email: draft.email.trim().toLowerCase(),
        // The API only accepts alphanumeric phone numbers.
        phoneNumber: draft.phone.replace(/\D/g, '') || undefined,
      },
      {
        onSuccess: () => {
          toast('Informations enregistrées');
          router.back();
        },
        onError: (e) => setError(errorMessage(e)),
      },
    );
  };

  /** The API deletes without a password: it is checked first through a login, as the design asks. */
  const remove = async () => {
    setBusy(true);
    setDeleteError('');
    try {
      await apiData('/auth/login', { method: 'POST', auth: false, body: { email: user.email, password } });
    } catch {
      setBusy(false);
      return setDeleteError('Mot de passe incorrect.');
    }
    try {
      await api('/users/delete', { method: 'DELETE' });
      setDeleting(false);
      await signOut({ expired: true }); // the backend already removed this device's push tokens
      toast('Votre compte a été supprimé');
      router.dismissTo('/');
    } catch (e) {
      setDeleteError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      title="Informations personnelles"
      bottom={
        <>
          <Button label="Enregistrer" disabled={!dirty} loading={update.isPending} onPress={save} />
          <Button
            variant="secondaryDanger"
            label="Supprimer mon compte"
            style={{ marginTop: 4 }}
            onPress={() => {
              setPassword('');
              setDeleteError('');
              setDeleting(true);
            }}
          />
        </>
      }>
      <Group>
        <Field label="Nom complet" value={draft.name} onChangeText={(v) => setDraft({ ...draft, name: v })} autoComplete="name" textContentType="name" />
        <Field label="Téléphone" prefix="+225" value={draft.phone} onChangeText={(v) => setDraft({ ...draft, phone: v })} keyboardType="phone-pad" autoComplete="tel" />
        <Field
          label="E-mail"
          value={draft.email}
          onChangeText={(v) => setDraft({ ...draft, email: v })}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          error={error}
        />
        <Row label="Mot de passe" onPress={() => router.push('/account/password')} />
      </Group>

      <Sheet visible={deleting} heading="Supprimer votre compte ?" onClose={() => setDeleting(false)}>
        <T tone="muted" style={{ marginBottom: 16 }}>
          Vos informations personnelles seront effacées. L’historique des paiements est conservé de façon anonyme.
        </T>
        <Group style={{ marginBottom: 12 }}>
          <Field label="Saisissez votre mot de passe" value={password} onChangeText={setPassword} secure autoCapitalize="none" error={deleteError} />
        </Group>
        <Button variant="destructive" label="Supprimer mon compte" disabled={password.length < 8} loading={busy} onPress={remove} />
        <Button variant="secondary" label="Annuler" style={{ marginTop: 4 }} onPress={() => setDeleting(false)} />
      </Sheet>
    </Screen>
  );
}

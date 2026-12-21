import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Brand, Button, Field, Group, Screen, T } from '@/components/ui';
import { useAuth } from '@/context/auth';
import { apiData, ApiError, errorMessage } from '@/lib/api';
import type { AuthPayload } from '@/lib/types';

export default function Login() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!/^\S+@\S+\.\S+$/.test(email.trim()) || password.length < 8) {
      return setError('E-mail ou mot de passe incorrect. Vérifiez vos informations et réessayez.');
    }
    setError('');
    setBusy(true);
    try {
      const data = await apiData<AuthPayload>('/auth/login', {
        method: 'POST',
        auth: false,
        body: { email: email.trim().toLowerCase(), password },
      });
      if (data.user.userType !== 'CLIENT') {
        setBusy(false);
        return setError('Ce compte n’est pas un compte voyageur. Utilisez l’application de votre compagnie.');
      }
      await signIn(data.token);
      // The auth screens are removed by the route guard; then continue where the user was going.
      if (next) setTimeout(() => router.push(next as Href), 0);
    } catch (e) {
      setBusy(false);
      setError(
        e instanceof ApiError && e.status === 401
          ? 'E-mail ou mot de passe incorrect. Vérifiez vos informations et réessayez.'
          : errorMessage(e),
      );
    }
  };

  return (
    <Screen
      bottom={
        <>
          <Button label="Se connecter" loading={busy} onPress={submit} />
          <Button variant="secondary" label="Pas encore de compte ? Créer un compte" onPress={() => router.replace({ pathname: '/signup', params: next ? { next } : {} })} />
        </>
      }>
      <View style={{ marginBottom: 20 }}>
        <Brand />
      </View>
      <T variant="title" accessibilityRole="header" style={{ marginBottom: 16 }}>
        Connexion
      </T>
      <Group>
        <Field label="E-mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" />
        <Field label="Mot de passe" value={password} onChangeText={setPassword} secure autoCapitalize="none" autoComplete="current-password" textContentType="password" error={error} />
      </Group>
      <Button variant="secondary" align="flex-end" label="Mot de passe oublié ?" onPress={() => router.push({ pathname: '/forgot', params: { email } })} />
    </Screen>
  );
}

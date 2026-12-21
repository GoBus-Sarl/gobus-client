import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Brand, Button, Field, Group, Screen, T } from '@/components/ui';
import { useAuth } from '@/context/auth';
import { apiData, ApiError, errorMessage } from '@/lib/api';
import { toMobileMoney } from '@/lib/format';
import type { AuthPayload } from '@/lib/types';
import { useTheme } from '@/theme/theme';

export default function Signup() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const { colors } = useTheme();
  const { signIn } = useAuth();
  const [form, setForm] = useState({ name: '', phone: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: keyof typeof form) => (v: string) => setForm({ ...form, [k]: v });

  const submit = async () => {
    const name = form.name.trim();
    const phone = form.phone.replace(/\D/g, '');
    if (name.length < 2) return setError('Saisissez votre nom complet.');
    if (phone.length !== 10) return setError('Saisissez un numéro de téléphone à 10 chiffres.');
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError('Saisissez une adresse e-mail valide.');
    if (form.password.length < 8) return setError('Saisissez au moins 8 caractères.');
    setError('');
    setBusy(true);
    try {
      const data = await apiData<AuthPayload>('/auth/register/client', {
        method: 'POST',
        auth: false,
        body: { name, fullName: name, email: form.email.trim().toLowerCase(), phoneNumber: toMobileMoney(phone), password: form.password, userType: 'CLIENT' },
      });
      await signIn(data.token);
      if (next) setTimeout(() => router.push(next as Href), 0);
    } catch (e) {
      setBusy(false);
      setError(
        e instanceof ApiError && e.status === 409
          ? /phone/i.test(e.message)
            ? 'Un compte existe déjà avec ce numéro. Connectez-vous.'
            : 'Un compte existe déjà avec cet e-mail ou ce nom. Connectez-vous ou modifiez votre nom.'
          : errorMessage(e),
      );
    }
  };

  const link = (label: string, key: string) => (
    <Text
      accessibilityRole="link"
      onPress={() => router.push({ pathname: '/account/document', params: { key } })}
      style={{ color: colors.accent, textDecorationLine: 'underline' }}>
      {label}
    </Text>
  );

  return (
    <Screen
      bottom={
        <>
          <T variant="small" tone="muted" style={{ marginBottom: 12 }}>
            En continuant, vous acceptez les {link('Conditions d’utilisation et de vente', 'conditions')} et la {link('Politique de confidentialité', 'confidentialite')}.
          </T>
          <Button label="Créer mon compte" loading={busy} onPress={submit} />
        </>
      }>
      <View style={{ marginBottom: 20 }}>
        <Brand />
      </View>
      <T variant="title" accessibilityRole="header" style={{ marginBottom: 16 }}>
        Créer un compte
      </T>
      <Group>
        <Field label="Nom complet" value={form.name} onChangeText={set('name')} autoComplete="name" textContentType="name" />
        <Field label="Téléphone" prefix="+225" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" />
        <Field label="E-mail" value={form.email} onChangeText={set('email')} keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" />
        <Field label="Mot de passe" value={form.password} onChangeText={set('password')} secure autoCapitalize="none" autoComplete="new-password" textContentType="newPassword" error={error} />
      </Group>
      <T tone="muted" style={{ marginTop: 8 }}>
        8 caractères minimum
      </T>
    </Screen>
  );
}

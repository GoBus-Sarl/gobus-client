import Constants from 'expo-constants';
import { router } from 'expo-router';
import { View } from 'react-native';

import { Button, Group, Row, Screen, T } from '@/components/ui';
import { useToast } from '@/components/toast';
import { displayName, useAuth } from '@/context/auth';
import { initials } from '@/lib/format';
import { useTheme } from '@/theme/theme';

export default function Account() {
  const { colors, preference } = useTheme();
  const { signedIn, user, signOut } = useAuth();
  const toast = useToast();
  const name = displayName(user);

  return (
    <Screen back={false} tab title="Compte">
      {signedIn ? (
        <Group>
          <Row
            label={<T variant="section" weight="700">{name || '…'}</T>}
            sub={user?.email}
            icon={
              <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.active, alignItems: 'center', justifyContent: 'center' }}>
                <T weight="600" tone="accent">
                  {initials(name || '?')}
                </T>
              </View>
            }
            onPress={() => router.push('/account/profile')}
          />
        </Group>
      ) : (
        <Button label="Se connecter" onPress={() => router.push('/welcome')} />
      )}

      {signedIn ? (
        <Group style={{ marginTop: 16 }}>
          <Row label="Informations personnelles" onPress={() => router.push('/account/profile')} />
          <Row label="Paiements" onPress={() => router.push('/account/payments')} />
        </Group>
      ) : null}

      <Group style={{ marginTop: 16 }}>
        {signedIn ? <Row label="Notifications" onPress={() => router.push('/account/notifications')} /> : null}
        <Row label="Apparence" value={<T tone="muted">{preference}</T>} onPress={() => router.push('/account/appearance')} />
        <Row label="Langue" value={<T tone="muted">Français</T>} onPress={() => router.push('/account/language')} />
      </Group>

      <Group style={{ marginTop: 16 }}>
        <Row label="Aide et contact" onPress={() => router.push('/account/help')} />
        <Row label="Informations légales" onPress={() => router.push('/account/legal')} />
      </Group>

      {signedIn ? (
        <Group style={{ marginTop: 16 }}>
          <Row
            label="Se déconnecter"
            danger
            onPress={async () => {
              await signOut();
              toast('Vous êtes déconnecté');
            }}
          />
        </Group>
      ) : null}

      <T variant="small" tone="muted" style={{ marginTop: 20, textAlign: 'center' }}>
        GoBus {Constants.expoConfig?.version ?? '1.0.0'}
      </T>
    </Screen>
  );
}

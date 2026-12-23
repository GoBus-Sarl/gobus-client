import * as Linking from 'expo-linking';
import { Alert, Switch, View } from 'react-native';

import { Group, Loading, Screen, SectionTitle, T } from '@/components/ui';
import { useToast } from '@/components/toast';
import { useAuth } from '@/context/auth';
import { useReminders } from '@/context/reminders';
import { errorMessage } from '@/lib/api';
import { useUpdatePreferences } from '@/lib/queries';
import type { User } from '@/lib/types';
import { useTheme } from '@/theme/theme';

/** Preferences stored on the account (notifyEmail / notifySms / notifyPromotions). */
const items: [keyof Pick<User, 'notifyEmail' | 'notifySms' | 'notifyPromotions'>, string, string][] = [
  ['notifyEmail', 'Par e-mail', 'Billets, confirmations de paiement et annulations.'],
  ['notifySms', 'Par SMS', 'Rappels de départ et informations importantes.'],
  ['notifyPromotions', 'Informations GoBus', 'Nouveautés et offres.'],
];

export default function Notifications() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const toast = useToast();
  const update = useUpdatePreferences();
  const reminders = useReminders();

  const toggleReminders = async (on: boolean) => {
    try {
      if (await reminders.setEnabled(on)) return;
    } catch (e) {
      return toast(errorMessage(e));
    }
    Alert.alert(
      'Notifications désactivées',
      'Autorisez les notifications de GoBus dans les réglages du téléphone pour recevoir les rappels de voyage.',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Ouvrir les réglages', onPress: () => void Linking.openSettings() },
      ],
    );
  };

  return (
    <Screen title="Notifications">
      {!user ? (
        <Loading />
      ) : (
        <>
          {reminders.supported ? (
            <>
              <SectionTitle>Sur ce téléphone</SectionTitle>
              <Group style={{ marginBottom: 24 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingHorizontal: 16, paddingVertical: 10 }}>
                  <View style={{ flex: 1 }}>
                    <T>Rappels de voyage</T>
                    <T variant="small" tone="muted">
                      La veille et 2 heures avant chaque départ.
                    </T>
                  </View>
                  <Switch
                    accessibilityLabel="Rappels de voyage"
                    value={reminders.enabled}
                    onValueChange={(v) => void toggleReminders(v)}
                    trackColor={{ true: colors.accent, false: colors.edge }}
                  />
                </View>
              </Group>
              <SectionTitle>Mon compte</SectionTitle>
            </>
          ) : null}
          <Group>
          {items.map(([key, label, sub]) => (
            <View key={key} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingHorizontal: 16, paddingVertical: 10 }}>
              <View style={{ flex: 1 }}>
                <T>{label}</T>
                <T variant="small" tone="muted">
                  {sub}
                </T>
              </View>
              <Switch
                accessibilityLabel={label}
                value={user[key] !== false}
                onValueChange={(v) => update.mutate({ [key]: v }, { onError: (e) => toast(errorMessage(e)) })}
                trackColor={{ true: colors.accent, false: colors.edge }}
              />
            </View>
          ))}
          </Group>
        </>
      )}
    </Screen>
  );
}

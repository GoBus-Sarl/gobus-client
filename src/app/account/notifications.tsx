import { Switch, View } from 'react-native';

import { Group, Loading, Screen, T } from '@/components/ui';
import { useToast } from '@/components/toast';
import { useAuth } from '@/context/auth';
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

  return (
    <Screen title="Notifications">
      {!user ? (
        <Loading />
      ) : (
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
      )}
    </Screen>
  );
}

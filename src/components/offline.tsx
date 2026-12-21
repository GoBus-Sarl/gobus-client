import { useNetworkState } from 'expo-network';
import { Text, View } from 'react-native';

import { useTheme } from '@/theme/theme';

export function useOnline() {
  const state = useNetworkState();
  // Unknown (still resolving) counts as online, so the banner doesn't flash at launch.
  return state.isConnected !== false && state.isInternetReachable !== false;
}

export function OfflineBanner() {
  const { colors } = useTheme();
  const online = useOnline();
  if (online) return null;
  return (
    <View accessibilityRole="alert" style={{ backgroundColor: colors.active, paddingHorizontal: 20, paddingVertical: 8 }}>
      <Text style={{ color: colors.accent, fontSize: 14, fontWeight: '500' }}>Vous êtes hors connexion</Text>
    </View>
  );
}

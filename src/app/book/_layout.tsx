import { Stack } from 'expo-router';

import { useTheme } from '@/theme/theme';

export default function BookLayout() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }}>
      <Stack.Screen name="passengers" />
      <Stack.Screen name="payment" />
      <Stack.Screen name="waiting" options={{ gestureEnabled: false }} />
      <Stack.Screen name="success" options={{ gestureEnabled: false }} />
      <Stack.Screen name="fail" />
    </Stack>
  );
}

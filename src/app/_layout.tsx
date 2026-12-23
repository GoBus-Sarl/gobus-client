import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider as NavThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { ToastProvider } from '@/components/toast';
import { AuthProvider, useAuth } from '@/context/auth';
import { BookingProvider } from '@/context/booking';
import { RemindersProvider, useReminderTaps } from '@/context/reminders';
import { ThemeProvider, useTheme } from '@/theme/theme';

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

function RootStack() {
  const { ready, signedIn } = useAuth();
  const { colors, scheme } = useTheme();

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  useReminderTaps(ready && signedIn);

  if (!ready) return null;

  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  return (
    <NavThemeProvider
      value={{ ...base, colors: { ...base.colors, background: colors.paper, card: colors.paper, primary: colors.accent, text: colors.ink, border: colors.edge } }}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="place" options={{ presentation: 'modal' }} />

        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="welcome" options={{ animation: 'fade' }} />
          <Stack.Screen name="login" />
          <Stack.Screen name="signup" />
          <Stack.Screen name="forgot" />
          <Stack.Screen name="reset" />
        </Stack.Protected>

        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="book" />
          <Stack.Screen name="ticket/[id]" />
          <Stack.Screen name="cancelled" options={{ gestureEnabled: false }} />
          <Stack.Screen name="account/profile" />
          <Stack.Screen name="account/password" />
          <Stack.Screen name="account/payments" />
          <Stack.Screen name="account/receipt/[id]" />
          <Stack.Screen name="account/notifications" />
        </Stack.Protected>
      </Stack>
    </NavThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <RemindersProvider>
            <BookingProvider>
              <ToastProvider>
                <RootStack />
              </ToastProvider>
            </BookingProvider>
          </RemindersProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

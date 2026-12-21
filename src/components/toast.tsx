import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useTheme } from '@/theme/theme';

const ToastContext = createContext<(message: string) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(''), 3700);
    return () => clearTimeout(t);
  }, [message]);

  const show = useCallback((m: string) => setMessage(m), []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      {message ? (
        <View
          pointerEvents="none"
          accessibilityLiveRegion="polite"
          style={{
            position: 'absolute',
            left: 20,
            right: 20,
            bottom: insets.bottom + 96,
            alignItems: 'center',
          }}>
          <View style={{ maxWidth: 390, width: '100%', borderRadius: 10, backgroundColor: colors.ink, paddingHorizontal: 16, paddingVertical: 12 }}>
            <Text style={{ color: colors.paper, fontSize: 14, textAlign: 'center' }}>{message}</Text>
          </View>
        </View>
      ) : null}
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);

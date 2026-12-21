import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { keys, storage } from '@/lib/storage';
import { palettes, type Palette, type SchemeName } from './tokens';

export type ThemePreference = 'Automatique' | 'Clair' | 'Sombre';

type ThemeContextValue = {
  colors: Palette;
  scheme: SchemeName;
  preference: ThemePreference;
  setPreference: (p: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const [preference, setPref] = useState<ThemePreference>('Automatique');

  useEffect(() => {
    storage.get(keys.theme).then((v) => {
      if (v === 'Clair' || v === 'Sombre' || v === 'Automatique') setPref(v);
    });
  }, []);

  const value = useMemo<ThemeContextValue>(() => {
    const scheme: SchemeName =
      preference === 'Sombre' || (preference === 'Automatique' && system === 'dark') ? 'dark' : 'light';
    return {
      colors: palettes[scheme],
      scheme,
      preference,
      setPreference: (p) => {
        setPref(p);
        storage.set(keys.theme, p);
      },
    };
  }, [preference, system]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}

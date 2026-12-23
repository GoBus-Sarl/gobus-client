import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { apiData, setUnauthorizedHandler } from '@/lib/api';
import { unregisterPushToken } from '@/lib/notifications';
import { keys, storage } from '@/lib/storage';
import type { User } from '@/lib/types';

type AuthValue = {
  ready: boolean;
  signedIn: boolean;
  user: User | undefined;
  welcomeSeen: boolean;
  markWelcomeSeen: () => void;
  signIn: (token: string) => Promise<void>;
  /** `expired`: the JWT was rejected, so the device can't be detached from the account. */
  signOut: (options?: { expired?: boolean }) => Promise<void>;
};

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [ready, setReady] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  const [welcomeSeen, setWelcomeSeen] = useState(true);

  useEffect(() => {
    Promise.all([storage.get(keys.token), storage.get(keys.welcomeSeen)])
      .then(([token, seen]) => {
        setSignedIn(!!token);
        setWelcomeSeen(!!token || seen === '1');
      })
      .finally(() => setReady(true));
  }, []);

  const { data: user } = useQuery({
    queryKey: ['me'],
    queryFn: () => apiData<User>('/users/me'),
    enabled: signedIn,
    staleTime: 5 * 60_000,
  });

  const markWelcomeSeen = useCallback(() => {
    setWelcomeSeen(true);
    storage.set(keys.welcomeSeen, '1');
  }, []);

  const signIn = useCallback(
    async (token: string) => {
      await storage.set(keys.token, token);
      queryClient.clear();
      markWelcomeSeen();
      setSignedIn(true);
    },
    [queryClient, markWelcomeSeen],
  );

  const signOut = useCallback(async (options?: { expired?: boolean }) => {
    if (!options?.expired) await unregisterPushToken();
    await storage.remove(keys.token);
    queryClient.clear();
    setSignedIn(false);
  }, [queryClient]);

  useEffect(() => {
    setUnauthorizedHandler(() => void signOut({ expired: true }));
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  const value = useMemo(
    () => ({ ready, signedIn, user, welcomeSeen, markWelcomeSeen, signIn, signOut }),
    [ready, signedIn, user, welcomeSeen, markWelcomeSeen, signIn, signOut],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

export const displayName = (u?: User) => u?.fullName || u?.name || '';

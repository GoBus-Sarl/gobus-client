import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/** Small key/value store: Keychain/Keystore on device, localStorage on web. */
export const storage = {
  async get(key: string): Promise<string | null> {
    if (Platform.OS === 'web') return globalThis.localStorage?.getItem(key) ?? null;
    return SecureStore.getItemAsync(key);
  },
  async set(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') return void globalThis.localStorage?.setItem(key, value);
    return SecureStore.setItemAsync(key, value);
  },
  async remove(key: string): Promise<void> {
    if (Platform.OS === 'web') return void globalThis.localStorage?.removeItem(key);
    return SecureStore.deleteItemAsync(key);
  },
  async getJSON<T>(key: string, fallback: T): Promise<T> {
    const raw = await storage.get(key);
    if (!raw) return fallback;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  },
  setJSON(key: string, value: unknown) {
    return storage.set(key, JSON.stringify(value));
  },
};

export const keys = {
  token: 'gobus_token',
  theme: 'gobus_theme',
  recent: 'gobus_recent_searches',
  welcomeSeen: 'gobus_welcome_seen',
  tripReminders: 'gobus_trip_reminders',
} as const;

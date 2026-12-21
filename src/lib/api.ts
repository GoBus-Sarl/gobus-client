import { keys, storage } from './storage';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/$/, '');

/** Non-2xx response. `message` is the backend's message, safe to show to the user. */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type Params = Record<string, string | number | boolean | undefined | null>;

let onUnauthorized: (() => void) | null = null;
export const setUnauthorizedHandler = (fn: (() => void) | null) => {
  onUnauthorized = fn;
};

const genericMessage = (status: number) =>
  status === 0
    ? 'Connexion indisponible. Vérifiez votre connexion puis réessayez.'
    : status === 429
      ? 'Trop de tentatives. Patientez une minute puis réessayez.'
      : status >= 500
        ? 'Le service est momentanément indisponible. Réessayez.'
        : 'Une erreur est survenue. Réessayez.';

export async function api<T = unknown>(
  path: string,
  options: { method?: string; body?: unknown; params?: Params; auth?: boolean } = {},
): Promise<T> {
  const { method = 'GET', body, params, auth = true } = options;
  const token = auth ? await storage.get(keys.token) : null;

  const query = new URLSearchParams();
  Object.entries(params ?? {}).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') query.append(k, String(v));
  });
  const qs = query.toString();

  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}${qs ? `?${qs}` : ''}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, genericMessage(0));
  }

  const text = await response.text();
  let data: unknown = undefined;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && token) onUnauthorized?.();
    const raw = typeof data === 'object' && data ? (data as { message?: unknown }).message : undefined;
    const message = Array.isArray(raw) ? raw.join('\n') : typeof raw === 'string' && raw ? raw : '';
    // Internal / English technical messages are replaced by a French generic one.
    const usable = message && !/^(Unauthorized|Internal server error|ThrottlerException)/i.test(message);
    throw new ApiError(response.status, usable ? message : genericMessage(response.status));
  }
  return data as T;
}

/** Unwraps the backend's `{ message, data }` envelope. */
export async function apiData<T>(path: string, options?: Parameters<typeof api>[1]): Promise<T> {
  const res = await api<{ data: T }>(path, options);
  return res?.data as T;
}

export const errorMessage = (e: unknown) =>
  e instanceof ApiError ? e.message : 'Une erreur est survenue. Réessayez.';

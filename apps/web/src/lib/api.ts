import { useAuthStore } from '../store/auth.store';

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:4000/api/v1';

export class ApiClientError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code = 'API_ERROR',
  ) {
    super(message);
  }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  let token = useAuthStore.getState().accessToken;
  if (!token && typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem('nexus_auth_session');
      if (raw) {
        const parsed = JSON.parse(raw) as { accessToken?: string };
        token = parsed.accessToken ?? null;
      }
    } catch {
      // Ignore malformed storage
    }
  }
  const headers: Record<string, string> = {
    'content-type': 'application/json',
    ...(init.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.authorization = `Bearer ${token}`;
  }

  const resp = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
    credentials: 'include',
  });

  const json = (await resp.json().catch(() => null)) as
    | { success: true; data: T }
    | { success: false; error?: { code?: string; message?: string } }
    | null;

  if (!resp.ok || (json && 'success' in json && !json.success)) {
    if (
      resp.status === 401 &&
      !path.startsWith('/auth/') &&
      typeof window !== 'undefined'
    ) {
      useAuthStore.getState().clearSession();
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    const errMsg =
      json && 'error' in json && json.error?.message
        ? json.error.message
        : `Request failed with status ${resp.status}`;
    const errCode =
      json && 'error' in json && json.error?.code ? json.error.code : 'HTTP_ERROR';
    throw new ApiClientError(errMsg, resp.status, errCode);
  }

  if (json && 'data' in json) {
    return json.data;
  }
  return json as unknown as T;
}

export async function serverFetch<T>(
  path: string,
  token?: string,
  timeoutMs = 1500,
): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  try {
    const resp = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'content-type': 'application/json',
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      signal: AbortSignal.timeout(timeoutMs),
    });
    const json = (await resp.json().catch(() => null)) as
      | { success: true; data: T }
      | { success: false; error?: { message?: string } }
      | null;

    if (!resp.ok || !json || ('success' in json && !json.success)) {
      return {
        ok: false,
        error:
          json && 'error' in json && json.error?.message
            ? json.error.message
            : `HTTP ${resp.status}`,
      };
    }

    return { ok: true, data: 'data' in json ? json.data : (json as unknown as T) };
  } catch (error) {
    return { ok: false, error: (error as Error).message };
  }
}

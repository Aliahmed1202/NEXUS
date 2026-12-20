import { UserProfile } from '@nexus/api-contracts';
import { create } from 'zustand';

interface AuthState {
  accessToken: string | null;
  user: UserProfile | null;
  hydrated: boolean;
  setSession: (accessToken: string, user: UserProfile) => void;
  clearSession: () => void;
  hydrate: () => void;
}

const STORAGE_KEY = 'nexus_auth_session';

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  user: null,
  hydrated: false,
  setSession: (accessToken, user) => {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ accessToken, user }));
    }
    set({ accessToken, user, hydrated: true });
  },
  clearSession: () => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(STORAGE_KEY);
    }
    set({ accessToken: null, user: null, hydrated: true });
  },
  hydrate: () => {
    if (typeof window === 'undefined') return;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { accessToken?: string; user?: UserProfile };
        if (parsed.accessToken && parsed.user) {
          const payloadPart = parsed.accessToken.split('.')[1];
          if (payloadPart) {
            const payload = JSON.parse(atob(payloadPart.replace(/-/g, '+').replace(/_/g, '/'))) as {
              exp?: number;
            };
            if (payload.exp && payload.exp * 1000 <= Date.now()) {
              window.localStorage.removeItem(STORAGE_KEY);
              set({ accessToken: null, user: null, hydrated: true });
              return;
            }
          }
          set({ accessToken: parsed.accessToken, user: parsed.user, hydrated: true });
          return;
        }
      }
    } catch {
      // Ignore malformed storage
    }
    set({ hydrated: true });
  },
}));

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

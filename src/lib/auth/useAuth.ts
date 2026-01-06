import { createContext, useContext } from 'react';
import type { SessionUser } from './roles';
import { hasPermission as hasPermFn } from './roles';

// Simple frontend auth context. Wire with your real auth/JWT later.
// Stores session in localStorage under 'ic_session'.

interface AuthContextValue {
  user: SessionUser | null;
  setUser: (u: SessionUser | null) => void;
  hasPermission: (
    perm: Parameters<typeof hasPermFn>[1],
    opts?: Parameters<typeof hasPermFn>[2]
  ) => boolean;
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}

// Helpers to aid testing before real auth is wired
export function mockLogin(user: SessionUser) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('ic_session', JSON.stringify(user));
    // also set a simple cookie for middleware checks
    try {
      const expires = new Date(Date.now() + 7 * 24 * 3600 * 1000).toUTCString();
      document.cookie = `ic_session=1; path=/; expires=${expires}`;
    } catch {}
    window.location.reload();
  }
}

export function logout() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('ic_session');
    try {
      document.cookie = 'ic_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    } catch {}
    window.location.reload();
  }
}

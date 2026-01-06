'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { AuthContext } from './useAuth';
import type { SessionUser } from './roles';
import { hasPermission as hasPermFn } from './roles';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);

  // Hydrate from localStorage (placeholder until JWT integration)
  useEffect(() => {
    try {
      const raw = typeof window !== 'undefined' ? localStorage.getItem('ic_session') : null;
      if (raw) setUser(JSON.parse(raw));
    } catch {}
  }, []);

  useEffect(() => {
    try {
      if (typeof window === 'undefined') return;
      if (user) localStorage.setItem('ic_session', JSON.stringify(user));
      else localStorage.removeItem('ic_session');
    } catch {}
  }, [user]);

  const value = useMemo(
    () => ({
      user,
      setUser,
      hasPermission: (perm: Parameters<typeof hasPermFn>[0], opts?: Parameters<typeof hasPermFn>[1]) =>
        hasPermFn(user, perm as any, opts as any),
    }),
    [user]
  );

  return <AuthContext.Provider value={value as any}>{children}</AuthContext.Provider>;
}

export default AuthProvider;

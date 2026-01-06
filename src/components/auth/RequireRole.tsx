import React from 'react';
import { useAuth } from '@/lib/auth/useAuth';
import type { OrgRole } from '@/lib/auth/roles';

interface Props {
  anyOf: OrgRole[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export default function RequireRole({ anyOf, children, fallback = null }: Props) {
  const { user } = useAuth();
  const ok = !!user && (user.orgRole === 'SUPER_ADMIN' || anyOf.includes(user.orgRole as OrgRole));
  if (!ok) return <>{fallback}</>;
  return <>{children}</>;
}

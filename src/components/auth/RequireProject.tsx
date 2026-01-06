import React from 'react';
import { useAuth } from '@/lib/auth/useAuth';
import type { ProjectRole } from '@/lib/auth/roles';

interface Props {
  projectId: string | undefined;
  anyOf?: ProjectRole[]; // optional role requirement within the project
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export default function RequireProject({ projectId, anyOf, children, fallback = null }: Props) {
  const { user } = useAuth();
  if (!user || !projectId) return <>{fallback}</>;

  const inProject = !!user.projectIds?.includes(projectId);
  if (!inProject) return <>{fallback}</>;

  if (anyOf && anyOf.length > 0) {
    const role = user.projectRoles?.[projectId];
    if (!role || !anyOf.includes(role)) return <>{fallback}</>;
  }

  return <>{children}</>;
}

// RBAC roles, permissions and helpers
// This file is frontend-only scaffolding. Integrate with your auth/JWT later.

export type OrgRole =
  | 'SUPER_ADMIN'
  | 'ADMIN'
  | 'MANAGER'
  | 'SALES'
  | 'MARKETING'
  | 'FINANCE'
  | 'CONTENT_EDITOR'
  | 'VIEWER';

export type ProjectRole = 'PROJECT_ADMIN' | 'PROJECT_MEMBER' | 'PROJECT_VIEWER';

export type Domain =
  | 'platform'
  | 'organization'
  | 'offers'
  | 'marketing'
  | 'finance'
  | 'content'
  | 'projects';

export type Action =
  | 'read'
  | 'create'
  | 'update'
  | 'delete'
  | 'approve'
  | 'manage_users'
  | 'connect'
  | 'assign';

export type Permission = `${Domain}.${Action}`;

export const ALL: Permission[] = [
  'platform.read',
  'platform.manage_users',
  'organization.read',
  'organization.update',
  'organization.manage_users',
  'offers.read',
  'offers.create',
  'offers.update',
  'offers.delete',
  'offers.approve',
  'marketing.read',
  'marketing.create',
  'marketing.update',
  'marketing.delete',
  'marketing.connect',
  'finance.read',
  'finance.update',
  'content.read',
  'content.create',
  'content.update',
  'content.delete',
  'projects.read',
  'projects.update',
  'projects.assign',
];

export const ROLE_PERMISSIONS: Record<OrgRole, Permission[]> = {
  SUPER_ADMIN: ALL,
  ADMIN: [
    'organization.read',
    'organization.update',
    'organization.manage_users',
    'offers.read',
    'offers.create',
    'offers.update',
    'offers.delete',
    'offers.approve',
    'marketing.read',
    'marketing.create',
    'marketing.update',
    'marketing.delete',
    'marketing.connect',
    'finance.read',
    'finance.update',
    'content.read',
    'content.create',
    'content.update',
    'content.delete',
    'projects.read',
    'projects.update',
    'projects.assign',
  ],
  MANAGER: [
    'offers.read',
    'offers.create',
    'offers.update',
    'offers.delete',
    'offers.approve',
    'marketing.read',
    'marketing.create',
    'marketing.update',
    'finance.read',
    'projects.read',
  ],
  SALES: [
    'offers.read',
    'offers.create',
    'offers.update',
    'marketing.read',
    'projects.read',
  ],
  MARKETING: [
    'marketing.read',
    'marketing.create',
    'marketing.update',
    'marketing.connect',
    'offers.read',
    'projects.read',
  ],
  FINANCE: [
    'finance.read',
    'finance.update',
    'offers.read',
    'projects.read',
  ],
  CONTENT_EDITOR: [
    'content.read',
    'content.create',
    'content.update',
    'content.delete',
  ],
  VIEWER: [
    'organization.read',
    'offers.read',
    'marketing.read',
    'finance.read',
    'content.read',
    'projects.read',
  ],
};

export interface SessionUser {
  id: string;
  email: string;
  name?: string;
  orgId?: string;
  orgRole?: OrgRole;
  projectIds?: string[]; // projects user has access to
  projectRoles?: Record<string, ProjectRole>; // projectId -> role
}

export function hasPermission(
  user: SessionUser | null | undefined,
  perm: Permission,
  opts?: { projectId?: string; requireProjectRole?: ProjectRole | ProjectRole[] }
): boolean {
  if (!user) return false;
  if (user.orgRole === 'SUPER_ADMIN') return true;
  const perms = (user.orgRole && ROLE_PERMISSIONS[user.orgRole]) || [];
  const allowed = perms.includes(perm);
  if (!allowed) return false;
  if (opts?.projectId) {
    const hasProject = user.projectIds?.includes(opts.projectId);
    if (!hasProject) return false;
    if (opts.requireProjectRole) {
      const required = Array.isArray(opts.requireProjectRole)
        ? opts.requireProjectRole
        : [opts.requireProjectRole];
      const actual = user.projectRoles?.[opts.projectId];
      if (!actual || !required.includes(actual)) return false;
    }
  }
  return true;
}

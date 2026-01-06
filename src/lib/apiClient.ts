/*
  Unified API client for dashboard modules.
  - Works with MSW in dev (no special code needed).
  - Can point to a real backend via NEXT_PUBLIC_API_BASE.
  - Centralizes JSON parsing, error handling, and types.
*/

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export type ApiError = {
  status: number;
  message: string;
  details?: unknown;
};

export type RequestOptions = {
  method?: HttpMethod;
  headers?: Record<string, string>;
  query?: Record<string, string | number | boolean | undefined | null>;
  body?: unknown;
  signal?: AbortSignal;
};

const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
};

const baseURL = (process.env.NEXT_PUBLIC_API_BASE || '').replace(/\/$/, '');

// Global active tenant header management
let ACTIVE_TENANT_ID: string | null = null;
export function setActiveTenantId(tenantId: string | null) {
  ACTIVE_TENANT_ID = tenantId;
  if (typeof window !== 'undefined') {
    try {
      if (tenantId) {
        window.localStorage.setItem('active_tenant_id', tenantId);
      } else {
        window.localStorage.removeItem('active_tenant_id');
      }
    } catch {}
  }
}
export function getActiveTenantId(): string | null {
  if (ACTIVE_TENANT_ID) return ACTIVE_TENANT_ID;
  if (typeof window !== 'undefined') {
    try {
      const v = window.localStorage.getItem('active_tenant_id');
      if (v) {
        ACTIVE_TENANT_ID = v;
        return v;
      }
    } catch {}
  }
  return null;
}

function buildUrl(path: string, query?: RequestOptions['query']) {
  const isAbsolute = /^https?:\/\//i.test(path);
  const url = new URL(isAbsolute ? path : `${baseURL}${path}` || path, typeof window === 'undefined' ? 'http://localhost' : window.location.origin);
  if (query) {
    Object.entries(query).forEach(([k, v]) => {
      if (v === undefined || v === null) return;
      url.searchParams.set(k, String(v));
    });
  }
  // When using relative paths and baseURL is '', return pathname+search
  if (!isAbsolute && baseURL === '') {
    return `${url.pathname}${url.search}`;
  }
  return url.toString();
}

async function handleResponse<T>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await res.json().catch(() => ({})) : await res.text();
  if (!res.ok) {
    const err: ApiError = {
      status: res.status,
      message: (isJson && (data as any)?.error) || res.statusText || 'Request failed',
      details: isJson ? data : undefined,
    };
    throw err;
  }
  return data as T;
}

function getBrowserToken(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    // Prefer localStorage in dev
    const ls = window.localStorage.getItem('auth_token');
    if (ls) return ls;
    // Fallback to cookie if present
    const m = document.cookie.match(/(?:^|; )auth_token=([^;]+)/);
    return m ? decodeURIComponent(m[1]) : null;
  } catch { return null; }
}

export async function request<T = unknown>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = 'GET', headers, query, body, signal } = opts;
  const url = buildUrl(path, query);
  const init: RequestInit = {
    method,
    headers: { ...DEFAULT_HEADERS, ...(headers || {}) },
    signal,
    // Include cookies for same-origin and cross-origin requests (needed when using absolute NEXT_PUBLIC_API_BASE)
    credentials: 'include',
  };
  // Attach Bearer token in browser for dev/local flows
  const token = getBrowserToken();
  if (token) {
    (init.headers as Record<string,string>)['Authorization'] = `Bearer ${token}`;
  }
  // Attach active tenant header if set, but DO NOT override if caller provided one explicitly
  const tenantId = getActiveTenantId();
  const existingTenantHeader = (init.headers as Record<string,string>)['X-Tenant-Id'] || (init.headers as Record<string,string>)['x-tenant-id'];
  if (tenantId && !existingTenantHeader) {
    (init.headers as Record<string,string>)['X-Tenant-Id'] = tenantId;
  }
  if (body !== undefined) {
    init.body = typeof body === 'string' ? body : JSON.stringify(body);
  }
  const res = await fetch(url, init);
  return handleResponse<T>(res);
}

// Domain: Projects (matches MSW routes in `src/mocks/handlers.ts`)
export type Project = {
  id: string;
  name: string;
  status: 'Activ' | 'Pauză' | 'Arhivat' | 'Necunoscut';
  type: 'General' | 'Renovare' | 'Instalații' | 'Design';
  progress: number;
  startDate?: string;
  dueDate?: string;
  tasksCount: number;
  filesCount: number;
  daysRemaining?: number;
  color?: string;
  members: Array<{ id: string; name: string; email: string }>;
  clientId?: string;
  clientName?: string;
};

export async function getProjects() {
  return request<{ projects: Project[] }>(`/api/projects`);
}

export async function getProject(id: string) {
  return request<{ project: Project }>(`/api/projects/${id}`);
}

export async function updateProject(id: string, patch: Partial<Project>) {
  return request<{ project: Project }>(`/api/projects/${id}`, {
    method: 'PATCH',
    body: patch,
  });
}

export async function addProjectMember(id: string, member: { name: string; email: string }) {
  return request<{ member: { id: string; name: string; email: string } }>(`/api/projects/${id}/members`, {
    method: 'POST',
    body: member,
  });
}

export async function getProjectOverview(id: string) {
  return request<{ kpis: { budget: number; costToDate: number; tasksOpen: number; dueInDays: number }; milestones: Array<{ id: string; name: string; date: string; status: string }> }>(
    `/api/projects/${id}/overview`
  );
}

export type ProjectTask = { id: string; title: string; assignee?: string; status: string; dueDate?: string };
export async function getProjectTasks(id: string) {
  return request<{ tasks: ProjectTask[] }>(`/api/projects/${id}/tasks`);
}
export async function createProjectTask(id: string, body: Omit<ProjectTask, 'id'>) {
  return request<{ task: ProjectTask }>(`/api/projects/${id}/tasks`, { method: 'POST', body });
}

// Domain: Finance
export async function getFinanceKpis(params?: { range?: string }) {
  return request<{ sales: string | null; receivables: string | null; unpaidTotal: string | null; cash: string | null }>(`/api/finance/kpis`, {
    query: params,
  });
}
export async function getUnpaidInvoices() {
  return request<{ data: Array<{ no: string; client: string; total: string; due: string; link: string }> }>(`/api/finance/unpaid`);
}

// Domain: Offers
export type OfferListItem = { nr: string; client: string; total: number; currency: string; status: string };
export async function getOffers() {
  return request<{ data: OfferListItem[] }>(`/api/offers`);
}
export async function createOffer(body: Record<string, unknown>) {
  return request<{ id: string; nr: string }>(`/api/offers`, { method: 'POST', body });
}
export async function getOffer(id: string) {
  return request<Record<string, unknown>>(`/api/offers/${id}`);
}
export async function patchOffer(id: string, patch: Record<string, unknown>) {
  return request<{ id: string; nr: string }>(`/api/offers/${id}`, { method: 'PATCH', body: patch });
}
export async function sendOffer(id: string) {
  return request<{ ok: boolean }>(`/api/offers/${id}/send`, { method: 'POST' });
}

// Domain: Team
export type Member = { id: string; name: string; email: string; orgRole: string; joinedAt: string };
export async function getMembers() {
  return request<{ members: Member[] }>(`/api/members`);
}
export type Invite = { token: string; email: string; orgId: string; orgRole: string; createdBy: string; createdAt: string; expiresAt: number; status: 'pending'|'accepted'|'expired' };
export async function getInvites() {
  return request<{ invites: Invite[] }>(`/api/invites`);
}
export async function createInvite(body: { email: string; orgRole: string; orgId?: string; createdBy?: string }) {
  return request<{ invite: Invite }>(`/api/invites`, { method: 'POST', body });
}
export async function getInvite(token: string) {
  return request<{ invite: Invite }>(`/api/invites/${token}`);
}
export async function acceptInvite(token: string) {
  return request<{ member: any }>(`/api/invites/${token}`, { method: 'POST' });
}

// Domain: Membership
export type MyMembershipResponse = { tenantId: string | null; role: string } | { error: string };
export async function getMyMembership() {
  return request<MyMembershipResponse>(`/api/membership/me`);
}

// Domain: Auth (mockable via MSW)
export type User = { id: string; name: string; email: string }
export type LoginResponse = { token: string };
export type RegisterResponse = { token: string };
export type MeResponse = { id: string; email: string; name?: string; isSuperAdmin?: boolean; tenantId: string | null; modules?: string[] };
export type GoogleLoginResponse = { token: string };

export async function login(body: { email: string; password: string }) {
  return request<LoginResponse>('/api/auth/login', { method: 'POST', body });
}
export async function register(body: { email: string; password: string; name?: string; inviteToken?: string }) {
  return request<RegisterResponse>('/api/auth/register', { method: 'POST', body });
}
export async function me() {
  return request<MeResponse>('/api/auth/me');
}
export async function logout() {
  return request<{ ok: true }>('/api/auth/logout', { method: 'POST' });
}
export async function googleLogin(body: { credential: string }) {
  return request<GoogleLoginResponse>('/api/auth/google', { method: 'POST', body });
}

// Modules & provisioning
export type ModuleItem = { id: string; slug: string; name: string; description?: string; icon?: string };
export type ModulesResponse = { modules: ModuleItem[] };
export type TenantModulesSetRequest = { modules: string[] };
export type TenantModulesSetResponse = { ok: true; modules: string[] };
export type ProvisionRequest = { modules: string[] };
export type ProvisionResponse = { jobId: string; tenantId: string };

// Tenants
export type TenantListItem = {
  id: string;
  name: string;
  status?: string;
  ownerEmail?: string | null;
  modulesCount?: number;
  jobsCount?: number;
  createdAt?: string;
  erpCompany?: string | null;
  latestJob?: { status: string; progress: number; updatedAt: string } | null;
};
export async function getTenants() {
  return request<{ tenants: TenantListItem[] }>(`/api/tenants`);
}

export async function getModules() {
  return request<ModulesResponse>('/api/modules');
}
export async function setTenantModules(body: TenantModulesSetRequest) {
  return request<TenantModulesSetResponse>('/api/tenant/modules', { method: 'POST', body });
}
export async function provision(body: ProvisionRequest) {
  return request<ProvisionResponse>('/api/provision', { method: 'POST', body });
}

// Utilities
export const api = {
  request,
  // Tenant context helpers
  setActiveTenantId,
  getActiveTenantId,
  // Auth
  login,
  register,
  me,
  logout,
  googleLogin,
  // Tenants
  getTenants,
  // Modules & provisioning
  getModules,
  setTenantModules,
  provision,
  // Projects
  getProjects,
  getProject,
  updateProject,
  addProjectMember,
  getProjectOverview,
  getProjectTasks,
  createProjectTask,
  // Finance
  getFinanceKpis,
  getUnpaidInvoices,
  // Offers
  getOffers,
  createOffer,
  getOffer,
  patchOffer,
  sendOffer,
  // Team
  getMembers,
  getInvites,
  createInvite,
  getInvite,
  acceptInvite,
  // Membership
  getMyMembership,
};

export default api;

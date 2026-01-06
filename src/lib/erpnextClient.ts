/**
 * ERPNext API Client for AuditERP
 * Integrates with Frappe/ERPNext REST API
 * Documentation: https://frappeframework.com/docs/user/en/api
 */

export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE';

export type ERPNextError = {
  status: number;
  message: string;
  exception?: string;
  exc_type?: string;
};

export type RequestOptions = {
  method?: HttpMethod;
  headers?: Record<string, string>;
  body?: unknown;
  signal?: AbortSignal;
};

const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  Accept: 'application/json',
};

// ERPNext API base URL
const baseURL = (process.env.NEXT_PUBLIC_ERPNEXT_API_URL || 'https://api.cberp.eu').replace(/\/$/, '');

// Auth token management
let AUTH_TOKEN: string | null = null;

export function setAuthToken(token: string | null) {
  AUTH_TOKEN = token;
  if (typeof window !== 'undefined') {
    try {
      if (token) {
        window.localStorage.setItem('erpnext_token', token);
      } else {
        window.localStorage.removeItem('erpnext_token');
      }
    } catch {}
  }
}

export function getAuthToken(): string | null {
  if (AUTH_TOKEN) return AUTH_TOKEN;
  if (typeof window !== 'undefined') {
    try {
      const token = window.localStorage.getItem('erpnext_token');
      if (token) {
        AUTH_TOKEN = token;
        return token;
      }
    } catch {}
  }
  return null;
}

async function handleResponse<T>(res: Response): Promise<T> {
  const contentType = res.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');
  
  if (!res.ok) {
    const errorData = isJson ? await res.json().catch(() => ({})) : await res.text();
    const err: ERPNextError = {
      status: res.status,
      message: (isJson && errorData?.message) || res.statusText || 'Request failed',
      exception: isJson ? errorData?.exception : undefined,
      exc_type: isJson ? errorData?.exc_type : undefined,
    };
    throw err;
  }

  const data = isJson ? await res.json() : await res.text();
  
  // ERPNext wraps responses in { data: ... } or { message: ... }
  if (isJson && data?.data !== undefined) {
    return data.data as T;
  }
  if (isJson && data?.message !== undefined) {
    return data.message as T;
  }
  
  return data as T;
}

export async function request<T = unknown>(path: string, opts: RequestOptions = {}): Promise<T> {
  const { method = 'GET', headers, body, signal } = opts;
  const url = `${baseURL}${path}`;
  
  const init: RequestInit = {
    method,
    headers: { ...DEFAULT_HEADERS, ...(headers || {}) },
    signal,
    credentials: 'include',
  };

  // Add authorization header
  const token = getAuthToken();
  if (token) {
    (init.headers as Record<string, string>)['Authorization'] = `token ${token}`;
  }

  if (body !== undefined) {
    init.body = typeof body === 'string' ? body : JSON.stringify(body);
  }

  const res = await fetch(url, init);
  return handleResponse<T>(res);
}

// ============================================================================
// AUTH API
// ============================================================================

export type LoginResponse = {
  message: string;
  home_page: string;
  full_name: string;
};

export type UserInfo = {
  name: string;
  email: string;
  full_name: string;
  user_image?: string;
  roles: string[];
};

export async function login(credentials: { usr: string; pwd: string }) {
  const response = await request<LoginResponse>('/api/method/login', {
    method: 'POST',
    body: credentials,
  });
  
  // ERPNext uses cookies for auth, but we can also extract session
  return response;
}

export async function logout() {
  return request('/api/method/logout', { method: 'POST' });
}

export async function getCurrentUser() {
  return request<UserInfo>('/api/method/frappe.auth.get_logged_user');
}

// ============================================================================
// DOCTYPE API (Generic CRUD for any DocType)
// ============================================================================

export async function getDocList<T = any>(doctype: string, filters?: Record<string, any>, fields?: string[]) {
  const params = new URLSearchParams();
  params.append('doctype', doctype);
  
  if (filters) {
    params.append('filters', JSON.stringify(filters));
  }
  if (fields) {
    params.append('fields', JSON.stringify(fields));
  }

  return request<T[]>(`/api/resource/${doctype}?${params.toString()}`);
}

export async function getDoc<T = any>(doctype: string, name: string) {
  return request<T>(`/api/resource/${doctype}/${name}`);
}

export async function createDoc<T = any>(doctype: string, data: Record<string, any>) {
  return request<T>(`/api/resource/${doctype}`, {
    method: 'POST',
    body: { data },
  });
}

export async function updateDoc<T = any>(doctype: string, name: string, data: Record<string, any>) {
  return request<T>(`/api/resource/${doctype}/${name}`, {
    method: 'PUT',
    body: data,
  });
}

export async function deleteDoc(doctype: string, name: string) {
  return request(`/api/resource/${doctype}/${name}`, {
    method: 'DELETE',
  });
}

// ============================================================================
// AUDIT-SPECIFIC API
// ============================================================================

export type AuditProject = {
  name: string;
  project_name: string;
  client: string;
  status: 'Open' | 'In Progress' | 'Completed' | 'Cancelled';
  start_date: string;
  end_date?: string;
  audit_type: string;
  assigned_to?: string;
  progress?: number;
};

export type AuditFinding = {
  name: string;
  finding_title: string;
  project: string;
  severity: 'Low' | 'Medium' | 'High' | 'Critical';
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  description: string;
  recommendation?: string;
  assigned_to?: string;
};

export type AuditReport = {
  name: string;
  report_title: string;
  project: string;
  report_date: string;
  status: 'Draft' | 'Under Review' | 'Approved' | 'Published';
  summary?: string;
};

// Audit Projects
export async function getAuditProjects(filters?: Record<string, any>) {
  return getDocList<AuditProject>('Audit Project', filters);
}

export async function getAuditProject(name: string) {
  return getDoc<AuditProject>('Audit Project', name);
}

export async function createAuditProject(data: Partial<AuditProject>) {
  return createDoc<AuditProject>('Audit Project', data);
}

export async function updateAuditProject(name: string, data: Partial<AuditProject>) {
  return updateDoc<AuditProject>('Audit Project', name, data);
}

// Audit Findings
export async function getAuditFindings(projectName?: string) {
  const filters = projectName ? { project: projectName } : undefined;
  return getDocList<AuditFinding>('Audit Finding', filters);
}

export async function createAuditFinding(data: Partial<AuditFinding>) {
  return createDoc<AuditFinding>('Audit Finding', data);
}

// Audit Reports
export async function getAuditReports(projectName?: string) {
  const filters = projectName ? { project: projectName } : undefined;
  return getDocList<AuditReport>('Audit Report', filters);
}

export async function createAuditReport(data: Partial<AuditReport>) {
  return createDoc<AuditReport>('Audit Report', data);
}

// ============================================================================
// DASHBOARD KPIs
// ============================================================================

export type DashboardKPIs = {
  total_projects: number;
  active_projects: number;
  total_findings: number;
  critical_findings: number;
  reports_pending: number;
};

export async function getDashboardKPIs() {
  // This would be a custom Frappe method you'd create in ERPNext
  return request<DashboardKPIs>('/api/method/auditerp.api.get_dashboard_kpis');
}

// ============================================================================
// EXPORT
// ============================================================================

export const erpnext = {
  // Auth
  login,
  logout,
  getCurrentUser,
  setAuthToken,
  getAuthToken,
  
  // Generic DocType operations
  getDocList,
  getDoc,
  createDoc,
  updateDoc,
  deleteDoc,
  
  // Audit-specific
  getAuditProjects,
  getAuditProject,
  createAuditProject,
  updateAuditProject,
  getAuditFindings,
  createAuditFinding,
  getAuditReports,
  createAuditReport,
  getDashboardKPIs,
  
  // Low-level request
  request,
};

export default erpnext;

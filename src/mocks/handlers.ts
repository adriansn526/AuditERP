import { http, HttpResponse, delay } from 'msw';
// Inline projects mock to avoid importing server-only files into the browser bundle
type ProjectMember = { id: string; name: string; email: string };
type ProjectRec = {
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
  members: ProjectMember[];
  clientId?: string;
  clientName?: string;
};

// In-memory modules catalog & selection (MSW only)
const modulesCatalog: { id: string; slug: string; name: string; description?: string; icon?: string }[] = [
  { id: 'm1', slug: 'overview', name: 'Panou general', description: 'KPIs și sumar' },
  { id: 'm2', slug: 'projects', name: 'Proiecte', description: 'Planificare proiecte' },
  { id: 'm3', slug: 'offers', name: 'Oferte', description: 'Creare și trimitere oferte' },
  { id: 'm4', slug: 'documents', name: 'Documente', description: 'Fișiere și foldere' },
  { id: 'm5', slug: 'finance', name: 'Financiar', description: 'Facturi și KPI financiari' },
  { id: 'm6', slug: 'marketing', name: 'Marketing', description: 'Campanii și statistici' },
  { id: 'm7', slug: 'team', name: 'Echipă', description: 'Membri și invitații' },
];
let selectedModules: string[] = [];

const mockProjects: ProjectRec[] = [
  {
    id: 'p1',
    name: 'Halițere',
    status: 'Activ',
    type: 'General',
    progress: 12,
    startDate: new Date(Date.now() - 20 * 24 * 3600 * 1000).toISOString(),
    dueDate: new Date(Date.now() + 157 * 24 * 3600 * 1000).toISOString(),
    tasksCount: 1,
    filesCount: 0,
    daysRemaining: 157,
    color: '#2563eb',
    members: [
      { id: 'u1', name: 'Alex Pop', email: 'alex.pop@example.com' },
      { id: 'u2', name: 'Mara Ionescu', email: 'mara@example.com' },
    ],
    clientId: 'CL-001',
    clientName: 'ACME Construct SRL',
  },
  {
    id: 'p2',
    name: 'Hote pentru fete',
    status: 'Activ',
    type: 'General',
    progress: 0,
    startDate: new Date(Date.now() - 10 * 24 * 3600 * 1000).toISOString(),
    dueDate: new Date(Date.now() - 167 * 24 * 3600 * 1000).toISOString(),
    tasksCount: 0,
    filesCount: 0,
    daysRemaining: -167,
    color: '#7c3aed',
    members: [
      { id: 'u3', name: 'Radu Munteanu', email: 'radu@example.com' },
    ],
  },
  {
    id: 'p3',
    name: 'Renovare showroom',
    status: 'Pauză',
    type: 'Renovare',
    progress: 45,
    startDate: new Date(Date.now() - 35 * 24 * 3600 * 1000).toISOString(),
    dueDate: new Date(Date.now() + 45 * 24 * 3600 * 1000).toISOString(),
    tasksCount: 8,
    filesCount: 3,
    daysRemaining: 45,
    color: '#dc2626',
    members: [
      { id: 'u2', name: 'Mara Ionescu', email: 'mara@example.com' },
      { id: 'u4', name: 'Iulian Stan', email: 'iulian@example.com' },
    ],
    clientId: 'CL-002',
    clientName: 'IntraBuild Solutions SRL',
  },
  {
    id: 'p4',
    name: 'Design interior – sediu nou',
    status: 'Activ',
    type: 'Design',
    progress: 78,
    startDate: new Date(Date.now() - 60 * 24 * 3600 * 1000).toISOString(),
    dueDate: new Date(Date.now() + 10 * 24 * 3600 * 1000).toISOString(),
    tasksCount: 14,
    filesCount: 7,
    daysRemaining: 10,
    color: '#059669',
    members: [
      { id: 'u1', name: 'Alex Pop', email: 'alex.pop@example.com' },
      { id: 'u5', name: 'Cristina Pavel', email: 'cristina@example.com' },
    ],
    clientId: 'CL-003',
    clientName: 'Alpha Beta Gamma SRL',
  },
];

// In-memory store for offers in dev (MSW only)
const offersDb: Record<string, any> = {};
let offersSeq = 4; // continue after seeded list OF-0001..0003

// Mock CRM clients
const clientsDb: Array<{ id: string; name: string; cui?: string }> = [
  { id: 'CL-001', name: 'ACME Construct SRL', cui: 'RO12345678' },
  { id: 'CL-002', name: 'IntraBuild Solutions SRL', cui: 'RO87654321' },
  { id: 'CL-003', name: 'Alpha Beta Gamma SRL', cui: 'RO55533322' },
];

// In-memory tasks per project (MSW only)
const tasksDb: Record<string, Array<{ id: string; title: string; assignee?: string; status: string; dueDate?: string }>> = {};

// In-memory documents per project (folder tree + files)
type DocFolder = { id: string; name: string; parentId?: string | null };
type DocFile = { id: string; name: string; folderId?: string | null; size?: number; type?: string; uploadedAt: string };
const documentsDb: Record<string, { folders: DocFolder[]; files: DocFile[] }> = {};

// In-memory RFQs per project
type Rfq = { id: string; title: string; status: 'draft' | 'sent' | 'received' | 'awarded' | 'cancelled'; createdAt: string; dueDate?: string };
const rfqDb: Record<string, Rfq[]> = {};

// In-memory org data for Team page (MSW only)
type OrgRole = 'SUPER_ADMIN' | 'ADMIN' | 'MANAGER' | 'MEMBER' | 'VIEWER';
type Invite = {
  token: string;
  email: string;
  orgId: string;
  orgRole: OrgRole;
  createdBy: string;
  createdAt: string;
  expiresAt: number; // epoch ms
  status: 'pending' | 'accepted' | 'expired';
};
type Member = {
  id: string;
  name: string;
  email: string;
  orgRole: OrgRole;
  joinedAt: string;
};

const membersDb: Member[] = [
  { id: 'u1', name: 'Alex Pop', email: 'alex.pop@example.com', orgRole: 'SUPER_ADMIN', joinedAt: new Date(Date.now() - 60*24*3600*1000).toISOString() },
  { id: 'u2', name: 'Mara Ionescu', email: 'mara@example.com', orgRole: 'MANAGER', joinedAt: new Date(Date.now() - 41*24*3600*1000).toISOString() },
  { id: 'u3', name: 'Radu Munteanu', email: 'radu@example.com', orgRole: 'MEMBER', joinedAt: new Date(Date.now() - 9*24*3600*1000).toISOString() },
];
let invitesDb: Invite[] = [
  {
    token: 'demo-token-1',
    email: 'new.person@example.com',
    orgId: 'org-demo-1',
    orgRole: 'VIEWER',
    createdBy: 'u1',
    createdAt: new Date(Date.now() - 2*24*3600*1000).toISOString(),
    expiresAt: Date.now() + 5*24*3600*1000,
    status: 'pending',
  },
];

// In-memory users and sessions for Auth (MSW only)
type UserRec = { id: string; name: string; email: string };
const usersDb: UserRec[] = [
  { id: 'u1', name: 'Alex Pop', email: 'alex.pop@example.com' },
  { id: 'u2', name: 'Mara Ionescu', email: 'mara@example.com' },
];
const sessions: Record<string, string> = {};

// Same-origin example endpoints. Later, ERP provider can fetch these paths
// and MSW will serve responses in dev.
export const handlers = [
  // Auth (mock): in-memory users + sessions
  http.post('/api/auth/login', async ({ request }: any) => {
    await delay(120);
    const { email, password } = await request.json().catch(() => ({}));
    if (!email || !password) return HttpResponse.json({ error: 'invalid_body' }, { status: 400 });
    const user = usersDb.find(u => u.email.toLowerCase() === String(email).toLowerCase());
    if (!user) return HttpResponse.json({ error: 'invalid_credentials' }, { status: 401 });
    if (String(password).length < 4) return HttpResponse.json({ error: 'invalid_credentials' }, { status: 401 });
    const token = 'mock_' + user.id + '_' + Date.now().toString(36);
    sessions[token] = user.id;
    return HttpResponse.json({ user: { id: user.id, name: user.name, email: user.email }, token });
  }),
  // Google OAuth mock: accept a credential and return a session token
  http.post('/api/auth/google', async ({ request }: any) => {
    await delay(120);
    const { credential } = await request.json().catch(() => ({}));
    if (!credential) return HttpResponse.json({ error: 'invalid_body' }, { status: 400 });
    // For mock purposes, map any credential to a deterministic demo user
    const email = 'google.user@example.com';
    let user = usersDb.find(u => u.email === email);
    if (!user) {
      user = { id: 'ug_' + Math.random().toString(36).slice(2, 8), name: 'Google User', email };
      usersDb.push(user);
    }
    const token = 'mock_' + user.id + '_' + Date.now().toString(36);
    sessions[token] = user.id;
    return HttpResponse.json({ user, token }, { status: 200 });
  }),

  // Modules catalog & selection (MSW only)
  http.get('/api/modules', async () => {
    await delay(100);
    return HttpResponse.json({ modules: modulesCatalog });
  }),

  http.post('/api/tenant/modules', async ({ request }: any) => {
    await delay(150);
    const body = await request.json().catch(() => ({}));
    const mods = Array.isArray(body?.modules) ? body.modules.map((x: any) => String(x)) : [];
    selectedModules = mods;
    return HttpResponse.json({ ok: true, modules: selectedModules });
  }),

  // Provision endpoint (simulate ERPNext setup)
  http.post('/api/provision', async ({ request }: any) => {
    await delay(400);
    // accept body { modules: string[] }
    return HttpResponse.json({ ok: true });
  }),
  http.post('/api/auth/register', async ({ request }: any) => {
    await delay(150);
    const { name, email, password } = await request.json().catch(() => ({}));
    if (!name || !email || !password) return HttpResponse.json({ error: 'invalid_body' }, { status: 400 });
    if (usersDb.some(u => u.email.toLowerCase() === String(email).toLowerCase())) {
      return HttpResponse.json({ error: 'email_exists' }, { status: 409 });
    }
    const id = 'u_' + Math.random().toString(36).slice(2, 8);
    const user = { id, name, email };
    usersDb.push({ ...user });
    const token = 'mock_' + id + '_' + Date.now().toString(36);
    sessions[token] = id;
    return HttpResponse.json({ user, token }, { status: 201 });
  }),
  http.get('/api/auth/me', async ({ request }: any) => {
    await delay(80);
    const auth = request.headers.get('authorization') || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    const uid = sessions[token];
    const user = usersDb.find(u => u.id === uid);
    if (!user) return HttpResponse.json({ error: 'unauthorized' }, { status: 401 });
    // Flatten response for MeResponse compatibility
    return HttpResponse.json({ id: user.id, email: user.email, name: user.name, tenantId: 't_demo', modules: selectedModules });
  }),
  http.post('/api/auth/logout', async ({ request }: any) => {
    await delay(60);
    const auth = request.headers.get('authorization') || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
    if (token && sessions[token]) delete sessions[token];
    return HttpResponse.json({ ok: true });
  }),

  http.get('/api/marketing/stats', async ({ request }: { request: Request }) => {
    const url = new URL(request.url);
    const range = (url.searchParams.get('range') || '30d') as '7d' | '30d' | '90d' | '180d';
    const factor = range === '7d' ? 0.25 : range === '30d' ? 1 : range === '90d' ? 3 : 5;
    await delay(200);
    return HttpResponse.json({
      clicks: Math.round(4800 * factor),
      impressions: Math.round(120000 * factor),
      ctr: +(100 * (Math.round(4800 * factor) / Math.max(1, Math.round(120000 * factor)))).toFixed(2),
      spend: +(3456.78 * factor).toFixed(2),
      conversions: Math.round(120 * factor),
      revenue: +(3456.78 * factor * 4.2).toFixed(2),
    });
  }),

  // CRM: clients search
  http.get('/api/crm/clients', async ({ request }: any) => {
    await delay(100);
    const url = new URL(request.url);
    const q = (url.searchParams.get('q') || '').toLowerCase();
    const data = clientsDb.filter(c => !q || c.name.toLowerCase().includes(q) || (c.cui || '').toLowerCase().includes(q));
    return HttpResponse.json({ data });
  }),

  

  // Services
  http.get('/api/services', async () => {
    await delay(120);
    return HttpResponse.json({
      data: [
        { code: 'SVC-001', name: 'Montaj fereastră', price: '300.00 RON', unit: 'lucrare' },
        { code: 'SVC-002', name: 'Consultanță tehnică', price: '150.00 RON', unit: 'ora' },
        { code: 'SVC-003', name: 'Mentenanță lunară', price: '500.00 RON', unit: 'abonament' },
      ],
    });
  }),

  http.get('/api/marketing/campaigns', async () => {
    await delay(200);
    return HttpResponse.json({
      data: [
        { id: 'C-001', platform: 'Google Ads', name: 'Construcții Rezidențiale - București', status: 'active', clicks: 1200, impressions: 54000, ctr: 2.22, spend: 1640 },
        { id: 'C-002', platform: 'Facebook', name: 'Renovări Apartamente - Video', status: 'active', clicks: 820, impressions: 31000, ctr: 2.65, spend: 980 },
        { id: 'C-003', platform: 'LinkedIn', name: 'Proiecte Comerciale B2B', status: 'paused', clicks: 210, impressions: 5400, ctr: 3.89, spend: 760 },
        { id: 'C-004', platform: 'Instagram', name: 'Inspirație Design Interior', status: 'active', clicks: 560, impressions: 19400, ctr: 2.88, spend: 540 },
      ],
    });
  }),

  // Offers
  http.get('/api/offers', async () => {
    await delay(150);
    return HttpResponse.json({
      data: [
        { nr: 'OF-0001', client: 'ACME SRL', total: 12450, currency: 'RON', status: 'Trimisă' },
        { nr: 'OF-0002', client: 'TermoTemp SRL', total: 7980, currency: 'RON', status: 'În lucru' },
        { nr: 'OF-0003', client: 'SOTEC GRUP SRL', total: 23200, currency: 'RON', status: 'Acceptată' },
      ],
    });
  }),

  http.post('/api/offers', async ({ request }: { request: Request }) => {
    await delay(120);
    const body = await request.json().catch(() => ({}));
    const id = `draft-${Date.now()}`;
    const nr = `OF-${String(offersSeq++).padStart(4, '0')}`;
    offersDb[id] = { id, nr, status: 'draft', ...body };
    return HttpResponse.json({ id, nr });
  }),

  http.get('/api/offers/:id', async ({ params }: any) => {
    await delay(80);
    const id = params.id as string;
    const rec = offersDb[id];
    if (!rec) return HttpResponse.json({ error: 'Not found' }, { status: 404 });
    return HttpResponse.json(rec);
  }),

  http.patch('/api/offers/:id', async ({ request, params }: any) => {
    await delay(120);
    const id = params.id as string;
    const patch = await request.json().catch(() => ({}));
    if (!offersDb[id]) return HttpResponse.json({ error: 'Not found' }, { status: 404 });
    offersDb[id] = { ...offersDb[id], ...patch };
    return HttpResponse.json({ id, nr: offersDb[id].nr });
  }),

  http.post('/api/offers/:id/send', async ({ params }: any) => {
    await delay(200);
    const id = params.id as string;
    if (!offersDb[id]) return HttpResponse.json({ error: 'Not found' }, { status: 404 });
    offersDb[id].status = 'sent';
    return HttpResponse.json({ ok: true });
  }),

  // Projects (return same schema as our Next API: { projects })
  http.get('/api/projects', async () => {
    await delay(120);
    return HttpResponse.json({ projects: mockProjects });
  }),

  // Single project
  http.get('/api/projects/:id', async ({ params }: any) => {
    await delay(100);
    const id = params.id as string;
    const project = mockProjects.find((p) => p.id === id);
    if (!project) return HttpResponse.json({ error: 'not_found' }, { status: 404 });
    return HttpResponse.json({ project });
  }),

  // Add member to a project
  http.post('/api/projects/:id/members', async ({ params, request }: any) => {
    await delay(120);
    const id = params.id as string;
    const body = await request.json().catch(() => ({} as any));
    const { name, email } = body || {};
    const project = mockProjects.find((p) => p.id === id);
    if (!project) return HttpResponse.json({ error: 'not_found' }, { status: 404 });
    if (!name || !email) return HttpResponse.json({ error: 'invalid_body' }, { status: 400 });
    const newMember: ProjectMember = { id: 'm_' + Math.random().toString(36).slice(2, 10), name, email };
    project.members = [...project.members, newMember];
    return HttpResponse.json({ member: newMember }, { status: 201 });
  }),

  // Update project (e.g., attach client)
  http.patch('/api/projects/:id', async ({ params, request }: any) => {
    await delay(120);
    const id = params.id as string;
    const project = mockProjects.find((p) => p.id === id);
    if (!project) return HttpResponse.json({ error: 'not_found' }, { status: 404 });
    const patch = await request.json().catch(() => ({}));
    Object.assign(project, patch);
    return HttpResponse.json({ project });
  }),

  // Project overview (KPIs and milestones)
  http.get('/api/projects/:id/overview', async ({ params }: any) => {
    await delay(100);
    const id = params.id as string;
    const project = mockProjects.find((p) => p.id === id);
    if (!project) return HttpResponse.json({ error: 'not_found' }, { status: 404 });
    const kpis = {
      budget: 125000,
      costToDate: 48200,
      tasksOpen: 7,
      dueInDays: project.daysRemaining ?? 30,
    };
    const milestones = [
      { id: 'm1', name: 'Proiectare', date: new Date(Date.now() - 20*24*3600*1000).toISOString(), status: 'done' },
      { id: 'm2', name: 'Aprovizionare', date: new Date(Date.now() - 5*24*3600*1000).toISOString(), status: 'done' },
      { id: 'm3', name: 'Montaj', date: new Date(Date.now() + 20*24*3600*1000).toISOString(), status: 'planned' },
      { id: 'm4', name: 'Recepție', date: new Date(Date.now() + 50*24*3600*1000).toISOString(), status: 'planned' },
    ];
    return HttpResponse.json({ kpis, milestones });
  }),

  // Project tasks minimal store per project in-memory
  http.get('/api/projects/:id/tasks', async ({ params }: any) => {
    await delay(100);
    const id = params.id as string;
    const seeded = tasksDb[id] || (tasksDb[id] = [
      { id: 't1', title: 'Planifică livrare materiale', assignee: 'Alex Pop', status: 'open', dueDate: new Date(Date.now()+5*24*3600*1000).toISOString() },
      { id: 't2', title: 'Instalare faza 1', assignee: 'Mara Ionescu', status: 'in_progress', dueDate: new Date(Date.now()+12*24*3600*1000).toISOString() },
    ]);
    return HttpResponse.json({ tasks: seeded });
  }),
  http.post('/api/projects/:id/tasks', async ({ params, request }: any) => {
    await delay(120);
    const id = params.id as string;
    const body = await request.json().catch(() => ({}));
    if (!tasksDb[id]) tasksDb[id] = [];
    const task = { id: 't_' + Math.random().toString(36).slice(2, 8), status: 'open', ...body };
    tasksDb[id].push(task);
    return HttpResponse.json({ task }, { status: 201 });
  }),

  // Documents: list and create (folder/file)
  http.get('/api/projects/:id/documents', async ({ params }: any) => {
    await delay(100);
    const id = params.id as string;
    if (!documentsDb[id]) {
      documentsDb[id] = {
        folders: [
          { id: 'root', name: 'Rădăcină', parentId: null },
          { id: 'planse', name: 'Planșe', parentId: 'root' },
          { id: 'contracte', name: 'Contracte', parentId: 'root' },
        ],
        files: [
          { id: 'f1', name: 'Plan general.pdf', folderId: 'planse', size: 2400000, type: 'application/pdf', uploadedAt: new Date().toISOString() },
        ],
      };
    }
    return HttpResponse.json(documentsDb[id]);
  }),
  http.post('/api/projects/:id/documents/folders', async ({ params, request }: any) => {
    await delay(120);
    const id = params.id as string;
    const body = await request.json().catch(() => ({}));
    const name = body?.name;
    const parentId = body?.parentId ?? 'root';
    if (!name) return HttpResponse.json({ error: 'invalid_body' }, { status: 400 });
    if (!documentsDb[id]) documentsDb[id] = { folders: [{ id: 'root', name: 'Rădăcină', parentId: null }], files: [] };
    const folder: DocFolder = { id: 'fd_' + Math.random().toString(36).slice(2, 8), name, parentId };
    documentsDb[id].folders.push(folder);
    return HttpResponse.json({ folder }, { status: 201 });
  }),
  http.post('/api/projects/:id/documents/files', async ({ params, request }: any) => {
    await delay(150);
    const id = params.id as string;
    // For mock, accept JSON with name, size, type, folderId
    const body = await request.json().catch(() => ({}));
    const { name, size = 0, type = 'application/octet-stream', folderId = 'root' } = body || {};
    if (!name) return HttpResponse.json({ error: 'invalid_body' }, { status: 400 });
    if (!documentsDb[id]) documentsDb[id] = { folders: [{ id: 'root', name: 'Rădăcină', parentId: null }], files: [] };
    const file: DocFile = { id: 'fl_' + Math.random().toString(36).slice(2, 8), name, folderId, size, type, uploadedAt: new Date().toISOString() };
    documentsDb[id].files.push(file);
    return HttpResponse.json({ file }, { status: 201 });
  }),

  // RFQs: list and create
  http.get('/api/projects/:id/rfqs', async ({ params }: any) => {
    await delay(100);
    const id = params.id as string;
    if (!rfqDb[id]) {
      rfqDb[id] = [
        { id: 'rfq1', title: 'Materiale montaj faza 1', status: 'draft', createdAt: new Date().toISOString(), dueDate: new Date(Date.now() + 7*24*3600*1000).toISOString() },
      ];
    }
    return HttpResponse.json({ rfqs: rfqDb[id] });
  }),
  http.post('/api/projects/:id/rfqs', async ({ params, request }: any) => {
    await delay(120);
    const id = params.id as string;
    const body = await request.json().catch(() => ({}));
    const title = body?.title;
    if (!title) return HttpResponse.json({ error: 'invalid_body' }, { status: 400 });
    if (!rfqDb[id]) rfqDb[id] = [];
    const rfq: Rfq = { id: 'rfq_' + Math.random().toString(36).slice(2, 8), title, status: 'draft', createdAt: new Date().toISOString(), dueDate: body?.dueDate };
    rfqDb[id].unshift(rfq);
    return HttpResponse.json({ rfq }, { status: 201 });
  }),

  // Team: Members list (match Next API: { members })
  http.get('/api/members', async () => {
    await delay(100);
    return HttpResponse.json({ members: membersDb });
  }),

  // Team: Invites list (match Next API: { invites })
  http.get('/api/invites', async () => {
    await delay(100);
    return HttpResponse.json({ invites: invitesDb });
  }),

  // Team: Create invite (match Next API: { invite }, 201)
  http.post('/api/invites', async ({ request }: { request: Request }) => {
    await delay(120);
    const body = await request.json().catch(() => ({} as any));
    const { email, orgId = 'org-demo-1', orgRole, createdBy = 'u1' } = body || {};
    if (!email || !orgRole) {
      return HttpResponse.json({ error: 'invalid_body' }, { status: 400 });
    }
    const token = Math.random().toString(36).slice(2) + Date.now().toString(36);
    const invite: Invite = {
      token,
      email,
      orgId,
      orgRole,
      createdBy,
      createdAt: new Date().toISOString(),
      expiresAt: Date.now() + 7 * 24 * 3600 * 1000,
      status: 'pending',
    };
    invitesDb = [invite, ...invitesDb];
    return HttpResponse.json({ invite }, { status: 201 });
  }),

  // Invite token: fetch details used by /invite/[token] page
  http.get('/api/invites/:token', async ({ params }: any) => {
    await delay(120);
    const token = params.token as string;
    const inv = invitesDb.find((i) => i.token === token);
    if (!inv) return HttpResponse.json({ error: 'not_found' }, { status: 404 });
    if (inv.expiresAt < Date.now()) return HttpResponse.json({ error: 'expired' }, { status: 410 });
    return HttpResponse.json({ invite: inv });
  }),

  // Invite token: accept invite and return created/updated member
  http.post('/api/invites/:token', async ({ params }: any) => {
    await delay(150);
    const token = params.token as string;
    const idx = invitesDb.findIndex((i) => i.token === token);
    if (idx === -1) return HttpResponse.json({ error: 'not_found' }, { status: 404 });
    const inv = invitesDb[idx];
    if (inv.expiresAt < Date.now()) return HttpResponse.json({ error: 'expired' }, { status: 410 });

    // create minimal member compatible with invite page expectations
    const member = {
      id: 'm_' + Math.random().toString(36).slice(2, 10),
      email: inv.email,
      name: inv.email.split('@')[0],
      orgId: inv.orgId,
      orgRole: inv.orgRole,
      projectIds: [] as string[],
      projectRoles: {} as Record<string, string>,
    };

    // Mark invite used
    invitesDb.splice(idx, 1);
    return HttpResponse.json({ member });
  }),

  // Products
  http.get('/api/products', async () => {
    await delay(150);
    return HttpResponse.json({
      data: [
        { sku: 'ITC-001', name: 'Ciment 40kg', price: '32.50 RON', stock: 120 },
        { sku: 'ITC-002', name: 'Nisip 1mc', price: '90.00 RON', stock: 25 },
        { sku: 'ITC-003', name: 'Fier Beton 12mm', price: '14.00 RON/m', stock: 600 },
      ],
    });
  }),

  // WordPress-like Products Archive (mock of /api/wordpress/products)
  // Shape approximates WP REST posts with _embedded and meta/acf-like fields
  http.get('/api/wordpress/products', async ({ request }: { request: Request }) => {
    await delay(160);
    const url = new URL(request.url);
    const search = (url.searchParams.get('search') || '').toLowerCase();
    const perPage = parseInt(url.searchParams.get('per_page') || '12', 10);
    const page = parseInt(url.searchParams.get('page') || '1', 10);
    const category = (url.searchParams.get('category') || '').toLowerCase();
    const brand = (url.searchParams.get('brand') || '').toLowerCase();
    const priceMin = parseFloat(url.searchParams.get('price_min') || '0');
    const priceMax = parseFloat(url.searchParams.get('price_max') || '999999');

    const all = [
      {
        id: 101,
        slug: 'ciment-portland-40kg',
        title: { rendered: 'Ciment Portland 40kg' },
        excerpt: { rendered: 'Ciment de înaltă calitate pentru structuri rezistente.' },
        featured_media_url: 'https://images.unsplash.com/photo-1581093588401-16eccea1e6eb?q=80&w=800&auto=format&fit=crop',
        meta: { price: 32.5, brand: 'AdePlast', category: 'materiale' },
      },
      {
        id: 102,
        slug: 'adeziv-placi-ceramice-flex',
        title: { rendered: 'Adeziv plăci ceramice FLEX' },
        excerpt: { rendered: 'Adeziv flexibil pentru gresie și faianță, interior/exterior.' },
        featured_media_url: 'https://images.unsplash.com/photo-1611756464823-c039d82407f8?q=80&w=800&auto=format&fit=crop',
        meta: { price: 48.9, brand: 'Ceresit', category: 'finisaje' },
      },
      {
        id: 103,
        slug: 'polistiren-expanded-10cm',
        title: { rendered: 'Polistiren Expandat 10cm EPS80' },
        excerpt: { rendered: 'Plăci termoizolante EPS80 pentru fațade eficiente energetic.' },
        featured_media_url: 'https://images.unsplash.com/photo-1573883431450-6effd45d65e1?q=80&w=800&auto=format&fit=crop',
        meta: { price: 29.0, brand: 'Austrotherm', category: 'izolatii' },
      },
      {
        id: 104,
        slug: 'vopsea-lavabila-interior-premium',
        title: { rendered: 'Vopsea lavabilă interior PREMIUM' },
        excerpt: { rendered: 'Acoperire excelentă, rezistență la frecare, alb intens.' },
        featured_media_url: 'https://images.unsplash.com/photo-1507652955-f3dcef5a3be1?q=80&w=800&auto=format&fit=crop',
        meta: { price: 85.0, brand: 'Kober', category: 'finisaje' },
      },
      {
        id: 105,
        slug: 'caramida-porotherm-30',
        title: { rendered: 'Cărămidă Porotherm 30' },
        excerpt: { rendered: 'Bloc ceramic termoizolant pentru zidărie portantă.' },
        featured_media_url: 'https://images.unsplash.com/photo-1591453089816-2de2f61fafa0?q=80&w=800&auto=format&fit=crop',
        meta: { price: 9.5, brand: 'Wienerberger', category: 'structura' },
      },
      {
        id: 106,
        slug: 'tencuiala-decorativa-siliconica',
        title: { rendered: 'Tencuială decorativă siliconică 25kg' },
        excerpt: { rendered: 'Permeabilitate ridicată la vapori, rezistență UV.' },
        featured_media_url: 'https://images.unsplash.com/photo-1601655781321-0fe14a87d1f0?q=80&w=800&auto=format&fit=crop',
        meta: { price: 120.0, brand: 'Baumit', category: 'finisaje' },
      },
    ];

    let filtered = all.filter((p) => {
      const name = p.title.rendered.toLowerCase();
      const cat = (p.meta?.category || '').toLowerCase();
      const br = (p.meta?.brand || '').toLowerCase();
      const price = Number(p.meta?.price || 0);
      return (
        (!search || name.includes(search)) &&
        (!category || cat === category) &&
        (!brand || br === brand) &&
        price >= priceMin && price <= priceMax
      );
    });

    const total = filtered.length;
    const start = (page - 1) * perPage;
    const end = start + perPage;
    const pageItems = filtered.slice(start, end);

    // Mimic WP _embedded media presence
    const result = pageItems.map((p) => ({
      ...p,
      _embedded: {
        'wp:featuredmedia': [
          {
            source_url: p.featured_media_url,
          },
        ],
      },
    }));

    // Return as a plain array like WP would
    return HttpResponse.json(result, {
      headers: {
        'X-WP-Total': String(total),
        'X-WP-TotalPages': String(Math.ceil(total / perPage)),
      },
    });
  }),

  // Finance KPIs
  http.get('/api/finance/kpis', async ({ request }: { request: Request }) => {
    await delay(120);
    const url = new URL(request.url);
    const range = url.searchParams.get('range') || 'curent';
    return HttpResponse.json({
      sales: range === 'curent' ? '83 427 Lei' : '42 110 Lei',
      receivables: '41 200 Lei',
      unpaidTotal: '83 427 Lei',
      cash: null,
    });
  }),

  // Finance unpaid invoices
  http.get('/api/finance/unpaid', async () => {
    await delay(150);
    return HttpResponse.json({
      data: [
        { no: 'INV-01216', client: 'MANFEST SRL', total: '10.400 RON', due: 'de 19z', link: '#' },
        { no: 'OMD-0012', client: 'TENVITER IMARASEL', total: '8.000 RON', due: 'de 12z', link: '#' },
        { no: 'OMD-0184', client: 'SWISS AVANMET', total: '6.100 RON', due: 'de 7z', link: '#' },
      ],
    });
  }),

  // Finance activity
  http.get('/api/finance/activity', async () => {
    await delay(100);
    return HttpResponse.json({
      data: [
        { type: 'Emitere Factură', ref: 'OMD01216', at: 'azi, 09:21' },
        { type: 'Încasare', ref: 'OP 10210', at: 'ieri, 15:09' },
        { type: 'Notificare client', ref: 'OMD01205', at: 'ieri, 09:25' },
      ],
    });
  }),

  // Finance top lists
  http.get('/api/finance/top-clients', async () => {
    await delay(80);
    return HttpResponse.json({
      data: [
        { name: 'ACME Construct', value: '34.120 RON' },
        { name: 'Delta Install', value: '21.840 RON' },
        { name: 'TermoGlass', value: '18.920 RON' },
      ],
    });
  }),
  http.get('/api/finance/top-products', async () => {
    await delay(80);
    return HttpResponse.json({
      data: [
        { name: 'Fereastră PVC 76mm', value: '12.430 RON' },
        { name: 'Ușă termoizolantă', value: '9.870 RON' },
        { name: 'Montaj premium', value: '7.120 RON' },
      ],
    });
  }),
];

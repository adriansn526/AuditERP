'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import api, { type Member as ApiMember, type Invite as ApiInvite } from '@/lib/apiClient';
 
// MSW is initialized globally via MswInit in layout; no extra handling needed here

type Status = 'Activ' | 'Pauză' | 'Arhivat' | 'Necunoscut';

type ProjectMember = { id: string; name?: string; email: string };
interface Project {
  id: string;
  name: string;
  status: Status;
  type: 'General' | 'Renovare' | 'Instalații' | 'Design';
  progress: number;
  startDate?: string;
  dueDate?: string;
  tasksCount: number;
  filesCount: number;
  daysRemaining?: number;
  color?: string;
  members?: ProjectMember[];
  clientId?: string;
  clientName?: string;
}

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const id = (params?.id || '') as string;
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [tab, setTab] = useState<'overview' | 'tasks' | 'docs' | 'rfq'>('overview');

  // overview data
  const [kpis, setKpis] = useState<{ budget?: number; costToDate?: number; tasksOpen?: number; dueInDays?: number } | null>(null);
  const [milestones, setMilestones] = useState<Array<{ id: string; name: string; date: string; status: string }>>([]);

  // tasks data
  const [tasks, setTasks] = useState<Array<{ id: string; title: string; assignee?: string; status: string; dueDate?: string }>>([]);
  const [taskTitle, setTaskTitle] = useState('');

  // documents data
  const [docs, setDocs] = useState<{
    folders: Array<{ id: string; name: string; parentId?: string | null }>;
    files: Array<{ id: string; name: string; folderId?: string | null; size?: number; type?: string; uploadedAt: string }>;
  } | null>(null);
  const [newFolderName, setNewFolderName] = useState('');
  const [newFileName, setNewFileName] = useState('');

  // rfq data
  const [rfqs, setRfqs] = useState<Array<{ id: string; title: string; status: string; createdAt: string; dueDate?: string }>>([]);
  const [rfqTitle, setRfqTitle] = useState('');
  const [rfqDue, setRfqDue] = useState('');

  // add-member modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [teamMembers, setTeamMembers] = useState<Array<{ id: string; name?: string; email: string }>>([]);
  const [invites, setInvites] = useState<Array<{ id: string; name?: string; email: string }>>([]);
  const [selectedPersonId, setSelectedPersonId] = useState('');
  const [loadingPeople, setLoadingPeople] = useState(false);

  // client search
  const [clientQ, setClientQ] = useState('');
  const [clientList, setClientList] = useState<{ id: string; name: string }[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    let active = true;
    if (!id) return () => { active = false };
    setLoading(true);
    api.getProject(id)
      .then((data) => {
        if (!active) return;
        setProject(data.project as unknown as Project);
        setErr(null);
      })
      .catch((e) => {
        if (!active) return;
        setErr(e.message || 'Eroare');
      })
      .finally(() => active && setLoading(false));
    return () => { active = false };
  }, [id]);

  // load tab data
  useEffect(() => {
    let active = true;
    if (!project) return;
    if (tab === 'overview') {
      api.getProjectOverview(project.id).then((data) => {
        if (!active) return;
        setKpis(data.kpis || null);
        setMilestones(data.milestones || []);
      });
    } else if (tab === 'tasks') {
      api.getProjectTasks(project.id).then((data) => {
        if (!active) return;
        setTasks(data.tasks || []);
      });
    } else if (tab === 'docs') {
      api.request<{ folders: Array<{ id: string; name: string; parentId?: string | null }>; files: Array<{ id: string; name: string; folderId?: string | null; size?: number; type?: string; uploadedAt: string }> }>(`/api/projects/${project.id}/documents`).then((data) => {
        if (!active) return;
        setDocs(data || null);
      });
    } else if (tab === 'rfq') {
      api.request<{ rfqs: Array<{ id: string; title: string; status: string; createdAt: string; dueDate?: string }> }>(`/api/projects/${project.id}/rfqs`).then((data) => {
        if (!active) return;
        setRfqs(data.rfqs || []);
      });
    }
    return () => { active = false };
  }, [tab, project]);

  const stats = useMemo(() => {
    const p = project;
    if (!p) return { tasks: 0, files: 0 };
    return { tasks: p.tasksCount, files: p.filesCount };
  }, [project]);

  function initials(name?: string, email?: string) {
    const src = (name && name.trim()) || (email || '').split('@')[0];
    const parts = src.split(/\s|\.|_/).filter(Boolean);
    const letters = (parts[0]?.[0] || '') + (parts[1]?.[0] || '');
    return letters.toUpperCase() || (email ? email[0].toUpperCase() : '?');
  }

  function colorFor(text: string) {
    let h = 0;
    for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
    const hue = h % 360;
    return `hsl(${hue} 70% 45%)`;
  }

  async function openAddMemberModal() {
    setIsModalOpen(true);
    setSelectedPersonId('');
    setLoadingPeople(true);
    try {
      const [mData, iData] = await Promise.all([
        api.getMembers().catch(() => ({ members: [] as ApiMember[] })),
        api.getInvites().catch(() => ({ invites: [] as ApiInvite[] })),
      ]);
      setTeamMembers((mData.members || []).map((m) => ({ id: m.id, name: (m as any).name, email: m.email })));
      // invites in MSW have token/email; use token as id
      setInvites((iData.invites || [])
        .filter((v) => v.status === 'pending' || (v as any).status === 'sent')
        .map((v) => ({ id: (v as any).id || v.token, name: (v as any).name, email: v.email }))
      );
    } finally {
      setLoadingPeople(false);
    }
  }

  async function confirmAddMember() {
    if (!project || !selectedPersonId) return;
    const src = [...teamMembers, ...invites].find(p => p.id === selectedPersonId);
    if (!src) return;
    try {
      const data = await api.addProjectMember(project.id, { name: src.name || src.email, email: src.email });
      setProject({ ...project, members: [...(project.members || []), data.member] });
    } catch (e: any) {
      setErr(e?.message || 'Eroare');
      return;
    }
    setIsModalOpen(false);
    setSelectedPersonId('');
  }

  async function searchClients(q: string) {
    setClientQ(q);
    if (!q.trim()) { setClientList([]); return; }
    setSearching(true);
    try {
      const data = await api.request<{ data: Array<{ id?: string; cui?: string; name: string }> }>(`/api/crm/clients`, { query: { q } });
      const mapped = (data.data || []).map((c) => ({ id: c.id || c.cui || c.name, name: c.name }));
      setClientList(mapped);
    } finally { setSearching(false); }
  }

  async function attachClient(c: { id: string; name: string }) {
    if (!project) return;
    const data = await api.updateProject(project.id, { clientId: c.id, clientName: c.name }).catch(()=>null);
    if (data) setProject(data.project as Project);
  }

  if (loading) return <div className="p-6">Se încarcă proiectul…</div>;
  if (err) return <div className="p-6 text-red-600">{err}</div>;
  if (!project) return <div className="p-6">Proiect inexistent</div>;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs text-gray-700 font-medium">Proiect {project.type.toLowerCase()}</div>
          <h1 className="text-2xl font-semibold text-gray-900 flex items-center gap-2">
            {project.name}
            {project.color && <span className="inline-block w-2 h-2 rounded-full" style={{ backgroundColor: project.color }} />}
          </h1>
          {project.clientName ? (
            <div className="text-sm text-gray-700 mt-1">Client: <span className="font-medium">{project.clientName}</span></div>
          ) : (
            <div className="text-sm text-gray-700 mt-1">Client: <span className="italic">neatasat</span></div>
          )}
        </div>
        <Link href="/dashboard/projects" className="px-3 py-2 rounded border text-sm">Înapoi</Link>
      </div>

      {/* Sub-nav tabs */}
      <div className="sticky top-0 bg-white/70 backdrop-blur supports-[backdrop-filter]:bg-white/60 z-10">
        <div className="border-b flex gap-4 px-1">
          {[
            { key: 'overview', label: 'Prezentare' },
            { key: 'tasks', label: 'Sarcini' },
            { key: 'docs', label: 'Documente' },
            { key: 'rfq', label: 'Achiziții' },
          ].map((t) => (
            <button key={t.key} onClick={() => setTab(t.key as any)} className={`py-2 px-3 -mb-px border-b-2 text-sm ${tab === t.key ? 'border-blue-600 text-blue-700' : 'border-transparent text-gray-700 hover:text-gray-900'}`}>{t.label}</button>
          ))}
        </div>
      </div>

      {tab === 'overview' && (
        <>
          {/* KPIs */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white border rounded-xl p-4 text-center">
              <div className="text-xs text-gray-700 font-medium">Progres</div>
              <div className="mt-2 text-2xl font-semibold">{project.progress}%</div>
            </div>
            <div className="bg-white border rounded-xl p-4 text-center">
              <div className="text-xs text-gray-700 font-medium">Sarcini deschise</div>
              <div className="mt-2 text-2xl font-semibold">{kpis?.tasksOpen ?? '-'}</div>
            </div>
            <div className="bg-white border rounded-xl p-4 text-center">
              <div className="text-xs text-gray-700 font-medium">Buget</div>
              <div className="mt-2 text-2xl font-semibold">{kpis ? new Intl.NumberFormat('ro-RO').format(kpis.budget || 0) : '-'} RON</div>
            </div>
            <div className="bg-white border rounded-xl p-4 text-center">
              <div className="text-xs text-gray-700 font-medium">Termen</div>
              <div className="mt-2 text-sm">{(kpis?.dueInDays ?? project.daysRemaining) ?? '-'} zile</div>
            </div>
          </div>

          {/* Milestones */}
          <div className="bg-white border rounded-xl p-4">
            <div className="text-lg font-semibold text-gray-900 mb-2">Milestones</div>
            <div className="divide-y">
              {milestones.map(m => (
                <div key={m.id} className="py-2 flex items-center justify-between">
                  <div className="text-sm text-gray-800">{m.name}</div>
                  <div className="text-xs text-gray-700">{new Date(m.date).toLocaleDateString('ro-RO')} · {m.status}</div>
                </div>
              ))}
              {milestones.length === 0 && (
                <div className="text-sm text-gray-700 py-4">Nu există milestones</div>
              )}
            </div>
          </div>
        </>
      )}

      {tab === 'docs' && (
        <>
          <div className="bg-white border rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div className="text-lg font-semibold text-gray-900">Documente</div>
            </div>
            <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="text-xs uppercase tracking-wide text-gray-700 mb-2">Foldere</div>
                <div className="divide-y border rounded-md">
                  {docs?.folders?.map(f => (
                    <div key={f.id} className="p-2 text-sm flex items-center justify-between">
                      <div>{f.name}{f.parentId ? '' : ' (rădăcină)'}</div>
                    </div>
                  ))}
                  {!docs?.folders?.length && <div className="p-2 text-sm text-gray-700">Nu există foldere</div>}
                </div>
                <div className="mt-2 flex gap-2">
                  <input value={newFolderName} onChange={(e)=>setNewFolderName(e.target.value)} placeholder="Nume folder" className="form-control flex-1" />
                  <button onClick={async ()=>{
                    if (!project || !newFolderName.trim()) return;
                    const data = await api.request<{ folder: { id: string; name: string; parentId?: string | null } }>(`/api/projects/${project.id}/documents/folders`, { method: 'POST', body: { name: newFolderName.trim(), parentId: 'root' } }).catch(()=>null);
                    if (data) { setDocs(prev => prev ? { ...prev, folders: [...prev.folders, data.folder] } : prev); setNewFolderName(''); }
                  }} className="px-3 py-2 rounded bg-blue-600 text-white text-sm">Adaugă folder</button>
                </div>
              </div>
              <div>
                <div className="text-xs uppercase tracking-wide text-gray-700 mb-2">Fișiere</div>
                <div className="divide-y border rounded-md">
                  {docs?.files?.map(file => (
                    <div key={file.id} className="p-2 text-sm flex items-center justify-between">
                      <div>{file.name}</div>
                      <div className="text-xs text-gray-700">{new Date(file.uploadedAt).toLocaleDateString('ro-RO')}</div>
                    </div>
                  ))}
                  {!docs?.files?.length && <div className="p-2 text-sm text-gray-700">Nu există fișiere</div>}
                </div>
                <div className="mt-2 flex gap-2">
                  <input value={newFileName} onChange={(e)=>setNewFileName(e.target.value)} placeholder="Nume fișier (mock)" className="form-control flex-1" />
                  <button onClick={async ()=>{
                    if (!project || !newFileName.trim()) return;
                    const data = await api.request<{ file: { id: string; name: string; folderId?: string | null; size?: number; type?: string; uploadedAt: string } }>(`/api/projects/${project.id}/documents/files`, { method: 'POST', body: { name: newFileName.trim(), folderId: 'root', size: 1024, type: 'text/plain' } }).catch(()=>null);
                    if (data) { setDocs(prev => prev ? { ...prev, files: [data.file, ...prev.files] } : prev); setNewFileName(''); }
                  }} className="px-3 py-2 rounded bg-blue-600 text-white text-sm">Încarcă (mock)</button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {tab === 'rfq' && (
        <>
          <div className="bg-white border rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div className="text-lg font-semibold text-gray-900">Achiziții · RFQ</div>
            </div>
            <div className="mt-3 space-y-2">
              {rfqs.map(r => (
                <div key={r.id} className="p-2 border rounded flex items-center justify-between">
                  <div className="text-sm text-gray-800">
                    <div className="font-medium">{r.title}</div>
                    <div className="text-gray-700 text-xs">{r.status} · {new Date(r.createdAt).toLocaleDateString('ro-RO')}{r.dueDate ? ` · Due ${new Date(r.dueDate).toLocaleDateString('ro-RO')}` : ''}</div>
                  </div>
                  <span className="text-[10px] px-2 py-1 rounded bg-slate-100">{r.status}</span>
                </div>
              ))}
              {rfqs.length === 0 && (
                <div className="text-sm text-gray-700">Nu există RFQ-uri</div>
              )}
            </div>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-2">
              <input value={rfqTitle} onChange={(e)=>setRfqTitle(e.target.value)} placeholder="Titlu RFQ" className="form-control" />
              <input value={rfqDue} onChange={(e)=>setRfqDue(e.target.value)} placeholder="Termen (YYYY-MM-DD)" className="form-control" />
              <button onClick={async ()=>{
                if (!project || !rfqTitle.trim()) return;
                const due = rfqDue && /\d{4}-\d{2}-\d{2}/.test(rfqDue) ? new Date(rfqDue + 'T00:00:00Z').toISOString() : undefined;
                const data = await api.request<{ rfq: { id: string; title: string; status: string; createdAt: string; dueDate?: string } }>(`/api/projects/${project.id}/rfqs`, { method: 'POST', body: { title: rfqTitle.trim(), dueDate: due } }).catch(()=>null);
                if (data) { setRfqs(prev => [data.rfq, ...prev]); setRfqTitle(''); setRfqDue(''); }
              }} className="px-3 py-2 rounded bg-blue-600 text-white text-sm">Creează RFQ</button>
            </div>
          </div>
        </>
      )}

      {tab === 'tasks' && (
        <>
          <div className="bg-white border rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div className="text-lg font-semibold text-gray-900">Sarcini</div>
            </div>
            <div className="mt-3 space-y-2">
              {tasks.map(t => (
                <div key={t.id} className="p-2 border rounded flex items-center justify-between">
                  <div className="text-sm text-gray-800">
                    <div className="font-medium">{t.title}</div>
                    <div className="text-gray-700 text-xs">{t.assignee || 'Nealocat'} · {t.status}{t.dueDate ? ` · ${new Date(t.dueDate).toLocaleDateString('ro-RO')}` : ''}</div>
                  </div>
                  <span className="text-[10px] px-2 py-1 rounded bg-slate-100">{t.status}</span>
                </div>
              ))}
              {tasks.length === 0 && (
                <div className="text-sm text-gray-700">Nu există sarcini</div>
              )}
            </div>
            <div className="mt-4 flex gap-2">
              <input value={taskTitle} onChange={(e)=>setTaskTitle(e.target.value)} placeholder="Titlu sarcină" className="form-control flex-1" />
              <button onClick={async ()=>{
                if (!project || !taskTitle.trim()) return;
                const data = await api.createProjectTask(project.id, { title: taskTitle.trim() } as any).catch(()=>null);
                if (data) { setTasks(prev => [data.task, ...prev]); setTaskTitle(''); }
              }} className="px-3 py-2 rounded bg-blue-600 text-white text-sm">Adaugă</button>
            </div>
          </div>
        </>
      )}

      {/* Members */}
      <div className="bg-white border rounded-xl p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Membri proiect</h2>
          <button onClick={openAddMemberModal} className="px-3 py-2 rounded bg-blue-600 text-white text-sm">Adaugă membru</button>
        </div>
        <div className="mt-3 flex -space-x-2">
          {(project.members || []).map((m) => (
            <div key={m.id} className="w-8 h-8 rounded-full border-2 border-white grid place-items-center text-xs font-semibold text-white" style={{ backgroundColor: colorFor(m.email || m.name || m.id) }} title={m.name || m.email}>
              {initials(m.name, m.email)}
            </div>
          ))}
          {(!project.members || project.members.length === 0) && (
            <div className="text-sm text-gray-700">Fără membri</div>
          )}
        </div>
      </div>

      {/* Attach client */}
      <div className="bg-white border rounded-xl p-4">
        <h2 className="text-lg font-semibold text-gray-900">Client CRM</h2>
        <div className="mt-2 flex flex-col sm:flex-row gap-2">
          <input value={clientQ} onChange={(e)=>searchClients(e.target.value)} placeholder="Caută client (nume, CUI)" className="form-control flex-1" />
        </div>
        {searching && <div className="text-sm text-gray-700 mt-2">Se caută…</div>}
        {!!clientList.length && (
          <div className="mt-3 divide-y border rounded-md">
            {clientList.map((c) => (
              <div key={c.id} className="p-2 flex items-center justify-between">
                <div className="text-sm text-gray-800">{c.name}</div>
                <button onClick={() => attachClient(c)} className="px-2 py-1 rounded border text-sm">Atașează</button>
              </div>
            ))}
          </div>
        )}
        {project.clientName && (
          <div className="mt-3 text-sm text-gray-700">Client atașat: <span className="font-medium">{project.clientName}</span></div>
        )}
      </div>
      {/* Add Member Modal */}
      <AddMemberModal
        open={isModalOpen}
        onClose={() => { setIsModalOpen(false); setSelectedPersonId(''); }}
        teamMembers={teamMembers}
        invites={invites}
        selectedPersonId={selectedPersonId}
        setSelectedPersonId={setSelectedPersonId}
        loadingPeople={loadingPeople}
        onConfirm={confirmAddMember}
        initials={initials}
        colorFor={colorFor}
      />
    </div>
  );
}

// Modal rendering
// Append modal at end of component file to avoid cluttering main JSX
export function AddMemberModal({
  open,
  onClose,
  teamMembers,
  invites,
  selectedPersonId,
  setSelectedPersonId,
  loadingPeople,
  onConfirm,
  initials,
  colorFor,
}: {
  open: boolean;
  onClose: () => void;
  teamMembers: { id: string; name?: string; email: string }[];
  invites: { id: string; name?: string; email: string }[];
  selectedPersonId: string;
  setSelectedPersonId: (id: string) => void;
  loadingPeople: boolean;
  onConfirm: () => void;
  initials: (n?: string, e?: string) => string;
  colorFor: (t: string) => string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute inset-0 grid place-items-center p-4">
        <div className="w-full max-w-lg bg-white rounded-xl shadow-xl border">
          <div className="p-4 border-b flex items-center justify-between">
            <div className="font-semibold">Adaugă membru în proiect</div>
            <button className="text-sm text-gray-500" onClick={onClose}>Închide</button>
          </div>
          <div className="p-4 max-h-[60vh] overflow-auto space-y-4">
            {loadingPeople ? (
              <div className="text-sm text-gray-500">Se încarcă membri și invitații…</div>
            ) : (
              <>
                <div>
                  <div className="text-xs uppercase tracking-wide text-gray-500 mb-2">Membri existenți</div>
                  <div className="divide-y border rounded-md">
                    {teamMembers.length === 0 && (
                      <div className="p-2 text-sm text-gray-500">Nu există membri în echipă.</div>
                    )}
                    {teamMembers.map((m) => (
                      <label key={m.id} className="p-2 flex items-center gap-3 cursor-pointer">
                        <input type="radio" name="person" value={m.id} checked={selectedPersonId === m.id} onChange={() => setSelectedPersonId(m.id)} />
                        <div className="w-6 h-6 rounded-full grid place-items-center text-[10px] font-semibold text-white" style={{ backgroundColor: colorFor(m.email || m.name || m.id) }}>{initials(m.name, m.email)}</div>
                        <div className="text-sm">{m.name || m.email} <span className="text-gray-500">{m.name ? `· ${m.email}` : ''}</span></div>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wide text-gray-500 mb-2">Invitații (neacceptate încă)</div>
                  <div className="divide-y border rounded-md">
                    {invites.length === 0 && (
                      <div className="p-2 text-sm text-gray-500">Nu există invitații în așteptare.</div>
                    )}
                    {invites.map((v) => (
                      <label key={v.id} className="p-2 flex items-center gap-3 cursor-pointer">
                        <input type="radio" name="person" value={v.id} checked={selectedPersonId === v.id} onChange={() => setSelectedPersonId(v.id)} />
                        <div className="w-6 h-6 rounded-full grid place-items-center text-[10px] font-semibold text-white" style={{ backgroundColor: colorFor(v.email || v.name || v.id) }}>{initials(v.name, v.email)}</div>
                        <div className="text-sm">{v.name || v.email} <span className="text-gray-500">{v.name ? `· ${v.email}` : ''}</span></div>
                      </label>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
          <div className="p-4 border-t flex items-center justify-end gap-2">
            <button className="px-3 py-2 rounded border text-sm" onClick={onClose}>Anulează</button>
            <button className="px-3 py-2 rounded bg-blue-600 text-white text-sm disabled:opacity-50" disabled={!selectedPersonId || loadingPeople} onClick={onConfirm}>Confirmă</button>
          </div>
        </div>
      </div>
    </div>
  );
}

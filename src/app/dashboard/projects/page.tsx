'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import api, { type Project as ApiProject, type Member as ApiMember, type Invite as ApiInvite } from '@/lib/apiClient';

type Status = 'Activ' | 'Pauză' | 'Arhivat' | 'Necunoscut';

interface Project {
  id: string;
  name: string;
  status: Status;
  type: 'General' | 'Renovare' | 'Instalații' | 'Design';
  progress: number; // 0..100
  startDate?: string; // ISO
  dueDate?: string; // ISO
  tasksCount: number;
  filesCount: number;
  daysRemaining?: number; // negative for overdue
  color?: string;
  members?: { id: string; name?: string; email: string }[];
  clientId?: string;
  clientName?: string;
}

// Inline SVG icons (Font Awesome-like, using currentColor)
function EyeIcon({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 576 512" className={className} xmlns="http://www.w3.org/2000/svg">
      <path fill="currentColor" d="M572.52 241.4C518.9 135.5 407.6 64 288 64S57.1 135.5 3.48 241.4a48.21 48.21 0 0 0 0 29.2C57.1 376.5 168.4 448 288 448s230.9-71.5 284.52-177.4a48.21 48.21 0 0 0 0-29.2zM288 400c-97 0-189.6-53.5-238.8-144C98.4 165.5 191 112 288 112s189.6 53.5 238.8 144C477.6 346.5 385 400 288 400zm0-224a80 80 0 1 0 80 80 80.09 80.09 0 0 0-80-80z"/>
    </svg>
  );
}

function EditIcon({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 512 512" className={className} xmlns="http://www.w3.org/2000/svg">
      <path fill="currentColor" d="M362.7 19.3c25-25 65.5-25 90.5 0l39.5 39.5c25 25 25 65.5 0 90.5L207 435.1c-9 9-20.4 15.3-32.9 18l-86.1 19.1c-16.2 3.6-31.2-11.5-27.6-27.6l19.1-86.1c2.7-12.4 9-23.9 18-32.9L362.7 19.3zM124.1 339.3L96 432l92.7-28.1 256-256L380.1 83.3l-256 256z"/>
    </svg>
  );
}

function UserPlusIcon({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 640 512" className={className} xmlns="http://www.w3.org/2000/svg">
      <path fill="currentColor" d="M96 128a128 128 0 1 1 256 0A128 128 0 1 1 96 128zM0 482.3C0 383.8 79.8 304 178.3 304h91.4C368.2 304 448 383.8 448 482.3c0 16.4-13.3 29.7-29.7 29.7H29.7C13.3 512 0 498.7 0 482.3zM504 312v-64h-64c-13.3 0-24-10.7-24-24s10.7-24 24-24h64v-64c0-13.3 10.7-24 24-24s24 10.7 24 24v64h64c13.3 0 24 10.7 24 24s-10.7 24-24 24h-64v64c0 13.3-10.7 24-24 24s-24-10.7-24-24z"/>
    </svg>
  );
}

function ExportIcon({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 512 512" className={className} xmlns="http://www.w3.org/2000/svg">
      <path fill="currentColor" d="M288 24c0-13.3-10.7-24-24-24s-24 10.7-24 24v216l-73-73c-9.4-9.4-24.6-9.4-33.9 0s-9.4 24.6 0 33.9l112 112c9.4 9.4 24.6 9.4 33.9 0l112-112c9.4-9.4 9.4-24.6 0-33.9s-24.6-9.4-33.9 0l-73 73V24zM64 352c-35.3 0-64 28.7-64 64v32c0 35.3 28.7 64 64 64h384c35.3 0 64-28.7 64-64v-32c0-35.3-28.7-64-64-64H352v48h96c8.8 0 16 7.2 16 16v32c0 8.8-7.2 16-16 16H64c-8.8 0-16-7.2-16-16v-32c0-8.8 7.2-16 16-16h96V352H64z"/>
    </svg>
  );
}

function ArchiveIcon({ className = '' }: { className?: string }) {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 512 512" className={className} xmlns="http://www.w3.org/2000/svg">
      <path fill="currentColor" d="M64 32h384c17.7 0 32 14.3 32 32v64c0 17.7-14.3 32-32 32v224c0 35.3-28.7 64-64 64H128c-35.3 0-64-28.7-64-64V160c-17.7 0-32-14.3-32-32V64c0-17.7 14.3-32 32-32zM96 96v32h320V96H96zm64 128c0-8.8 7.2-16 16-16h160c8.8 0 16 7.2 16 16s-7.2 16-16 16H176c-8.8 0-16-7.2-16-16z"/>
    </svg>
  );
}

export default function ProjectsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [projects, setProjects] = useState<Project[]>([]);
  // preview modal
  const [previewId, setPreviewId] = useState<string | null>(null);
  // add-member modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalProjectId, setModalProjectId] = useState<string | null>(null);
  const [teamMembers, setTeamMembers] = useState<Array<{ id: string; name?: string; email: string }>>([]);
  const [invites, setInvites] = useState<Array<{ id: string; name?: string; email: string }>>([]);
  const [selectedPersonId, setSelectedPersonId] = useState<string>('');
  const [loadingPeople, setLoadingPeople] = useState(false);

  // UI state
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<'Toate' | Status>('Toate');
  const [type, setType] = useState<'Toate' | Project['type']>('Toate');
  const [sort, setSort] = useState<'Dată Început' | 'Dată Limită' | 'Progres' | 'Nume'>('Dată Început');
  const [view, setView] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.getProjects()
      .then((data) => { if (active) setProjects((data?.projects as ApiProject[]) || []); })
      .finally(() => active && setLoading(false));
    return () => { active = false };
  }, []);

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

  async function openAddMemberModal(projectId: string) {
    setModalProjectId(projectId);
    setIsModalOpen(true);
    setSelectedPersonId('');
    setLoadingPeople(true);
    try {
      const [mData, iData] = await Promise.all([
        api.getMembers().catch(() => ({ members: [] as ApiMember[] })),
        api.getInvites().catch(() => ({ invites: [] as ApiInvite[] })),
      ]);
      setTeamMembers((mData.members || []).map((m) => ({ id: m.id, name: (m as any).name, email: m.email })));
      // Invites din MSW au token/email; folosim token ca id pentru selecție
      setInvites((iData.invites || [])
        .filter((v) => v.status === 'pending' || (v as any).status === 'sent')
        .map((v) => ({ id: (v as any).id || v.token, name: (v as any).name, email: v.email }))
      );
    } finally {
      setLoadingPeople(false);
    }
  }

  async function confirmAddMember() {
    if (!modalProjectId || !selectedPersonId) return;
    const src = [...teamMembers, ...invites].find(p => p.id === selectedPersonId);
    if (!src) return;
    try {
      const data = await api.addProjectMember(modalProjectId, { name: src.name || src.email, email: src.email });
      setProjects(prev => prev.map(p => p.id === modalProjectId ? { ...p, members: [...(p.members || []), data.member] } : p));
    } catch {
      // noop: optionally show toast
    }
    setIsModalOpen(false);
    setModalProjectId(null);
    setSelectedPersonId('');
  }

  const filtered = useMemo(() => {
    let list = projects.slice();
    if (q.trim()) {
      const needle = q.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(needle));
    }
    if (status !== 'Toate') list = list.filter(p => p.status === status);
    if (type !== 'Toate') list = list.filter(p => p.type === type);

    list.sort((a, b) => {
      switch (sort) {
        case 'Progres': return (b.progress ?? 0) - (a.progress ?? 0);
        case 'Nume': return a.name.localeCompare(b.name);
        case 'Dată Limită': return (new Date(a.dueDate || 0).getTime()) - (new Date(b.dueDate || 0).getTime());
        default:
        case 'Dată Început': return (new Date(a.startDate || 0).getTime()) - (new Date(b.startDate || 0).getTime());
      }
    });
    return list;
  }, [projects, q, status, type, sort]);

  const stats = useMemo(() => {
    const total = projects.length;
    const avg = total ? Math.round(projects.reduce((s, p) => s + (p.progress || 0), 0) / total) : 0;
    const nearDue = projects.filter(p => (p.daysRemaining ?? 9999) <= 7 && (p.daysRemaining ?? 9999) >= 0).length;
    const byStatus = projects.reduce<Record<Status, number>>((acc, p) => { acc[p.status] = (acc[p.status] || 0) + 1; return acc; }, { Activ: 0, Pauză: 0, Arhivat: 0, Necunoscut: 0 });
    return { total, avg, nearDue, byStatus };
  }, [projects]);

  function statusDot(c: Status) {
    const map: Record<Status, string> = { Activ: 'bg-green-500', Pauză: 'bg-yellow-500', Arhivat: 'bg-gray-400', Necunoscut: 'bg-slate-300' };
    return <span className={`inline-block w-2 h-2 rounded-full mr-2 ${map[c]}`} />
  }

  function daysBadge(p: Project) {
    if (p.daysRemaining == null) return null;
    const overdue = p.daysRemaining < 0;
    return (
      <span className={`text-xs px-2 py-0.5 rounded-full ${overdue ? 'bg-rose-100 text-rose-700' : 'bg-slate-100 text-slate-700'}`}>
        {overdue ? `${p.daysRemaining} zile întârziere` : `${p.daysRemaining} zile rămase`}
      </span>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border rounded-xl p-4">
          <div className="text-sm text-gray-600">Total Proiecte</div>
          <div className="text-3xl font-semibold mt-2">{stats.total}</div>
        </div>
        <div className="bg-white border rounded-xl p-4">
          <div className="text-sm text-gray-600">Progres Mediu</div>
          <div className="mt-2">
            <div className="w-16 h-16 rounded-full bg-slate-100 grid place-items-center text-sm font-semibold text-slate-700">{stats.avg}%</div>
          </div>
        </div>
        <div className="bg-white border rounded-xl p-4">
          <div className="text-sm text-gray-600">Aproape de Termen</div>
          <div className="text-3xl font-semibold mt-2">{stats.nearDue}</div>
        </div>
        <div className="bg-white border rounded-xl p-4">
          <div className="text-sm text-gray-600">Proiecte după Status</div>
          <div className="mt-2 text-sm text-gray-700 flex items-center gap-3">
            <span>{statusDot('Necunoscut')}Necunoscut {stats.byStatus.Necunoscut}</span>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white border rounded-xl p-3 flex flex-col md:flex-row gap-3 items-center">
        <div className="flex-1 w-full">
          <input placeholder="Caută proiecte..." value={q} onChange={e => setQ(e.target.value)} className="form-control w-full" />
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">Status:</label>
          <select value={status} onChange={e => setStatus(e.target.value as any)} className="form-control">
            {['Toate','Activ','Pauză','Arhivat','Necunoscut'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">Tip:</label>
          <select value={type} onChange={e => setType(e.target.value as any)} className="form-control">
            {['Toate','General','Renovare','Instalații','Design'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-sm text-gray-600">Sortare:</label>
          <select value={sort} onChange={e => setSort(e.target.value as any)} className="form-control">
            {['Dată Început','Dată Limită','Progres','Nume'].map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setView('list')} className={`px-2 py-1 rounded border text-sm ${view==='list' ? 'bg-slate-100' : ''}`}>Listă</button>
          <button onClick={() => setView('grid')} className={`px-2 py-1 rounded border text-sm ${view==='grid' ? 'bg-slate-100' : ''}`}>Grid</button>
        </div>
      </div>

      {/* Content */}
      {view === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(p => (
            <div
              key={p.id}
              className="relative bg-white border rounded-2xl p-4 cursor-pointer hover:shadow-sm transition group"
              role="button"
              tabIndex={0}
              onClick={() => router.push(`/dashboard/projects/${p.id}`)}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); router.push(`/dashboard/projects/${p.id}`); } }}
            >
              {/* header */}
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs text-gray-500">Proiect {p.type.toLowerCase()}</div>
                  <div className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                    {p.name}
                    {p.color && <span className="inline-block w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />}
                  </div>
                </div>
                <div className="text-xs">
                  <span className={`px-2 py-0.5 rounded-full ${p.status==='Activ' ? 'bg-emerald-100 text-emerald-700' : p.status==='Pauză' ? 'bg-amber-100 text-amber-700' : p.status==='Arhivat' ? 'bg-slate-200 text-slate-700' : 'bg-slate-100 text-slate-700'}`}>{p.status}</span>
                </div>
              </div>

              {/* actions */}
              <div className="mt-3 flex items-center gap-3 text-slate-600">
                <button onClick={(e) => { e.stopPropagation(); setPreviewId(p.id); }} className="hover:text-slate-900" title="Previzualizează" aria-label="Previzualizează">
                  <EyeIcon className="w-5 h-5" />
                </button>
                <Link href={`/dashboard/projects/${p.id}`} onClick={(e) => e.stopPropagation()} className="hover:text-slate-900" title="Deschide proiect" aria-label="Deschide proiect">
                  <EditIcon className="w-5 h-5" />
                </Link>
                <button onClick={(e) => { e.stopPropagation(); openAddMemberModal(p.id); }} className="hover:text-slate-900" title="Adaugă membri" aria-label="Adaugă membri">
                  <UserPlusIcon className="w-5 h-5" />
                </button>
                <button onClick={(e) => e.stopPropagation()} className="hover:text-slate-900" title="Export" aria-label="Export">
                  <ExportIcon className="w-5 h-5" />
                </button>
                <button onClick={(e) => e.stopPropagation()} className="hover:text-slate-900" title="Arhivează" aria-label="Arhivează">
                  <ArchiveIcon className="w-5 h-5" />
                </button>
              </div>

              {/* progress */}
              <div className="mt-4">
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-2 bg-blue-600" style={{ width: `${Math.min(100, Math.max(0, p.progress || 0))}%` }} />
                </div>
                <div className="mt-2 text-sm text-gray-600">{p.progress}%</div>
              </div>

              {/* footer */}
              <div className="mt-4 grid grid-cols-3 text-center text-xs text-gray-600">
                <div><div className="font-semibold">{p.tasksCount}</div><div>Sarcini</div></div>
                <div><div className="font-semibold">{p.filesCount}</div><div>Fișiere</div></div>
                <div className="flex items-center justify-center">{daysBadge(p)}</div>
              </div>

              {/* members avatars */}
              <div className="mt-4 flex -space-x-2 items-center">
                {(p.members || []).slice(0, 5).map((m) => (
                  <div key={m.id} className="w-6 h-6 rounded-full border-2 border-white grid place-items-center text-[10px] font-semibold text-white" style={{ backgroundColor: colorFor(m.email || m.name || m.id) }} title={m.name || m.email}>
                    {initials(m.name, m.email)}
                  </div>
                ))}
                {((p.members || []).length > 5) && (
                  <div className="w-6 h-6 rounded-full border-2 border-white bg-slate-200 grid place-items-center text-[10px] text-slate-700">+{(p.members || []).length - 5}</div>
                )}
              </div>

              {/* inline form removed in favor of modal */}
            </div>
          ))}
          {!loading && filtered.length === 0 && (
            <div className="col-span-full text-center text-sm text-gray-500 py-12">Nu s-au găsit proiecte</div>
          )}
        </div>
      ) : (
        <div className="bg-white border rounded-xl">
          <div className="divide-y">
            {filtered.map(p => (
              <div key={p.id} className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-2 h-10 rounded-full" style={{ backgroundColor: p.color || '#e5e7eb' }} />
                  <div>
                    <div className="text-sm text-gray-500">{p.type}</div>
                    <div className="text-lg font-medium text-gray-900">{p.name}</div>
                  </div>
                </div>
                <div className="flex items-center gap-6 text-sm text-gray-600">
                  <div className="flex items-center gap-2">{statusDot(p.status)}{p.status}</div>
                  <div>{p.progress}%</div>
                  <div>{daysBadge(p)}</div>
                  <Link href={`/dashboard/projects/${p.id}`} className="px-2 py-1 rounded border">Deschide</Link>
                </div>
              </div>
            ))}
            {!loading && filtered.length === 0 && (
              <div className="p-8 text-center text-sm text-gray-500">Nu s-au găsit proiecte</div>
            )}
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40" onClick={() => { setIsModalOpen(false); setModalProjectId(null); setSelectedPersonId(''); }} />
          <div className="absolute inset-0 grid place-items-center p-4">
            <div className="w-full max-w-lg bg-white rounded-xl shadow-xl border">
              <div className="p-4 border-b flex items-center justify-between">
                <div className="font-semibold">Adaugă membru în proiect</div>
                <button className="text-sm text-gray-500" onClick={() => { setIsModalOpen(false); setModalProjectId(null); setSelectedPersonId(''); }}>Închide</button>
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
                <button className="px-3 py-2 rounded border text-sm" onClick={() => { setIsModalOpen(false); setModalProjectId(null); setSelectedPersonId(''); }}>Anulează</button>
                <button className="px-3 py-2 rounded bg-blue-600 text-white text-sm disabled:opacity-50" disabled={!selectedPersonId || loadingPeople} onClick={confirmAddMember}>Confirmă</button>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Preview Modal */}
      {previewId && (()=>{
        const p = projects.find(x=>x.id===previewId);
        if (!p) return null;
        return (
          <div className="fixed inset-0 z-50">
            <div className="absolute inset-0 bg-black/40" onClick={() => setPreviewId(null)} />
            <div className="absolute inset-0 grid place-items-center p-4">
              <div className="w-full max-w-xl bg-white rounded-2xl shadow-xl border overflow-hidden">
                <div className="p-4 border-b flex items-center justify-between">
                  <div className="font-semibold">Previzualizare proiect</div>
                  <button className="text-sm text-gray-500" onClick={() => setPreviewId(null)}>Închide</button>
                </div>
                <div className="p-4 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-xs text-gray-500">Proiect {p.type.toLowerCase()}</div>
                      <div className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                        {p.name}
                        {p.color && <span className="inline-block w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />}
                      </div>
                      <div className="text-sm text-gray-600 mt-1">Client: <span className="font-medium">{p.clientName || '—'}</span></div>
                    </div>
                    <div className="text-xs"><span className={`px-2 py-0.5 rounded-full ${p.status==='Activ' ? 'bg-emerald-100 text-emerald-700' : p.status==='Pauză' ? 'bg-amber-100 text-amber-700' : p.status==='Arhivat' ? 'bg-slate-200 text-slate-700' : 'bg-slate-100 text-slate-700'}`}>{p.status}</span></div>
                  </div>
                  <div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-2 bg-blue-600" style={{ width: `${Math.min(100, Math.max(0, p.progress || 0))}%` }} />
                    </div>
                    <div className="mt-2 text-sm text-gray-600">{p.progress}% · {daysBadge(p)}</div>
                  </div>
                  <div className="text-xs grid grid-cols-3 gap-2 text-center text-gray-600">
                    <div><div className="font-semibold">{p.tasksCount}</div><div>Sarcini</div></div>
                    <div><div className="font-semibold">{p.filesCount}</div><div>Fișiere</div></div>
                    <div className="flex items-center justify-center">{daysBadge(p)}</div>
                  </div>
                  <div className="flex -space-x-2 items-center">
                    {(p.members || []).slice(0, 8).map((m) => (
                      <div key={m.id} className="w-6 h-6 rounded-full border-2 border-white grid place-items-center text-[10px] font-semibold text-white" style={{ backgroundColor: colorFor(m.email || m.name || m.id) }} title={m.name || m.email}>
                        {initials(m.name, m.email)}
                      </div>
                    ))}
                    {((p.members || []).length === 0) && <div className="text-xs text-gray-500">Fără membri</div>}
                  </div>
                  <div className="pt-2 flex justify-end gap-2 border-t">
                    <button onClick={() => setPreviewId(null)} className="px-3 py-2 rounded border text-sm">Închide</button>
                    <Link href={`/dashboard/projects/${p.id}`} className="px-3 py-2 rounded bg-blue-600 text-white text-sm">Deschide proiect</Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

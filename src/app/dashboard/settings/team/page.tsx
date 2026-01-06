'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useAuth, mockLogin, logout } from '@/lib/auth/useAuth';
import type { OrgRole, ProjectRole } from '@/lib/auth/roles';

interface Member {
  id: string;
  email: string;
  name?: string;
  orgId: string;
  orgRole: OrgRole;
  projectIds: string[];
  projectRoles: Record<string, ProjectRole>;
}

interface InviteToken {
  token: string;
  email: string;
  orgId: string;
  orgRole: OrgRole;
  expiresAt: number;
  createdBy: string;
}

export default function TeamSettingsPage() {
  const { user } = useAuth();

  const [members, setMembers] = useState<Member[]>([]);
  const [invites, setInvites] = useState<InviteToken[]>([]);
  const [loading, setLoading] = useState(true);

  const [email, setEmail] = useState('');
  const [orgRole, setOrgRole] = useState<OrgRole>('VIEWER');
  const [submitting, setSubmitting] = useState(false);

  const roles: OrgRole[] = ['ADMIN','MANAGER','SALES','MARKETING','FINANCE','CONTENT_EDITOR','VIEWER'];

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      fetch('/api/members').then(r => r.json()),
      fetch('/api/invites').then(r => r.json()),
    ])
      .then(([m, i]) => {
        if (!active) return;
        setMembers(m.members || []);
        setInvites(i.invites || []);
      })
      .finally(() => active && setLoading(false));
    return () => { active = false };
  }, []);

  const resetForm = () => {
    setEmail('');
    setOrgRole('VIEWER');
  };

  async function onInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!email) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/invites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, orgRole }),
      });
      if (res.ok) {
        const data = await res.json();
        setInvites((prev) => [data.invite, ...prev]);
        resetForm();
      }
    } finally {
      setSubmitting(false);
    }
  }

  const sessionInfo = useMemo(() => (
    <div className="flex items-center justify-between bg-gray-50 border rounded p-3 text-sm">
      <div>
        <div className="text-gray-700">Session: {user ? user.email : 'anon'}</div>
        {user && (
          <div className="text-gray-500">Org: {user.orgId} • Role: {user.orgRole}</div>
        )}
      </div>
      <div className="flex gap-2">
        {!user ? (
          <button
            onClick={() => mockLogin({ id: 'u1', email: 'admin@demo.ro', orgId: 'org-demo-1', orgRole: 'ADMIN', projectIds: ['p1','p2'], projectRoles: { p1: 'PROJECT_ADMIN', p2: 'PROJECT_MEMBER' } })}
            className="px-3 py-1 rounded bg-blue-600 text-white"
          >Mock Login Admin</button>
        ) : (
          <button onClick={logout} className="px-3 py-1 rounded bg-gray-200 border">Logout</button>
        )}
      </div>
    </div>
  ), [user]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Team & Invites</h1>
        <p className="mt-1 text-sm text-gray-500">Gestionează membrii organizației și invitațiile. (mock data)</p>
      </div>

      {sessionInfo}

      {/* Invite form (org-level only; project assignment will be done in project pages) */}
      <div className="bg-white rounded shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Invită membru</h2>
        <form onSubmit={onInvite} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 form-control" placeholder="nume@exemplu.ro" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Rol organizație</label>
            <select value={orgRole} onChange={(e) => setOrgRole(e.target.value as OrgRole)} className="mt-1 form-control">
              {roles.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div className="md:col-span-2">
            <button type="submit" disabled={submitting} className="px-4 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-50">
              {submitting ? 'Se trimite...' : 'Trimite invitație'}
            </button>
          </div>
        </form>
      </div>

      {/* Members */}
      <div className="bg-white rounded shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Membri</h2>
          {loading && <span className="text-sm text-gray-500">Se încarcă...</span>}
        </div>
        <div className="divide-y">
          {members.map(m => (
            <div key={m.id} className="py-3 flex items-center justify-between">
              <div>
                <div className="font-medium text-gray-900">{m.name || m.email}</div>
                <div className="text-sm text-gray-500">{m.email} • {m.orgRole}</div>
                <div className="text-xs text-gray-500 mt-1">Proiecte: {m.projectIds.join(', ') || '—'}</div>
              </div>
              <button className="px-3 py-1 rounded border bg-white hover:bg-gray-50 text-sm">Schimbă rol</button>
            </div>
          ))}
          {members.length === 0 && !loading && (
            <div className="py-6 text-center text-sm text-gray-500">Niciun membru</div>
          )}
        </div>
      </div>

      {/* Invites */}
      <div className="bg-white rounded shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Invitații Trimise</h2>
          {loading && <span className="text-sm text-gray-500">Se încarcă...</span>}
        </div>
        <div className="divide-y">
          {invites.map(inv => (
            <div key={inv.token} className="py-3 flex items-center justify-between">
              <div>
                <div className="font-medium text-gray-900">{inv.email}</div>
                <div className="text-sm text-gray-500">Rol: {inv.orgRole} • Expiră: {new Date(inv.expiresAt).toLocaleString('ro-RO')}</div>
                <div className="text-xs text-gray-500 mt-1">Invitat ca: {inv.orgRole}</div>
              </div>
              <span className="text-xs text-gray-500">Token: {inv.token}</span>
            </div>
          ))}
          {invites.length === 0 && !loading && (
            <div className="py-6 text-center text-sm text-gray-500">Nicio invitație</div>
          )}
        </div>
      </div>
    </div>
  );
}

'use client';

import { useEffect, useMemo, useState } from 'react';

export type LeadStatus = 'new' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost';

export interface ContactLeadModalProps {
  open: boolean;
  lead: {
    id: number;
    name: string;
    company: string;
    email: string;
    phone: string;
    status: LeadStatus;
    value?: string;
    project?: string;
    source?: string;
    priority?: 'high' | 'medium' | 'low';
  } | null;
  onClose: () => void;
  onSave: (data: {
    status: LeadStatus;
    notes?: string;
    activity?: {
      type: 'call' | 'email' | 'sms';
      outcome?: string;
      when?: string; // ISO
      durationSec?: number;
    };
    followUp?: {
      when: string; // ISO
      channel: 'call' | 'email' | 'sms';
      reminder?: '10m' | '1h' | '1d';
    };
    changes?: Partial<{ name: string; company: string; email: string; phone: string; project?: string; value?: string; source?: string; priority?: 'high'|'medium'|'low' }>;
  }) => void;
  onStatusChange?: (status: LeadStatus) => void;
  onSendEmail?: (payload: { to: string; subject: string; body: string }) => void;
  onSendSms?: (payload: { to: string; message: string }) => void;
  initialTab?: 'call' | 'email' | 'sms' | 'log' | 'followup' | 'edit';
}

export default function ContactLeadModal({ open, lead, onClose, onSave, onStatusChange, onSendEmail, onSendSms, initialTab }: ContactLeadModalProps) {
  const [activeTab, setActiveTab] = useState<'call' | 'email' | 'sms' | 'log' | 'followup' | 'edit'>('call');
  const [status, setStatus] = useState<LeadStatus>('new');
  const [notes, setNotes] = useState('');

  // Call tab
  const [callOutcome, setCallOutcome] = useState<'no_answer' | 'left_message' | 'talked' | ''>('');
  const [callDuration, setCallDuration] = useState<number>(0);

  // Email tab
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');

  // SMS tab
  const [smsMessage, setSmsMessage] = useState('');

  // Follow-up
  const [followWhen, setFollowWhen] = useState('');
  const [followChannel, setFollowChannel] = useState<'call' | 'email' | 'sms'>('call');
  const [followReminder, setFollowReminder] = useState<'10m' | '1h' | '1d' | ''>('');

  // Edit tab state
  const [editName, setEditName] = useState('');
  const [editCompany, setEditCompany] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editProject, setEditProject] = useState('');
  const [editValue, setEditValue] = useState('');
  const [editPriority, setEditPriority] = useState<'high'|'medium'|'low'|' '>(' ');
  const [editSource, setEditSource] = useState('');
  const [errors, setErrors] = useState<{name?:string; email?:string; phone?:string}>({});

  useEffect(() => {
    if (open && lead) {
      setStatus(lead.status);
      setNotes('');
      setActiveTab(initialTab || (lead.phone ? 'call' : 'email'));
      setCallOutcome('');
      setCallDuration(0);
      setEmailSubject('');
      setEmailBody('');
      setSmsMessage('');
      setFollowWhen('');
      setFollowChannel('call');
      setFollowReminder('');

      // init edit fields
      setEditName(lead.name || '');
      setEditCompany(lead.company || '');
      setEditEmail(lead.email || '');
      setEditPhone(lead.phone || '');
      setEditProject(lead.project || '');
      setEditValue(lead.value || '');
      setEditPriority((lead.priority as any) || ' ');
      setEditSource(lead.source || '');
      setErrors({});
    }
  }, [open, lead, initialTab]);

  const statusOptions: { key: LeadStatus; label: string }[] = useMemo(() => ([
    { key: 'new', label: 'Nou' },
    { key: 'qualified', label: 'Calificat' },
    { key: 'proposal', label: 'Propunere' },
    { key: 'negotiation', label: 'Negociere' },
    { key: 'won', label: 'Câștigat' },
    { key: 'lost', label: 'Pierdut' },
  ]), []);

  const statusPill = (s: LeadStatus) => {
    const map: Record<LeadStatus, string> = {
      new: 'bg-blue-100 text-blue-700 border-blue-200',
      qualified: 'bg-green-100 text-green-700 border-green-200',
      proposal: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      negotiation: 'bg-orange-100 text-orange-700 border-orange-200',
      won: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      lost: 'bg-gray-200 text-gray-700 border-gray-300',
    };
    const label = statusOptions.find(o => o.key === s)?.label || s;
    return <span className={`text-xs px-2 py-1 rounded-full border ${map[s]}`}>{label}</span>;
  };

  const tabButton = (key: typeof activeTab, label: string) => (
    <button
      className={`text-sm px-3 py-1.5 rounded border transition ${activeTab===key?'bg-blue-600 text-white border-blue-600 shadow-sm':'bg-white border-gray-300 hover:bg-gray-50'}`}
      onClick={()=>setActiveTab(key as any)}
      type="button"
    >{label}</button>
  );

  if (!open || !lead) return null;

  const handleSave = () => {
    // validate edit tab if active
    if (activeTab === 'edit') {
      const e: typeof errors = {};
      if (!editName.trim()) e.name = 'Numele este obligatoriu';
      if (editEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editEmail)) e.email = 'Email invalid';
      if (editPhone && !/^\+?\d[\d\s()-]{5,}$/.test(editPhone)) e.phone = 'Telefon invalid';
      setErrors(e);
      if (Object.keys(e).length) return;
    }
    onSave({
      status,
      notes: notes || undefined,
      activity: activeTab === 'call' ? { type: 'call', outcome: callOutcome, durationSec: callDuration || undefined } :
                activeTab === 'email' ? { type: 'email' } :
                activeTab === 'sms' ? { type: 'sms' } : undefined,
      followUp: followWhen ? { when: followWhen, channel: followChannel, reminder: (followReminder || undefined) as any } : undefined,
      changes: activeTab === 'edit' ? {
        name: editName,
        company: editCompany,
        email: editEmail,
        phone: editPhone,
        project: editProject,
        value: editValue,
        source: editSource,
        priority: editPriority === ' ' ? undefined : editPriority,
      } : undefined,
    });
    onClose();
  };

  const header = (
    <div className="flex items-start justify-between">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold">
          {lead.name.charAt(0)}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <div className="font-semibold text-gray-900">{lead.name}</div>
            {statusPill(status)}
          </div>
          <div className="text-xs text-gray-500">{lead.company}</div>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <label className="text-xs text-gray-600">Status</label>
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value as LeadStatus); onStatusChange?.(e.target.value as LeadStatus); }}
          className="text-xs border border-gray-300 rounded px-2 py-1 bg-white"
        >
          {statusOptions.map(o => <option key={o.key} value={o.key}>{o.label}</option>)}
        </select>
        <button className="ml-2 inline-flex items-center justify-center w-8 h-8 rounded-md hover:bg-gray-100 text-gray-500" onClick={onClose} aria-label="Închide">✕</button>
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white w-full max-w-4xl mx-4 rounded-lg shadow-2xl border border-gray-200 text-gray-900">
        <div className="p-4 border-b sticky top-0 bg-white rounded-t-lg">{header}</div>
        <div className="p-4 max-h-[72vh] overflow-y-auto">
          <div className="flex flex-wrap gap-2 mb-4">
            {tabButton('call', 'Sună')}
            {tabButton('email', 'Email')}
            {tabButton('sms', 'WhatsApp / SMS')}
            {tabButton('log', 'Log Activitate')}
            {tabButton('followup', 'Programare Follow-up')}
            {tabButton('edit', 'Editează')}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2 space-y-4">
              {/* Tabs Content */}
              {activeTab === 'call' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Telefon</label>
                    <div className="text-sm text-gray-900 font-medium">{lead.phone || '-'}</div>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Rezultat apel</label>
                    <div className="flex flex-wrap gap-2">
                      <button className={`text-xs px-3 py-1.5 rounded border ${callOutcome==='no_answer'?'bg-gray-800 text-white border-gray-800':'bg-white border-gray-300 hover:bg-gray-50'}`} onClick={()=>setCallOutcome('no_answer')} type="button">Nu răspunde</button>
                      <button className={`text-xs px-3 py-1.5 rounded border ${callOutcome==='left_message'?'bg-gray-800 text-white border-gray-800':'bg-white border-gray-300 hover:bg-gray-50'}`} onClick={()=>setCallOutcome('left_message')} type="button">Lăsat mesaj</button>
                      <button className={`text-xs px-3 py-1.5 rounded border ${callOutcome==='talked'?'bg-gray-800 text-white border-gray-800':'bg-white border-gray-300 hover:bg-gray-50'}`} onClick={()=>setCallOutcome('talked')} type="button">Discutat</button>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-gray-600">Durată (sec)</label>
                    <input type="number" min={0} value={callDuration} onChange={(e)=>setCallDuration(Number(e.target.value))} className="w-28 px-2 py-1 border rounded text-sm" />
                    <button className="ml-auto text-xs px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white" onClick={()=>{ setStatus('qualified'); onStatusChange?.('qualified'); }} type="button">Marchează ca contactat</button>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Note discuție</label>
                    <textarea value={notes} onChange={(e)=>setNotes(e.target.value)} placeholder="Note..." className="w-full h-24 border rounded p-2 text-sm" />
                  </div>
                </div>
              )}

              {activeTab === 'email' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <button className="text-xs px-3 py-1.5 rounded border bg-gray-50 hover:bg-gray-100" onClick={()=>{ setEmailSubject('Follow-up ofertă'); setEmailBody('Bună ziua,\n\nRevenim cu oferta pentru proiectul dvs...'); }} type="button">Template: Follow-up</button>
                    <button className="text-xs px-3 py-1.5 rounded border bg-gray-50 hover:bg-gray-100" onClick={()=>{ setEmailSubject('Ofertă detaliată'); setEmailBody('Bună ziua,\n\nVă transmitem oferta detaliată...'); }} type="button">Template: Ofertă</button>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Subiect</label>
                    <input value={emailSubject} onChange={(e)=>setEmailSubject(e.target.value)} placeholder="Subiect" className="w-full border rounded p-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Mesaj</label>
                    <textarea value={emailBody} onChange={(e)=>setEmailBody(e.target.value)} placeholder="Mesaj" className="w-full h-32 border rounded p-2 text-sm" />
                  </div>
                  <div className="flex justify-end">
                    <button className="text-xs px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white" onClick={()=>onSendEmail?.({ to: lead.email, subject: emailSubject, body: emailBody })} type="button">Trimite Email</button>
                  </div>
                </div>
              )}

              {activeTab === 'sms' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <button className="text-xs px-3 py-1.5 rounded border bg-gray-50 hover:bg-gray-100" onClick={()=>setSmsMessage('Bună ziua! Putem discuta despre proiectul dvs?')} type="button">Template: Follow-up</button>
                    <button className="text-xs px-3 py-1.5 rounded border bg-gray-50 hover:bg-gray-100" onClick={()=>setSmsMessage('V-am trimis oferta pe email. Mulțumim!')} type="button">Template: Ofertă</button>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Mesaj</label>
                    <textarea value={smsMessage} onChange={(e)=>setSmsMessage(e.target.value)} placeholder="Mesaj" className="w-full h-24 border rounded p-2 text-sm" />
                  </div>
                  <div className="flex justify-end">
                    <button className="text-xs px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-700 text-white" onClick={()=>onSendSms?.({ to: lead.phone, message: smsMessage })} type="button">Trimite</button>
                  </div>
                </div>
              )}

              {activeTab === 'log' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Note activitate</label>
                    <textarea value={notes} onChange={(e)=>setNotes(e.target.value)} placeholder="Note activitate" className="w-full h-28 border rounded p-2 text-sm" />
                  </div>
                  <div className="text-xs text-gray-500">Se va salva în istoricul lead-ului (mock pentru acum)</div>
                </div>
              )}

              {activeTab === 'followup' && (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Data/Ora</label>
                      <input type="datetime-local" value={followWhen} onChange={(e)=>setFollowWhen(e.target.value)} className="w-full px-2 py-1 border rounded text-sm" />
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-2">
                        <label className="text-xs text-gray-600">Canal</label>
                        <select value={followChannel} onChange={(e)=>setFollowChannel(e.target.value as any)} className="px-2 py-1 border rounded text-sm bg-white">
                          <option value="call">Apel</option>
                          <option value="email">Email</option>
                          <option value="sms">SMS</option>
                        </select>
                      </div>
                      <div className="flex items-center gap-2">
                        <label className="text-xs text-gray-600">Reminder</label>
                        <select value={followReminder} onChange={(e)=>setFollowReminder(e.target.value as any)} className="px-2 py-1 border rounded text-sm bg-white">
                          <option value="">Fără</option>
                          <option value="10m">10 minute</option>
                          <option value="1h">1 oră</option>
                          <option value="1d">1 zi</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'edit' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Nume lead *</label>
                      <input value={editName} onChange={(e)=>setEditName(e.target.value)} className={`w-full border rounded p-2 text-sm ${errors.name? 'border-red-400':''}`} placeholder="Nume" />
                      {errors.name && <p className="text-xs text-red-600 mt-1">{errors.name}</p>}
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Companie</label>
                      <input value={editCompany} onChange={(e)=>setEditCompany(e.target.value)} className="w-full border rounded p-2 text-sm" placeholder="Companie" />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Email</label>
                      <input value={editEmail} onChange={(e)=>setEditEmail(e.target.value)} className={`w-full border rounded p-2 text-sm ${errors.email? 'border-red-400':''}`} placeholder="email@exemplu.ro" />
                      {errors.email && <p className="text-xs text-red-600 mt-1">{errors.email}</p>}
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Telefon</label>
                      <input value={editPhone} onChange={(e)=>setEditPhone(e.target.value)} className={`w-full border rounded p-2 text-sm ${errors.phone? 'border-red-400':''}`} placeholder="+40..." />
                      {errors.phone && <p className="text-xs text-red-600 mt-1">{errors.phone}</p>}
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Proiect</label>
                      <input value={editProject} onChange={(e)=>setEditProject(e.target.value)} className="w-full border rounded p-2 text-sm" placeholder="Descriere proiect" />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Valoare estimată (RON)</label>
                      <input value={editValue} onChange={(e)=>setEditValue(e.target.value)} className="w-full border rounded p-2 text-sm" placeholder="ex. 45,000 RON" />
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Prioritate</label>
                      <select value={editPriority} onChange={(e)=>setEditPriority(e.target.value as any)} className="w-full border rounded p-2 text-sm bg-white">
                        <option value=" ">Ne-setat</option>
                        <option value="high">High</option>
                        <option value="medium">Medium</option>
                        <option value="low">Low</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-gray-600 mb-1">Sursă</label>
                      <select value={editSource} onChange={(e)=>setEditSource(e.target.value)} className="w-full border rounded p-2 text-sm bg-white">
                        <option value="">Ne-setat</option>
                        <option value="Website">Website</option>
                        <option value="Google Ads">Google Ads</option>
                        <option value="Facebook">Facebook</option>
                        <option value="Referral">Referral</option>
                        <option value="Altul">Altul</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Right Sidebar */}
            <aside className="space-y-4">
              <div className="rounded-lg border border-gray-200 p-3 bg-gray-50">
                <h4 className="text-xs font-semibold text-gray-700 mb-2">Detalii lead</h4>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li><span className="text-gray-500">Email:</span> <a className="text-blue-600 hover:underline" href={`mailto:${lead.email}`}>{lead.email || '-'}</a></li>
                  <li><span className="text-gray-500">Telefon:</span> <a className="text-blue-600 hover:underline" href={`tel:${lead.phone}`}>{lead.phone || '-'}</a></li>
                  <li><span className="text-gray-500">Companie:</span> {lead.company || '-'}</li>
                  <li><span className="text-gray-500">Proiect:</span> {lead.project || '-'}</li>
                  {lead.value && <li><span className="text-gray-500">Valoare:</span> {lead.value}</li>}
                </ul>
              </div>
              <div className="rounded-lg border border-gray-200 p-3">
                <h4 className="text-xs font-semibold text-gray-700 mb-2">Istoric (recent)</h4>
                <p className="text-xs text-gray-500">Nu există activități încă.</p>
              </div>
            </aside>
          </div>
        </div>
        <div className="p-4 border-t bg-gray-50 rounded-b-lg flex items-center justify-end gap-2">
          <button className="px-4 py-2 text-sm rounded border border-gray-300 hover:bg-white" onClick={onClose} type="button">Anulează</button>
          <button className="px-4 py-2 text-sm rounded bg-blue-600 hover:bg-blue-700 text-white" onClick={handleSave} type="button">Salvează</button>
        </div>
      </div>
    </div>
  );
}

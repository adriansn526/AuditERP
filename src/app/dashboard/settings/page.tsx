 'use client';

 import React, { useEffect, useMemo, useState } from 'react';
 import EmailsInput from '@/components/forms/EmailsInput';

// Temporary persistence; can be replaced by provider.settings later
const STORAGE_KEY = 'ic_settings_v1';

type Currency = 'RON' | 'EUR';

 type Settings = {
  company: { name: string; cui: string; regCom: string; address: string; city: string; county: string; iban: string; bank: string; email: string; phone: string; website: string };
  branding: { logoUrl: string; primaryColor: string; accentColor: string; pdfTemplate: 'classic' | 'corporate'; footerText: string; showSignatureBoxes: boolean };
  offers: { defaultCurrency: Currency; defaultVat: number; validityDays: number; defaultDiscount: number };
  currencyTax: { eurToRonPolicy: 'manual' | 'bnr'; bnrCacheTtlHours: number; rounding: 'none' | 'round' | 'ceil' | 'floor' };
  email: {
    fromName: string;
    fromEmail: string;
    replyToEmail: string;
    leadsRecipients: string[];
    billingRecipients: string[];
    cc: string[];
    bcc: string[];
    smtpHost: string;
    smtpPort: number;
    smtpUser: string;
    smtpPass: string;
    useTLS: boolean;
  };
  numbering: { series: string; startFrom: number; padTo: number };
  autosave: { enabled: boolean; intervalSec: number; createGate: 'client_and_item' | 'client_or_item' };
  rfq: { enabled: boolean; notifyEmail: string; autoCreateOffer: boolean; requireCompanyDetails: boolean };
  catalogPricing: { defaultPriceList: 'retail' | 'wholesale'; showVatPrices: boolean; allowDiscounts: boolean; minMarginPercent: number; currencyDisplay: 'symbol' | 'code'; itemsPageSize: number };
};

 const defaults: Settings = {
  company: { name: '', cui: '', regCom: '', address: '', city: '', county: '', iban: '', bank: '', email: '', phone: '', website: '' },
  branding: { logoUrl: '', primaryColor: '#0ea5e9', accentColor: '#111827', pdfTemplate: 'corporate', footerText: 'Vă mulțumim pentru interes!', showSignatureBoxes: true },
  offers: { defaultCurrency: 'RON', defaultVat: 19, validityDays: 30, defaultDiscount: 0 },
  currencyTax: { eurToRonPolicy: 'bnr', bnrCacheTtlHours: 12, rounding: 'round' },
  email: {
    fromName: '',
    fromEmail: '',
    replyToEmail: '',
    leadsRecipients: [],
    billingRecipients: [],
    cc: [],
    bcc: [],
    smtpHost: '',
    smtpPort: 587,
    smtpUser: '',
    smtpPass: '',
    useTLS: true,
  },
  numbering: { series: 'OF', startFrom: 1, padTo: 4 },
  autosave: { enabled: true, intervalSec: 8, createGate: 'client_and_item' },
  rfq: { enabled: true, notifyEmail: '', autoCreateOffer: true, requireCompanyDetails: false },
  catalogPricing: { defaultPriceList: 'retail', showVatPrices: true, allowDiscounts: true, minMarginPercent: 10, currencyDisplay: 'symbol', itemsPageSize: 25 },
};

function load(): Settings {
  try { const raw = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null; return raw ? { ...defaults, ...JSON.parse(raw) } : defaults; } catch { return defaults; }
}
function save(s: Settings) { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch (e) { console.error('Save settings failed', e); } }

const tabs = [
  { id: 'company', label: 'Companie' },
  { id: 'branding', label: 'Branding / PDF' },
  { id: 'offers', label: 'Oferte' },
  { id: 'currency', label: 'Valută / TVA' },
  { id: 'email', label: 'Email / SMTP' },
  { id: 'numbering', label: 'Numerotare' },
  { id: 'autosave', label: 'Autosave / Drafturi' },
  { id: 'rfq', label: 'RFQ' },
  { id: 'catalog', label: 'Catalog / Prețuri' },
] as const;

type TabId = typeof tabs[number]['id'];

export default function SettingsPage() {
  const [active, setActive] = useState<TabId>('company');
  const [settings, setSettings] = useState<Settings>(defaults);
  const [saving, setSaving] = useState(false);
  const [testTo, setTestTo] = useState('');
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<null | { ok: boolean; message: string }>(null);

  useEffect(() => { setSettings(load()); }, []);

  const apply = (partial: Partial<Settings>) => {
    const next = { ...settings, ...partial } as Settings; setSettings(next); setSaving(true); save(next); setTimeout(() => setSaving(false), 350);
  };

  const BrandingPreview = useMemo(() => {
    const { branding, offers } = settings;
    return (
      <div className="border rounded-xl overflow-hidden bg-white">
        <div className="p-4 border-b flex items-center gap-3" style={{ borderColor: branding.primaryColor }}>
          {branding.logoUrl ? (<img src={branding.logoUrl} alt="Logo" className="h-10 w-auto" />) : (<div className="h-10 w-10 rounded bg-gray-100" />)}
          <div>
            <div className="text-xs text-gray-500">Previzualizare</div>
            <div className="text-base font-semibold" style={{ color: branding.accentColor }}>Oferta #OF-0001 • {new Date().toLocaleDateString('ro-RO')}</div>
          </div>
        </div>
        <div className="p-4 text-sm text-gray-700">
          <div className="rounded border p-3 text-xs" style={{ borderColor: branding.primaryColor }}>
            <div className="font-semibold mb-1" style={{ color: branding.accentColor }}>Total cu TVA: 12.345,67 {offers.defaultCurrency}</div>
            <div className="text-gray-500">TVA {offers.defaultVat}% inclus</div>
          </div>
        </div>
        <div className="p-3 text-[11px] text-gray-500 border-t" style={{ borderColor: branding.primaryColor }}>
          {branding.footerText}
        </div>
      </div>
    );
  }, [settings]);

  const openSamplePdf = () => {
    const { company, branding, offers } = settings;
    const html = `<!doctype html><html><head><meta charset=\"utf-8\"/><title>Previzualizare PDF</title>
    <style>*{box-sizing:border-box}body{font-family:ui-sans-serif,system-ui,Segoe UI,Roboto,Helvetica,Arial;margin:0;color:#111827}.wrap{max-width:900px;margin:0 auto;padding:24px}.top{display:flex;align-items:center;justify-content:space-between;border-bottom:2px solid ${branding.primaryColor};padding-bottom:12px}.logo{height:48px}.h1{font-size:24px;margin:0;color:${branding.accentColor}}.meta{color:#6b7280;font-size:12px}table{width:100%;border-collapse:collapse;margin-top:16px}th,td{border:1px solid #e5e7eb;padding:8px;font-size:12px}th{background:#f9fafb;text-align:left}.total{margin-top:12px;padding:8px;border:1px solid ${branding.primaryColor};color:${branding.accentColor}}.footer{margin-top:24px;border-top:1px dashed ${branding.primaryColor};padding-top:8px;color:#6b7280;font-size:11px}@media print{.noprint{display:none}}</style></head><body>
      <div class=\"wrap\">
        <div class=\"top\">${branding.logoUrl ? `<img class=\"logo\" src=\"${branding.logoUrl}\"/>` : '<div style=\"width:48px;height:48px;background:#f3f4f6\"></div>'}<div><div class=\"h1\">Ofertă #OF-0001</div><div class=\"meta\">${company.name || 'Compania mea'} • CUI ${company.cui || '-'} • ${company.email || ''}</div></div></div>
        <table><thead><tr><th>Articol</th><th>UM</th><th>Cant</th><th>Preț</th><th>TVA ${offers.defaultVat}%</th><th>Total</th></tr></thead><tbody><tr><td>Serviciu exemplu</td><td>lucrare</td><td>1</td><td>1.000,00</td><td>190,00</td><td>1.190,00 ${offers.defaultCurrency}</td></tr></tbody></table>
        ${branding.showSignatureBoxes ? `<div style=\"display:flex;gap:24px;margin-top:24px\"><div style=\"flex:1\"><div style=\"border:1px dashed #e5e7eb;height:80px\"></div><div class=\"meta\">Semnătură ofertant</div></div><div style=\"flex:1\"><div style=\"border:1px dashed #e5e7eb;height:80px\"></div><div class=\"meta\">Semnătură client</div></div></div>` : ''}
        <div class=\"total\">Total de plată: 1.190,00 ${offers.defaultCurrency} (TVA inclus)</div>
        <div class=\"footer\">${branding.footerText || ''}</div>
        <div class=\"noprint\" style=\"margin-top:12px\"><button onclick=\"window.print()\">Printează</button> <button onclick=\"window.close()\">Închide</button></div>
      </div>
    </body></html>`;
    const w = window.open('', '_blank'); if (!w) return; w.document.write(html); w.document.close();
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Setări</h1>
      <p className="text-gray-600 mb-6">Configurează compania, brandingul PDF, oferte, monedă/TVA, email, numerotare, autosave, RFQ și catalog/prețuri.</p>

      <div className="mb-6 p-3 bg-blue-50 border border-blue-200 rounded">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-sm font-medium text-blue-900">Echipă & invitații</div>
            <div className="text-xs text-blue-700">Gestionează membrii organizației și invitațiile (mock).</div>
          </div>
          <a href="/dashboard/settings/team" className="px-3 py-1.5 bg-blue-600 text-white rounded text-sm hover:bg-blue-700">Deschide</a>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="flex gap-2 mb-4 overflow-x-auto">
            {tabs.map(t => (
              <button key={t.id} onClick={() => setActive(t.id)} className={`px-3 py-1.5 rounded border text-sm whitespace-nowrap ${active === t.id ? 'bg-blue-50 border-blue-500 text-blue-700' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'}`}>{t.label}</button>
            ))}
          </div>

          <div className="bg-white border rounded-xl p-5">
            {active === 'company' && (
              <form onSubmit={e => { e.preventDefault(); apply({ company: { ...settings.company } }); }} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {([
                    ['Denumire companie', 'name'], ['CUI', 'cui'], ['Reg. Com.', 'regCom'], ['IBAN', 'iban'], ['Banca', 'bank'],
                    ['Adresă', 'address'], ['Localitate', 'city'], ['Județ', 'county'], ['Email', 'email'], ['Telefon', 'phone'], ['Website', 'website'],
                  ] as const).map(([label, key]) => (
                    <div key={key} className={key === 'address' ? 'md:col-span-2' : ''}>
                      <label className="block text-sm text-gray-700 mb-1">{label}</label>
                      <input type={key === 'email' ? 'email' : 'text'} className="form-control" value={(settings.company as any)[key] || ''} onChange={e => setSettings(s => ({ ...s, company: { ...s.company, [key]: e.target.value } as any }))} />
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2"><button className="px-4 py-2 bg-blue-600 text-white rounded" type="submit">Salvează</button>{saving && <span className="text-sm text-gray-500">Salvat…</span>}</div>
              </form>
            )}

            {active === 'branding' && (
              <form onSubmit={e => { e.preventDefault(); apply({ branding: { ...settings.branding } }); }} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Logo URL</label>
                    <input className="form-control" value={settings.branding.logoUrl} onChange={e => setSettings(s => ({ ...s, branding: { ...s.branding, logoUrl: e.target.value } }))} placeholder="https://.../logo.png" />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Culoare principală</label>
                    <input type="color" className="w-16 h-10 p-0 border rounded" value={settings.branding.primaryColor} onChange={e => setSettings(s => ({ ...s, branding: { ...s.branding, primaryColor: e.target.value } }))} />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Culoare accent</label>
                    <input type="color" className="w-16 h-10 p-0 border rounded" value={settings.branding.accentColor} onChange={e => setSettings(s => ({ ...s, branding: { ...s.branding, accentColor: e.target.value } }))} />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Template PDF</label>
                    <select className="form-control" value={settings.branding.pdfTemplate} onChange={e => setSettings(s => ({ ...s, branding: { ...s.branding, pdfTemplate: e.target.value as Settings['branding']['pdfTemplate'] } }))}>
                      <option value="corporate">Corporate</option>
                      <option value="classic">Classic</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm text-gray-700 mb-1">Text subsol PDF</label>
                    <textarea className="form-control" rows={3} value={settings.branding.footerText} onChange={e => setSettings(s => ({ ...s, branding: { ...s.branding, footerText: e.target.value } }))} />
                  </div>
                  <div className="flex items-center gap-2">
                    <input id="sig" type="checkbox" className="h-4 w-4" checked={settings.branding.showSignatureBoxes} onChange={e => setSettings(s => ({ ...s, branding: { ...s.branding, showSignatureBoxes: e.target.checked } }))} />
                    <label htmlFor="sig" className="text-sm text-gray-700">Arată căsuțe semnătură</label>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="px-4 py-2 bg-blue-600 text-white rounded" type="submit">Salvează</button>
                  <button type="button" onClick={openSamplePdf} className="px-3 py-2 border rounded">Previzualizare PDF</button>
                  {saving && <span className="text-sm text-gray-500">Salvat…</span>}
                </div>
              </form>
            )}

            {active === 'offers' && (
              <form onSubmit={e => { e.preventDefault(); apply({ offers: { ...settings.offers } }); }} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Monedă implicită</label>
                    <select className="form-control" value={settings.offers.defaultCurrency} onChange={e => setSettings(s => ({ ...s, offers: { ...s.offers, defaultCurrency: e.target.value as Currency } }))}>
                      <option value="RON">RON</option>
                      <option value="EUR">EUR</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">TVA implicit (%)</label>
                    <input type="number" className="form-control" min={0} max={24} value={settings.offers.defaultVat} onChange={e => setSettings(s => ({ ...s, offers: { ...s.offers, defaultVat: Number(e.target.value) } }))} />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Valabilitate (zile)</label>
                    <input type="number" className="form-control" min={1} value={settings.offers.validityDays} onChange={e => setSettings(s => ({ ...s, offers: { ...s.offers, validityDays: Number(e.target.value) } }))} />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Discount implicit (%)</label>
                    <input type="number" className="form-control" min={0} max={100} value={settings.offers.defaultDiscount} onChange={e => setSettings(s => ({ ...s, offers: { ...s.offers, defaultDiscount: Number(e.target.value) } }))} />
                  </div>
                </div>
                <button className="px-4 py-2 bg-blue-600 text-white rounded" type="submit">Salvează</button>{saving && <span className="ml-2 text-sm text-gray-500">Salvat…</span>}
              </form>
            )}

            {active === 'currency' && (
              <form onSubmit={e => { e.preventDefault(); apply({ currencyTax: { ...settings.currencyTax } }); }} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Politică curs EUR→RON</label>
                    <select className="form-control" value={settings.currencyTax.eurToRonPolicy} onChange={e => setSettings(s => ({ ...s, currencyTax: { ...s.currencyTax, eurToRonPolicy: e.target.value as Settings['currencyTax']['eurToRonPolicy'] } }))}>
                      <option value="bnr">BNR automat</option>
                      <option value="manual">Manual</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">BNR cache (ore)</label>
                    <input type="number" className="form-control" min={1} value={settings.currencyTax.bnrCacheTtlHours} onChange={e => setSettings(s => ({ ...s, currencyTax: { ...s.currencyTax, bnrCacheTtlHours: Number(e.target.value) } }))} />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Încadrare preț</label>
                    <select className="form-control" value={settings.currencyTax.rounding} onChange={e => setSettings(s => ({ ...s, currencyTax: { ...s.currencyTax, rounding: e.target.value as Settings['currencyTax']['rounding'] } }))}>
                      <option value="none">Fără</option>
                      <option value="round">Rotunjire</option>
                      <option value="ceil">Întotdeauna în sus</option>
                      <option value="floor">Întotdeauna în jos</option>
                    </select>
                  </div>
                </div>
                <button className="px-4 py-2 bg-blue-600 text-white rounded" type="submit">Salvează</button>{saving && <span className="ml-2 text-sm text-gray-500">Salvat…</span>}
              </form>
            )}

            {active === 'email' && (
              <form onSubmit={e => { e.preventDefault(); apply({ email: { ...settings.email } }); }} className="space-y-6">
                {/* Sender */}
                <div>
                  <div className="text-sm font-semibold text-gray-900 mb-2">Expeditor</div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {([
                      ['Nume expeditor', 'fromName'],
                      ['Email expeditor (From)', 'fromEmail'],
                      ['Reply-To', 'replyToEmail'],
                    ] as const).map(([label, key]) => (
                      <div key={key}>
                        <label className="block text-sm text-gray-700 mb-1">{label}</label>
                        <input
                          type={key.includes('Email') ? 'email' : 'text'}
                          className="form-control"
                          value={(settings.email as any)[key] ?? ''}
                          onChange={e => setSettings(s => ({ ...s, email: { ...s.email, [key]: e.target.value } as any }))}
                          placeholder={key === 'replyToEmail' ? 'support@exemplu.ro' : key === 'fromEmail' ? 'noreply@exemplu.ro' : 'Compania mea'}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Notifications */}
                <div>
                  <div className="text-sm font-semibold text-gray-900 mb-2">Notificări</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <EmailsInput
                      label="Destinatari Leads"
                      description="Email-urile care primesc cereri de ofertă (CRM)."
                      value={settings.email.leadsRecipients}
                      onChange={(v) => setSettings(s => ({ ...s, email: { ...s.email, leadsRecipients: v } }))}
                      placeholder="contact@exemplu.ro, sales@exemplu.ro"
                    />
                    <EmailsInput
                      label="Destinatari Facturare"
                      description="Notificări financiar/contabilitate."
                      value={settings.email.billingRecipients}
                      onChange={(v) => setSettings(s => ({ ...s, email: { ...s.email, billingRecipients: v } }))}
                      placeholder="billing@exemplu.ro"
                    />
                    <EmailsInput
                      label="CC"
                      description="Destinatari în copie. Nu includeți aceleași adrese și în BCC."
                      value={settings.email.cc}
                      onChange={(v) => setSettings(s => ({ ...s, email: { ...s.email, cc: v } }))}
                      placeholder="manager@exemplu.ro"
                    />
                    <EmailsInput
                      label="BCC"
                      description="Destinatari ascunși."
                      value={settings.email.bcc}
                      onChange={(v) => setSettings(s => ({ ...s, email: { ...s.email, bcc: v } }))}
                      placeholder="auditor@exemplu.ro"
                    />
                  </div>
                </div>

                {/* SMTP */}
                <div>
                  <div className="text-sm font-semibold text-gray-900 mb-2">SMTP</div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {([
                      ['SMTP Host', 'smtpHost'],
                      ['SMTP Port', 'smtpPort'],
                      ['SMTP User', 'smtpUser'],
                    ] as const).map(([label, key]) => (
                      <div key={key}>
                        <label className="block text-sm text-gray-700 mb-1">{label}</label>
                        <input
                          type={key === 'smtpPort' ? 'number' : 'text'}
                          className="form-control"
                          value={(settings.email as any)[key] ?? ''}
                          onChange={e => setSettings(s => ({ ...s, email: { ...s.email, [key]: key === 'smtpPort' ? Number(e.target.value) : e.target.value } as any }))}
                        />
                      </div>
                    ))}
                    <div className="lg:col-span-2">
                      <label className="block text-sm text-gray-700 mb-1">Parolă SMTP</label>
                      <input type="password" className="form-control" value={settings.email.smtpPass} onChange={e => setSettings(s => ({ ...s, email: { ...s.email, smtpPass: e.target.value } }))} />
                    </div>
                    <div className="flex items-center gap-2">
                      <input id="usetls" type="checkbox" className="h-4 w-4" checked={settings.email.useTLS} onChange={e => setSettings(s => ({ ...s, email: { ...s.email, useTLS: e.target.checked } }))} />
                      <label htmlFor="usetls" className="text-sm text-gray-700">Folosește TLS (465 implicit securizat)</label>
                    </div>
                  </div>
                </div>

                {/* Send Test Email */}
                <div className="border-t pt-4">
                  <div className="text-sm font-semibold text-gray-900 mb-2">Trimite email de test</div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                    <div className="md:col-span-2">
                      <label className="block text-sm text-gray-700 mb-1">Destinatar test</label>
                      <input
                        type="email"
                        className="form-control"
                        placeholder="you@example.com"
                        value={testTo}
                        onChange={e => setTestTo(e.target.value)}
                      />
                    </div>
                    <div>
                      <button
                        type="button"
                        onClick={async () => {
                          setTesting(true); setTestResult(null);
                          try {
                            const res = await fetch('/api/email-settings/test', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ to: testTo, scope: 'tenant' }),
                            });
                            const data = await res.json();
                            if (res.ok && data?.ok) setTestResult({ ok: true, message: 'Email trimis cu succes.' });
                            else setTestResult({ ok: false, message: data?.error || 'Eroare trimitere.' });
                          } catch (e: any) {
                            setTestResult({ ok: false, message: e?.message || 'Eroare de rețea.' });
                          } finally {
                            setTesting(false);
                          }
                        }}
                        className={`px-4 py-2 rounded text-white ${testing ? 'bg-blue-400' : 'bg-blue-600 hover:bg-blue-700'}`}
                        disabled={testing || !testTo}
                      >
                        {testing ? 'Se trimite…' : 'Trimite test'}
                      </button>
                    </div>
                  </div>
                  {testResult && (
                    <div className={`mt-2 text-sm ${testResult.ok ? 'text-green-700' : 'text-red-700'}`}>
                      {testResult.message}
                    </div>
                  )}
                  <div className="text-xs text-gray-500 mt-1">Se folosește setarea curentă a tenantului sau variabilele de mediu dacă nu sunt configurate.</div>
                </div>

                <div className="flex items-center gap-2">
                  <button className="px-4 py-2 bg-blue-600 text-white rounded" type="submit">Salvează</button>
                  {saving && <span className="ml-2 text-sm text-gray-500">Salvat…</span>}
                </div>
              </form>
            )}

            {active === 'numbering' && (
              <form onSubmit={e => { e.preventDefault(); apply({ numbering: { ...settings.numbering } }); }} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Serie</label>
                    <input className="form-control" value={settings.numbering.series} onChange={e => setSettings(s => ({ ...s, numbering: { ...s.numbering, series: e.target.value } }))} />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Începe de la</label>
                    <input type="number" className="form-control" min={1} value={settings.numbering.startFrom} onChange={e => setSettings(s => ({ ...s, numbering: { ...s.numbering, startFrom: Number(e.target.value) } }))} />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Zecimale (padding)</label>
                    <input type="number" className="form-control" min={1} max={8} value={settings.numbering.padTo} onChange={e => setSettings(s => ({ ...s, numbering: { ...s.numbering, padTo: Number(e.target.value) } }))} />
                  </div>
                </div>
                <button className="px-4 py-2 bg-blue-600 text-white rounded" type="submit">Salvează</button>{saving && <span className="ml-2 text-sm text-gray-500">Salvat…</span>}
              </form>
            )}

            {active === 'autosave' && (
              <form onSubmit={e => { e.preventDefault(); apply({ autosave: { ...settings.autosave } }); }} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <input id="as-en" type="checkbox" className="h-4 w-4" checked={settings.autosave.enabled} onChange={e => setSettings(s => ({ ...s, autosave: { ...s.autosave, enabled: e.target.checked } }))} />
                    <label htmlFor="as-en" className="text-sm text-gray-700">Activează autosave</label>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Interval (secunde)</label>
                    <input type="number" className="form-control" min={3} value={settings.autosave.intervalSec} onChange={e => setSettings(s => ({ ...s, autosave: { ...s.autosave, intervalSec: Number(e.target.value) } }))} />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Regulă creare draft</label>
                    <select className="form-control" value={settings.autosave.createGate} onChange={e => setSettings(s => ({ ...s, autosave: { ...s.autosave, createGate: e.target.value as Settings['autosave']['createGate'] } }))}>
                      <option value="client_and_item">Client + minim 1 articol</option>
                      <option value="client_or_item">Client sau articol</option>
                    </select>
                  </div>
                </div>
                <button className="px-4 py-2 bg-blue-600 text-white rounded" type="submit">Salvează</button>{saving && <span className="ml-2 text-sm text-gray-500">Salvat…</span>}
              </form>
            )}

            {active === 'rfq' && (
              <form onSubmit={e => { e.preventDefault(); apply({ rfq: { ...settings.rfq } }); }} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-2">
                    <input id="rfq-en" type="checkbox" className="h-4 w-4" checked={settings.rfq.enabled} onChange={e => setSettings(s => ({ ...s, rfq: { ...s.rfq, enabled: e.target.checked } }))} />
                    <label htmlFor="rfq-en" className="text-sm text-gray-700">Activează RFQ (cereri ofertă)</label>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Email notificare RFQ</label>
                    <input type="email" className="form-control" value={settings.rfq.notifyEmail} onChange={e => setSettings(s => ({ ...s, rfq: { ...s.rfq, notifyEmail: e.target.value } }))} />
                  </div>
                  <div className="flex items-center gap-2">
                    <input id="rfq-auto" type="checkbox" className="h-4 w-4" checked={settings.rfq.autoCreateOffer} onChange={e => setSettings(s => ({ ...s, rfq: { ...s.rfq, autoCreateOffer: e.target.checked } }))} />
                    <label htmlFor="rfq-auto" className="text-sm text-gray-700">Creează automat draft ofertă din RFQ</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input id="rfq-reqco" type="checkbox" className="h-4 w-4" checked={settings.rfq.requireCompanyDetails} onChange={e => setSettings(s => ({ ...s, rfq: { ...s.rfq, requireCompanyDetails: e.target.checked } }))} />
                    <label htmlFor="rfq-reqco" className="text-sm text-gray-700">Câmpuri obligatorii firmă (CUI, adresă)</label>
                  </div>
                </div>
                <button className="px-4 py-2 bg-blue-600 text-white rounded" type="submit">Salvează</button>{saving && <span className="ml-2 text-sm text-gray-500">Salvat…</span>}
              </form>
            )}

            {active === 'catalog' && (
              <form onSubmit={e => { e.preventDefault(); apply({ catalogPricing: { ...settings.catalogPricing } }); }} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Listă de preț implicită</label>
                    <select className="form-control" value={settings.catalogPricing.defaultPriceList} onChange={e => setSettings(s => ({ ...s, catalogPricing: { ...s.catalogPricing, defaultPriceList: e.target.value as Settings['catalogPricing']['defaultPriceList'] } }))}>
                      <option value="retail">Retail</option>
                      <option value="wholesale">Engros</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Afișează prețuri cu TVA</label>
                    <select className="form-control" value={settings.catalogPricing.showVatPrices ? 'yes' : 'no'} onChange={e => setSettings(s => ({ ...s, catalogPricing: { ...s.catalogPricing, showVatPrices: e.target.value === 'yes' } }))}>
                      <option value="yes">Da</option>
                      <option value="no">Nu</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Permite discount-uri</label>
                    <select className="form-control" value={settings.catalogPricing.allowDiscounts ? 'yes' : 'no'} onChange={e => setSettings(s => ({ ...s, catalogPricing: { ...s.catalogPricing, allowDiscounts: e.target.value === 'yes' } }))}>
                      <option value="yes">Da</option>
                      <option value="no">Nu</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Marjă minimă (%)</label>
                    <input type="number" className="form-control" min={0} max={100} value={settings.catalogPricing.minMarginPercent} onChange={e => setSettings(s => ({ ...s, catalogPricing: { ...s.catalogPricing, minMarginPercent: Number(e.target.value) } }))} />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Afișare monedă</label>
                    <select className="form-control" value={settings.catalogPricing.currencyDisplay} onChange={e => setSettings(s => ({ ...s, catalogPricing: { ...s.catalogPricing, currencyDisplay: e.target.value as Settings['catalogPricing']['currencyDisplay'] } }))}>
                      <option value="symbol">Simbol (lei, €)</option>
                      <option value="code">Cod (RON, EUR)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-700 mb-1">Elemente pe pagină (catalog)</label>
                    <input type="number" className="form-control" min={5} max={100} value={settings.catalogPricing.itemsPageSize} onChange={e => setSettings(s => ({ ...s, catalogPricing: { ...s.catalogPricing, itemsPageSize: Number(e.target.value) } }))} />
                  </div>
                </div>
                <button className="px-4 py-2 bg-blue-600 text-white rounded" type="submit">Salvează</button>{saving && <span className="ml-2 text-sm text-gray-500">Salvat…</span>}
              </form>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-white border rounded-xl p-4">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Branding • Preview</h3>
            {BrandingPreview}
          </div>
          <div className="bg-white border rounded-xl p-4 text-sm text-gray-600">
            <div className="font-medium text-gray-900 mb-1">Stare salvare</div>
            <div>{saving ? 'Se salvează…' : 'Toate modificările salvate local'}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

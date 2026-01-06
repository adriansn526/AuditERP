'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getModules, setTenantModules, provision, type ModuleItem } from '@/lib/apiClient';
import api from '@/lib/apiClient';

export default function SelectModulesPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modules, setModules] = useState<ModuleItem[]>([]);
  const [selected, setSelected] = useState<string[]>(['overview']);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        // Ensure token is valid; fetch me to confirm auth and possibly existing modules
        const me = await api.me().catch(() => null as any);
        if (me && Array.isArray(me.modules) && me.modules.length) {
          setSelected(me.modules);
        }
        const res = await getModules();
        if (!active) return;
        setModules(res.modules || []);
      } catch (e: any) {
        setError(e?.message || 'Nu am putut încărca modulele');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false };
  }, []);

  const toggle = (slug: string) => {
    setSelected(prev => prev.includes(slug) ? prev.filter(s => s !== slug) : [...prev, slug]);
  };

  const canContinue = useMemo(() => selected.length > 0, [selected]);

  const allSlugs = useMemo(() => modules.map(m => m.slug), [modules]);
  const selectAll = () => setSelected(allSlugs);
  const clearAll = () => setSelected([]);

  const presets: { key: string; label: string; modules: string[] }[] = [
    { key: 'starter', label: 'Starter', modules: ['overview', 'products', 'services'] },
    { key: 'ops', label: 'Operațiuni', modules: ['overview', 'projects', 'products', 'services', 'finance'] },
    { key: 'sales', label: 'Vânzări & Marketing', modules: ['overview', 'crm', 'offers', 'marketing', 'products'] },
  ];

  const applyPreset = (mods: string[]) => {
    // Only include mods that exist in current catalog
    const available = new Set(allSlugs);
    setSelected(mods.filter(m => available.has(m)));
  };

  const isPresetActive = (mods: string[]) => mods.every(m => selected.includes(m));
  const isPresetPartial = (mods: string[]) => mods.some(m => selected.includes(m)) && !isPresetActive(mods);
  const currentPresetKey = () => {
    const exact = presets.find(p => isPresetActive(p.modules) && p.modules.length === selected.length);
    return exact?.key || null;
  };

  const Icon = ({ slug }: { slug: string }) => {
    const cls = 'h-5 w-5';
    switch (slug) {
      case 'overview':
        return (
          <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 13h6v7H4zM14 4h6v16h-6zM4 4h6v7H4z"/></svg>
        );
      case 'projects':
        return (
          <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 6h16M4 12h16M4 18h10"/></svg>
        );
      case 'offers':
        return (
          <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 7h16v10H4z"/><path d="M8 7V5h8v2"/></svg>
        );
      case 'finance':
        return (
          <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 18h16"/><path d="M7 18V8l5-3 5 3v10"/></svg>
        );
      case 'marketing':
        return (
          <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M3 11l9-7v16l-9-7z"/><path d="M18 10v4"/></svg>
        );
      case 'crm':
        return (
          <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="8" cy="8" r="3"/><circle cx="16" cy="16" r="3"/><path d="M11 9l3 3"/></svg>
        );
      case 'products':
        return (
          <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 7l8-4 8 4-8 4-8-4z"/><path d="M4 7v10l8 4 8-4V7"/></svg>
        );
      case 'services':
        return (
          <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M12 2v4"/><path d="M12 18v4"/><circle cx="12" cy="12" r="4"/><path d="M2 12h4"/><path d="M18 12h4"/></svg>
        );
      default:
        return (<svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="9"/></svg>);
    }
  };

  const onSave = async () => {
    setError(null);
    setSaving(true);
    try {
      await setTenantModules({ modules: selected });
      const res = await provision({ modules: selected });
      if (res?.jobId) {
        router.replace(`/auth/provisioning?jobId=${encodeURIComponent(res.jobId)}`);
      } else {
        // Fallback if jobId missing
        router.replace('/dashboard/overview');
      }
    } catch (e: any) {
      setError(e?.message || 'Eroare la salvare');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-none mx-auto px-6 lg:px-8 py-6 space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Selectează modulele</h1>
          <p className="text-sm text-gray-700 mt-1">Alege ce funcționalități dorești să activezi pentru compania ta. Poți modifica ulterior din Setări.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
              <div className="flex items-start gap-3">
                <div className="h-5 w-5 bg-gray-200 rounded animate-pulse"/>
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-2/3 bg-gray-200 rounded animate-pulse"/>
                  <div className="h-3 w-5/6 bg-gray-100 rounded animate-pulse"/>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="h-12"/>
        <div className="sticky bottom-0 left-0 right-0 bg-white/80 backdrop-blur border-t border-gray-200 py-3">
          <div className="w-full max-w-none mx-auto px-6 lg:px-8 flex items-center gap-3 justify-end">
            <button disabled className="px-4 py-2.5 rounded-md bg-blue-600 text-white opacity-60">Continuă către dashboard</button>
            <button className="px-4 py-2.5 rounded-md border border-gray-300 text-gray-700" disabled>Sar peste</button>
          </div>
        </div>
      </div>
    );
  }

  const nameFor = (slug: string) => modules.find(m => m.slug === slug)?.name || slug;

  return (
    <div className="w-full max-w-none mx-auto px-6 lg:px-8 py-6 space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Selectează modulele</h1>
        <p className="text-sm text-gray-700 mt-1">Alege ce funcționalități dorești să activezi pentru compania ta. Poți modifica ulterior din Setări.</p>
      </div>

      {error && <div className="text-sm text-rose-600">{error}</div>}

      <div className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-gray-700">Poți schimba oricând aceste opțiuni din Setări.</div>
          <div className="flex items-center gap-2">
            <button onClick={selectAll} className="text-sm px-3 py-1.5 rounded-md border border-gray-300 text-gray-800 hover:bg-gray-50">Selectează toate</button>
            <button onClick={clearAll} className="text-sm px-3 py-1.5 rounded-md border border-gray-300 text-gray-800 hover:bg-gray-50">Golește</button>
          </div>
        </div>
        {/* Package-style presets */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
          {presets.map(p => {
            const active = isPresetActive(p.modules);
            const partial = isPresetPartial(p.modules);
            return (
              <div
                key={p.key}
                title={active ? 'Pachet activ: toate modulele selectate' : (partial ? 'Pachet parțial: unele module selectate' : 'Aplică acest pachet')}
                className={
                  'h-full rounded-lg border bg-white shadow-sm p-4 flex flex-col gap-3 transition ' +
                  (active
                    ? 'border-blue-600 ring-1 ring-blue-600/20 bg-blue-50/40'
                    : partial
                    ? 'border-amber-400 ring-1 ring-amber-400/20 bg-amber-50/30'
                    : 'border-gray-200 hover:shadow-md')
                }
              >
                <div className="flex items-center justify-between">
                  <div className="font-semibold text-gray-900">{p.label}</div>
                  {active && <span className="text-[10px] whitespace-nowrap rounded px-1.5 py-0.5 bg-blue-50 text-blue-700 border border-blue-200">Selectat</span>}
                  {partial && !active && <span className="text-[10px] whitespace-nowrap rounded px-1.5 py-0.5 bg-amber-50 text-amber-700 border border-amber-200">Parțial</span>}
                </div>
                <div className="text-xs text-gray-700">Include modulele de bază pentru {p.label.toLowerCase()}.</div>
                <div className="flex flex-wrap gap-1.5">
                  {p.modules.map(m => (
                    <span key={m} className="text-[11px] whitespace-nowrap max-w-[45%] truncate rounded-full border border-gray-200 px-2 py-0.5 text-gray-700 bg-gray-50">{nameFor(m)}</span>
                  ))}
                </div>
                <div className="mt-auto">
                  <button
                    onClick={() => applyPreset(p.modules)}
                    className={
                      'w-full text-sm px-3 py-2 rounded-md border transition ' +
                      (active
                        ? 'border-blue-600 text-blue-700 bg-white hover:bg-blue-50'
                        : 'border-gray-300 text-gray-800 hover:bg-gray-50')
                    }
                  >
                    Selectează pachetul
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        {/* Personalizat indicator when no exact preset matches */}
        {!currentPresetKey() && selected.length > 0 && (
          <div className="text-xs text-gray-700">Configurație: <span className="inline-block ml-1 rounded px-1.5 py-0.5 border border-gray-300 bg-gray-50">Personalizat</span></div>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 items-stretch">
        {modules.map((m) => (
          <button
            key={m.slug}
            type="button"
            onClick={() => toggle(m.slug)}
            className={
              'h-full flex flex-col group text-left border rounded-lg p-4 bg-white shadow-sm hover:shadow-md transition focus:outline-none focus:ring-2 focus:ring-blue-500 ' +
              (selected.includes(m.slug) ? 'border-blue-600' : 'border-gray-200 hover:border-gray-300')
            }
          >
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={selected.includes(m.slug)}
                onChange={() => toggle(m.slug)}
                className="mt-1 accent-blue-600 h-4 w-4"
              />
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <Icon slug={m.slug} />
                  <div className={selected.includes(m.slug) ? 'font-semibold text-gray-900' : 'font-medium text-gray-800'}>{m.name}</div>
                  {(m.slug === 'overview' || m.slug === 'projects' || m.slug === 'crm') && (
                    <span className="text-[10px] whitespace-nowrap uppercase tracking-wide bg-blue-50 text-blue-700 border border-blue-200 px-1.5 py-0.5 rounded">Recomandat</span>
                  )}
                </div>
                {m.description && (
                  <div className="text-xs text-gray-700 mt-1 break-words">{m.description}</div>
                )}
              </div>
              {selected.includes(m.slug) && (
                <span className="text-[10px] whitespace-nowrap px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">Selectat</span>
              )}
            </div>
            <div className="mt-auto" />
          </button>
        ))}
      </div>

      <div className="h-12"/>
      <div className="sticky bottom-0 left-0 right-0 bg-white/80 backdrop-blur border-t border-gray-200 py-3">
        <div className="w-full max-w-none mx-auto px-6 lg:px-8 flex items-center gap-3 justify-end">
          <button
            disabled={!canContinue || saving}
            onClick={onSave}
            className="px-4 py-2.5 rounded-md bg-blue-600 text-white font-medium disabled:opacity-50 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {saving ? 'Se salvează…' : 'Continuă către dashboard'}
          </button>
          <button
            type="button"
            onClick={() => router.replace('/dashboard/overview')}
            className="px-4 py-2.5 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50"
          >
            Sar peste (implicit)
          </button>
        </div>
      </div>
    </div>
  );
}

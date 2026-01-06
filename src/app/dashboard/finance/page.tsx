'use client';

import { useEffect, useState } from 'react';
import { getProvider } from '@/data/getProvider';
import type { FinanceKpis, UnpaidInvoice, FinanceActivity } from '@/data/types';

export default function FinanceOverviewPage() {
  const [range, setRange] = useState<'curent' | '7d' | '30d' | '90d'>('curent');
  const [kpis, setKpis] = useState<FinanceKpis>({ sales: '—', receivables: '—', unpaidTotal: '—', cash: null });
  const [unpaid, setUnpaid] = useState<UnpaidInvoice[]>([]);
  const [activity, setActivity] = useState<FinanceActivity[]>([]);
  const [topClients, setTopClients] = useState<Array<{ name: string; value: string }>>([]);
  const [topProducts, setTopProducts] = useState<Array<{ name: string; value: string }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const provider = getProvider();
    setLoading(true);
    Promise.all([
      provider.finance.getKpis({ range }),
      provider.finance.listUnpaid({ range }),
      provider.finance.listActivity({ range }),
      provider.finance.listTopClients({ range }),
      provider.finance.listTopProducts({ range }),
    ])
      .then(([k, u, a, tc, tp]) => {
        setKpis(k);
        setUnpaid(u);
        setActivity(a);
        setTopClients(tc);
        setTopProducts(tp);
      })
      .finally(() => setLoading(false));
  }, [range]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Financiar • Overview</h1>
          <p className="mt-1 text-sm text-gray-600">Vânzări, solduri și activitate.</p>
        </div>
        <div className="flex gap-2">
          {(['curent', '7d', '30d', '90d'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 text-sm rounded-md border ${range === r ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}
            >
              {r === 'curent' ? 'Anul curent' : r}
            </button>
          ))}
        </div>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border rounded-xl p-5">
          <div className="text-sm text-gray-500">Sold clienți</div>
          <div className="mt-1 text-2xl font-semibold text-gray-900">{loading ? '…' : kpis.receivables}</div>
          <div className="mt-1 text-xs text-gray-500">în așteptarea încasării</div>
          <div className="mt-4 h-10 bg-gradient-to-r from-amber-100 to-amber-50 rounded" />
        </div>

        <div className="bg-white border rounded-xl p-5">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500">Vânzări</div>
            <span className="text-xs text-gray-400">{range === 'curent' ? 'An curent' : range}</span>
          </div>
          <div className="mt-1 text-2xl font-semibold text-gray-900">{loading ? '…' : kpis.sales}</div>
          <div className="mt-1 text-xs text-green-600">+5% • Valoare medie 361 Lei</div>
          <div className="mt-4 h-10 bg-gradient-to-r from-blue-100 to-blue-50 rounded" />
        </div>

        <div className="bg-white border rounded-xl p-5">
          <div className="text-sm text-gray-500">Facturi neîncasate</div>
          <div className="mt-1 text-2xl font-semibold text-gray-900">{loading ? '…' : kpis.unpaidTotal}</div>
          <div className="mt-1 text-xs text-gray-500">listă mai jos</div>
          <div className="mt-4 h-10 bg-gradient-to-r from-orange-100 to-orange-50 rounded" />
        </div>

        <div className="bg-white border rounded-xl p-5">
          <div className="text-sm text-gray-500">Sold casă</div>
          <div className="mt-1 text-2xl font-semibold text-gray-900">—</div>
          <button className="mt-2 inline-flex items-center px-3 py-1.5 text-sm rounded-md bg-blue-600 text-white hover:bg-blue-700">Setează soldul inițial</button>
        </div>
      </div>

      {/* Middle row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white border rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <h2 className="font-semibold text-gray-900">Facturi neîncasate</h2>
            <a className="text-sm text-blue-600 hover:text-blue-800" href="#">Vezi toate</a>
          </div>
          <div className="divide-y">
            {loading ? (
              <div className="py-3 text-sm text-gray-500">Se încarcă...</div>
            ) : (
              unpaid.map((i) => (
                <div key={i.no} className="py-3 flex items-center justify-between">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-gray-900">{i.client}</div>
                    <div className="text-xs text-gray-500">{i.no}</div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-sm text-gray-900">{i.total}</div>
                    <div className="text-xs text-orange-600">{i.due}</div>
                    <a className="text-sm text-blue-600 hover:text-blue-800" href={i.link}>detalii</a>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-white border rounded-xl p-6">
          <h2 className="font-semibold text-gray-900 mb-2">Activitate</h2>
          <ul className="space-y-3 text-sm">
            {loading ? (
              <li className="text-gray-500">Se încarcă...</li>
            ) : (
              activity.map((a, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <div className="mt-1 h-2 w-2 rounded-full bg-blue-500"></div>
                  <div>
                    <div className="text-gray-900">{a.type} <span className="text-gray-500">{a.ref}</span></div>
                    <div className="text-gray-500 text-xs">{a.at}</div>
                  </div>
                </li>
              ))
            )}
          </ul>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white border rounded-xl p-6">
          <h2 className="font-semibold text-gray-900 mb-2">Top produse</h2>
          <ul className="space-y-2 text-sm">
            {loading ? (
              <li className="text-gray-500">Se încarcă...</li>
            ) : (
              topProducts.map((p) => (
                <li key={p.name} className="flex items-center justify-between">
                  <span className="text-gray-700">{p.name}</span>
                  <span className="text-gray-900 font-medium">{p.value}</span>
                </li>
              ))
            )}
          </ul>
        </div>
        <div className="bg-white border rounded-xl p-6">
          <h2 className="font-semibold text-gray-900 mb-2">Top clienți</h2>
          <ul className="space-y-2 text-sm">
            {loading ? (
              <li className="text-gray-500">Se încarcă...</li>
            ) : (
              topClients.map((c) => (
                <li key={c.name} className="flex items-center justify-between">
                  <span className="text-gray-700">{c.name}</span>
                  <span className="text-gray-900 font-medium">{c.value}</span>
                </li>
              ))
            )}
          </ul>
        </div>
        <div className="bg-white border rounded-xl p-6">
          <h2 className="font-semibold text-gray-900 mb-2">Total scadent</h2>
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="border rounded-lg p-4">
              <div className="text-xs text-gray-500">Azi</div>
              <div className="text-xl font-semibold text-gray-900">0</div>
              <div className="text-xs text-gray-500">Lei</div>
            </div>
            <div className="border rounded-lg p-4">
              <div className="text-xs text-gray-500">În 7 zile</div>
              <div className="text-xl font-semibold text-gray-900">0</div>
              <div className="text-xs text-gray-500">Lei</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

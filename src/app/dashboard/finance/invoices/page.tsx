'use client';

import { useMemo, useState } from 'react';

type Invoice = {
  id: string;
  no: string;
  date: string; // ISO
  client: string;
  total: number; // RON
  status: 'neincasata' | 'incasata' | 'anulata';
  dueInDays: number; // negative = overdue
};

const MOCK: Invoice[] = [
  { id: '1', no: 'INV-01216', date: '2025-08-02', client: 'MANFEST SRL', total: 10400, status: 'neincasata', dueInDays: -19 },
  { id: '2', no: 'INV-01198', date: '2025-08-10', client: 'ACME Construct', total: 3820, status: 'incasata', dueInDays: 0 },
  { id: '3', no: 'INV-01187', date: '2025-08-05', client: 'Delta Install', total: 6100, status: 'neincasata', dueInDays: -7 },
  { id: '4', no: 'INV-01176', date: '2025-07-29', client: 'TermoGlass', total: 2870, status: 'anulata', dueInDays: 0 },
];

function formatMoney(v: number) {
  return new Intl.NumberFormat('ro-RO').format(v) + ' Lei';
}

export default function FinanceInvoicesPage() {
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<'all' | Invoice['status']>('all');
  const [period, setPeriod] = useState<'30d' | '90d' | 'ytd'>('30d');
  const [openNew, setOpenNew] = useState(false);
  const [openPreview, setOpenPreview] = useState(false);

  // Form state for new invoice
  const [serie, setSerie] = useState('INV');
  const [numar, setNumar] = useState('0001');
  const today = new Date().toISOString().slice(0, 10);
  const [data, setData] = useState<string>(today);
  const [termenZile, setTermenZile] = useState<number>(7);
  const [moneda, setMoneda] = useState<'RON' | 'EUR'>('RON');
  const [limba, setLimba] = useState<'Romana' | 'Engleza'>('Romana');
  const [client, setClient] = useState('');
  const [cui, setCui] = useState('');
  const [observatii, setObservatii] = useState('');
  // Extra fields
  const [incasareConcomitenta, setIncasareConcomitenta] = useState(false);
  const [furnizatorCuCodFiscal, setFurnizatorCuCodFiscal] = useState(true);
  const [showDateAdditionale, setShowDateAdditionale] = useState(false);
  const [contractNr, setContractNr] = useState('');
  const [contractData, setContractData] = useState<string>('');
  const [delegat, setDelegat] = useState('');
  const [auto, setAuto] = useState('');
  const [mentiuni, setMentiuni] = useState('');
  type Item = { denumire: string; um: string; cant: number; pret: number; tva: number };
  const [items, setItems] = useState<Item[]>([{ denumire: '', um: 'buc', cant: 1, pret: 100, tva: 19 }]);

  const subtotal = items.reduce((s, it) => s + it.cant * it.pret, 0);
  const tvaVal = items.reduce((s, it) => s + (it.cant * it.pret * it.tva) / 100, 0);
  const total = subtotal + tvaVal;

  function addRow() {
    setItems((arr) => [...arr, { denumire: '', um: 'buc', cant: 1, pret: 0, tva: 19 }]);
  }
  function removeRow(idx: number) {
    setItems((arr) => arr.filter((_, i) => i !== idx));
  }
  function updateRow(idx: number, patch: Partial<Item>) {
    setItems((arr) => arr.map((it, i) => (i === idx ? { ...it, ...patch } : it)));
  }

  function openNewInvoice() {
    // reset minimal form for a fresh invoice
    setSerie('INV');
    setNumar('0001');
    setData(today);
    setTermenZile(7);
    setMoneda('RON');
    setLimba('Romana');
    setClient('');
    setCui('');
    setObservatii('');
    setIncasareConcomitenta(false);
    setFurnizatorCuCodFiscal(true);
    setShowDateAdditionale(false);
    setContractNr('');
    setContractData('');
    setDelegat('');
    setAuto('');
    setMentiuni('');
    setItems([{ denumire: '', um: 'buc', cant: 1, pret: 100, tva: 19 }]);
    setOpenNew(true);
  }

  function handleSaveInvoice() {
    // For now just show preview with entered data
    setOpenNew(false);
    setOpenPreview(true);
  }

  const filtered = useMemo(() => {
    const cutoff = new Date();
    if (period === '30d') cutoff.setDate(cutoff.getDate() - 30);
    else if (period === '90d') cutoff.setDate(cutoff.getDate() - 90);
    else cutoff.setMonth(0, 1); // ytd
    return MOCK.filter((i) => {
      const d = new Date(i.date);
      const matchPeriod = d >= cutoff;
      const matchStatus = status === 'all' || i.status === status;
      const matchQuery = !query || i.client.toLowerCase().includes(query.toLowerCase()) || i.no.toLowerCase().includes(query.toLowerCase());
      return matchPeriod && matchStatus && matchQuery;
    });
  }, [query, status, period]);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Financiar • Facturi</h1>
        <p className="mt-1 text-sm text-gray-600">Emitere, listă, status și scadențe.</p>
      </div>

      <div className="bg-white border rounded-xl p-6">
        {/* Filters */}
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between mb-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Caută</label>
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Client sau număr factură"
                className="w-full sm:w-64 rounded-md border-gray-300 text-gray-900 placeholder-gray-500 bg-white focus:border-blue-500 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full sm:w-40 rounded-md border-gray-300 text-gray-900 bg-white focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="all">Toate</option>
                <option value="neincasata">Neîncasată</option>
                <option value="incasata">Încasată</option>
                <option value="anulata">Anulată</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Perioadă</label>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as any)}
                className="w-full sm:w-40 rounded-md border-gray-300 text-gray-900 bg-white focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="30d">Ultimele 30 zile</option>
                <option value="90d">Ultimele 90 zile</option>
                <option value="ytd">An curent</option>
              </select>
            </div>
          </div>

          <div className="flex gap-2">
            <button className="px-3 py-2 text-sm font-medium rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50">Export</button>
            <button onClick={openNewInvoice} className="px-3 py-2 text-sm font-medium rounded-md bg-blue-600 text-white hover:bg-blue-700">Emite factură</button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-2 text-left font-medium text-gray-600">Nr</th>
                <th className="px-4 py-2 text-left font-medium text-gray-600">Data</th>
                <th className="px-4 py-2 text-left font-medium text-gray-600">Client</th>
                <th className="px-4 py-2 text-right font-medium text-gray-600">Total</th>
                <th className="px-4 py-2 text-left font-medium text-gray-600">Status</th>
                <th className="px-4 py-2 text-left font-medium text-gray-600">Scadență</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((i) => (
                <tr key={i.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2 font-medium text-gray-900">{i.no}</td>
                  <td className="px-4 py-2 text-gray-700">{new Date(i.date).toLocaleDateString('ro-RO')}</td>
                  <td className="px-4 py-2 text-gray-900">{i.client}</td>
                  <td className="px-4 py-2 text-right text-gray-900">{formatMoney(i.total)}</td>
                  <td className="px-4 py-2">
                    <span
                      className={
                        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ' +
                        (i.status === 'incasata'
                          ? 'bg-green-100 text-green-700'
                          : i.status === 'anulata'
                          ? 'bg-gray-100 text-gray-600'
                          : 'bg-orange-100 text-orange-700')
                      }
                    >
                      {i.status === 'incasata' ? 'Încasată' : i.status === 'anulata' ? 'Anulată' : 'Neîncasată'}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-gray-700">
                    {i.status === 'neincasata' ? (
                      <span className={i.dueInDays < 0 ? 'text-red-600' : 'text-gray-700'}>
                        {i.dueInDays < 0 ? `restanță ${-i.dueInDays}z` : `în ${i.dueInDays}z`}
                      </span>
                    ) : (
                      <span className="text-gray-500">—</span>
                    )}
                  </td>
                  <td className="px-4 py-2 text-right">
                    <button className="text-blue-600 hover:text-blue-800">Detalii</button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-500">Nicio factură în criteriile selectate.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Invoice Modal - detailed form */}
      {openNew && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-black/30" onClick={() => setOpenNew(false)} />
          <div className="relative z-10 w-full max-w-5xl rounded-xl border bg-white p-6 shadow-lg">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Emitere factură</h2>
                <p className="text-xs text-gray-500">Completează câmpurile apoi previzualizează factura.</p>
              </div>
              <button onClick={() => setOpenNew(false)} className="text-gray-500 hover:text-gray-700">Închide</button>
            </div>

            {/* Header fields */}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Serie</label>
                <input value={serie} onChange={(e) => setSerie(e.target.value)} className="w-full rounded-md border-gray-300 text-gray-900 placeholder-gray-500 bg-white focus:border-blue-500 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Număr</label>
                <input value={numar} onChange={(e) => setNumar(e.target.value)} className="w-full rounded-md border-gray-300 text-gray-900 placeholder-gray-500 bg-white" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Data</label>
                <input type="date" value={data} onChange={(e) => setData(e.target.value)} className="w-full rounded-md border-gray-300 text-gray-900 bg-white" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Termen scadență</label>
                <select value={termenZile} onChange={(e) => setTermenZile(parseInt(e.target.value))} className="w-full rounded-md border-gray-300 text-gray-900 bg-white">
                  <option value={0}>La vedere</option>
                  <option value={7}>7 zile</option>
                  <option value={14}>14 zile</option>
                  <option value={30}>30 zile</option>
                  <option value={45}>45 zile</option>
                  <option value={60}>60 zile</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Monedă</label>
                <select value={moneda} onChange={(e) => setMoneda(e.target.value as any)} className="w-full rounded-md border-gray-300 text-gray-900 bg-white">
                  <option value="RON">RON - Lei</option>
                  <option value="EUR">EUR - Euro</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Limbă</label>
                <select value={limba} onChange={(e) => setLimba(e.target.value as any)} className="w-full rounded-md border-gray-300 text-gray-900 bg-white">
                  <option value="Romana">Română</option>
                  <option value="Engleza">Engleză</option>
                </select>
              </div>
            </div>

            {/* Client */}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-gray-700 mb-1">Client</label>
                <input value={client} onChange={(e) => setClient(e.target.value)} className="w-full rounded-md border-gray-300 text-gray-900 placeholder-gray-500 bg-white" placeholder="Denumire client" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">CUI/CNP</label>
                <input value={cui} onChange={(e) => setCui(e.target.value)} className="w-full rounded-md border-gray-300 text-gray-900 placeholder-gray-500 bg-white" placeholder="RO123456" />
              </div>
            </div>

            {/* Quick options */}
            <div className="mt-2 flex flex-wrap items-center gap-6 text-sm">
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" className="rounded border-gray-300" checked={incasareConcomitenta} onChange={(e) => setIncasareConcomitenta(e.target.checked)} />
                <span>Încasare concomitentă</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input type="checkbox" className="rounded border-gray-300" checked={furnizatorCuCodFiscal} onChange={(e) => setFurnizatorCuCodFiscal(e.target.checked)} />
                <span>Furnizator cu cod fiscal</span>
              </label>
              <div className="relative">
                <button type="button" className="px-3 py-1.5 rounded-md border text-gray-700 hover:bg-gray-50" onClick={() => setShowDateAdditionale((v) => !v)}>
                  Date adiționale {showDateAdditionale ? '▲' : '▼'}
                </button>
              </div>
            </div>

            {showDateAdditionale && (
              <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Nr. contract</label>
                  <input value={contractNr} onChange={(e) => setContractNr(e.target.value)} className="w-full rounded-md border-gray-300 text-gray-900 placeholder-gray-500 bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Data contract</label>
                  <input type="date" value={contractData} onChange={(e) => setContractData(e.target.value)} className="w-full rounded-md border-gray-300 text-gray-900 bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Delegat</label>
                  <input value={delegat} onChange={(e) => setDelegat(e.target.value)} className="w-full rounded-md border-gray-300 text-gray-900 placeholder-gray-500 bg-white" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 mb-1">Auto</label>
                  <input value={auto} onChange={(e) => setAuto(e.target.value)} className="w-full rounded-md border-gray-300 text-gray-900 placeholder-gray-500 bg-white" />
                </div>
                <div className="md:col-span-4">
                  <label className="block text-xs font-medium text-gray-700 mb-1">Mentiuni</label>
                  <textarea rows={2} value={mentiuni} onChange={(e) => setMentiuni(e.target.value)} className="w-full rounded-md border-gray-300 text-gray-900 placeholder-gray-500 bg-white" placeholder="Alte detalii (ex: referință comandă, livrare, etc.)" />
                </div>
              </div>
            )}

            {/* Items grid */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-semibold text-gray-900">Denumire produse/servicii</label>
                <button onClick={addRow} className="text-sm text-blue-600 hover:text-blue-800">Adaugă rând</button>
              </div>
              <div className="rounded-lg border overflow-x-auto">
                <div className="min-w-[720px] grid grid-cols-12 gap-2 items-center px-3 py-2 bg-gray-50 text-xs text-gray-600">
                  <div className="col-span-5">Denumire</div>
                  <div className="col-span-1">U.M.</div>
                  <div className="col-span-1 text-right">Cant.</div>
                  <div className="col-span-2 text-right">Preț</div>
                  <div className="col-span-1 text-right">TVA %</div>
                  <div className="col-span-1 text-right">Valoare</div>
                  <div className="col-span-1"></div>
                </div>
                {items.map((it, idx) => (
                  <div key={idx} className="min-w-[720px] grid grid-cols-12 gap-2 items-center px-3 py-2 border-t">
                    <input value={it.denumire} onChange={(e) => updateRow(idx, { denumire: e.target.value })} className="col-span-5 rounded-md border-gray-300 text-gray-900 placeholder-gray-500 bg-white" placeholder="Produs / Serviciu" />
                    <input value={it.um} onChange={(e) => updateRow(idx, { um: e.target.value })} className="col-span-1 rounded-md border-gray-300 text-gray-900 bg-white" />
                    <input type="number" min={0} value={it.cant} onChange={(e) => updateRow(idx, { cant: parseFloat(e.target.value || '0') })} className="col-span-1 rounded-md border-gray-300 text-gray-900 bg-white text-right" />
                    <input type="number" min={0} value={it.pret} onChange={(e) => updateRow(idx, { pret: parseFloat(e.target.value || '0') })} className="col-span-2 rounded-md border-gray-300 text-gray-900 bg-white text-right" />
                    <input type="number" min={0} value={it.tva} onChange={(e) => updateRow(idx, { tva: parseFloat(e.target.value || '0') })} className="col-span-1 rounded-md border-gray-300 text-gray-900 bg-white text-right" />
                    <div className="col-span-1 text-right text-gray-900">{formatMoney(Math.round((it.cant * it.pret + (it.cant * it.pret * it.tva) / 100) * 100) / 100)}</div>
                    <div className="col-span-1 text-right">
                      <button onClick={() => removeRow(idx)} className="text-red-600 hover:text-red-800 text-sm">Șterge</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-gray-700 mb-1">Observații</label>
                <textarea value={observatii} onChange={(e) => setObservatii(e.target.value)} className="w-full rounded-md border-gray-300 text-gray-900 placeholder-gray-500 bg-white" rows={3} placeholder="Mesaj către client, condiții generale, etc." />
              </div>
              <div className="bg-gray-50 rounded-lg border p-4 text-sm">
                <div className="flex items-center justify-between"><span className="text-gray-600">Subtotal</span><span className="font-medium text-gray-900">{formatMoney(Math.round(subtotal))}</span></div>
                <div className="flex items-center justify-between"><span className="text-gray-600">TVA</span><span className="font-medium text-gray-900">{formatMoney(Math.round(tvaVal))}</span></div>
                <div className="mt-2 border-t pt-2 flex items-center justify-between"><span className="text-gray-900 font-semibold">Total</span><span className="text-gray-900 font-semibold">{formatMoney(Math.round(total))}</span></div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2">
              <button onClick={() => setOpenNew(false)} className="px-3 py-2 text-sm rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50">Anulează</button>
              <button onClick={handleSaveInvoice} className="px-3 py-2 text-sm rounded-md bg-blue-600 text-white hover:bg-blue-700">Previzualizează</button>
            </div>
          </div>
        </div>
      )}

      {/* Preview Modal */}
      {openPreview && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-2 sm:p-6">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpenPreview(false)} />
          <div className="relative z-10 w-full max-w-5xl rounded-xl border bg-white shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <div className="flex items-center gap-3">
                <h3 className="text-base font-semibold text-gray-900">Previzualizare factură</h3>
                <span className="text-xs text-gray-500">{serie}-{numar} • {new Date(data).toLocaleDateString('ro-RO')}</span>
              </div>
              <div className="flex gap-2">
                <button className="px-3 py-1.5 text-sm rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50">Trimite email</button>
                <button onClick={() => setOpenPreview(false)} className="px-3 py-1.5 text-sm rounded-md bg-blue-600 text-white hover:bg-blue-700">Salvează</button>
              </div>
            </div>
            <div className="flex">
              {/* Left panel options */}
              <div className="hidden sm:block w-64 border-r p-4 space-y-4 text-sm">
                <div>
                  <div className="text-gray-900 font-medium mb-1">Personalizare</div>
                  <div className="text-gray-500">Mesaj email, observații</div>
                </div>
                <div>
                  <div className="text-gray-900 font-medium mb-1">Document</div>
                  <div className="text-gray-500">Format A4, șablon implicit</div>
                </div>
              </div>
              {/* Document preview */}
              <div className="flex-1 p-4 sm:p-6 overflow-auto">
                <div className="mx-auto bg-white border shadow-sm p-6 max-w-[800px]">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-xl font-bold">FACTURA</div>
                      <div className="text-sm text-gray-500">Data: {new Date(data).toLocaleDateString('ro-RO')}</div>
                      <div className="text-sm text-gray-500">Scadență: {new Date(new Date(data).getTime() + termenZile * 86400000).toLocaleDateString('ro-RO')}</div>
                      <div className="text-sm text-gray-500">Monedă: {moneda} • Limba: {limba}</div>
                      {incasareConcomitenta && (
                        <div className="mt-1 inline-block text-xs px-2 py-0.5 rounded bg-green-100 text-green-700">Încasare concomitentă</div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-gray-500 text-sm">Serie / Nr</div>
                      <div className="font-semibold text-gray-900">{serie} / {numar}</div>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="font-medium text-gray-900">Furnizor</div>
                      <div className="text-gray-600">IntraConstruct SRL</div>
                      <div className="text-gray-500">CUI: {furnizatorCuCodFiscal ? 'RO00000000' : '—'}</div>
                      <div className="text-gray-500">IBAN: RO00BANK0000000000</div>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">Client</div>
                      <div className="text-gray-600">{client || '—'}</div>
                      <div className="text-gray-500">CUI/CNP: {cui || '—'}</div>
                    </div>
                  </div>

                  <div className="mt-6 overflow-x-auto">
                    <table className="min-w-full text-sm border">
                      <thead>
                        <tr className="bg-gray-50 text-gray-600">
                          <th className="px-3 py-2 text-left">#</th>
                          <th className="px-3 py-2 text-left">Denumire</th>
                          <th className="px-3 py-2 text-left">U.M.</th>
                          <th className="px-3 py-2 text-right">Cant.</th>
                          <th className="px-3 py-2 text-right">Preț</th>
                          <th className="px-3 py-2 text-right">TVA %</th>
                          <th className="px-3 py-2 text-right">Valoare</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((it, idx) => (
                          <tr key={idx} className="border-t">
                            <td className="px-3 py-2">{idx + 1}</td>
                            <td className="px-3 py-2">{it.denumire || '—'}</td>
                            <td className="px-3 py-2">{it.um}</td>
                            <td className="px-3 py-2 text-right">{it.cant}</td>
                            <td className="px-3 py-2 text-right">{formatMoney(it.pret)}</td>
                            <td className="px-3 py-2 text-right">{it.tva}%</td>
                            <td className="px-3 py-2 text-right">{formatMoney(Math.round((it.cant * it.pret + (it.cant * it.pret * it.tva) / 100)))}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="mt-4 flex items-start justify-between text-sm">
                    <div className="w-1/2 pr-6">
                      <div className="font-medium text-gray-900">Observații</div>
                      <div className="text-gray-600 whitespace-pre-wrap min-h-[48px]">{observatii || '—'}</div>
                      {(contractNr || contractData || delegat || auto || mentiuni) && (
                        <div className="mt-4">
                          <div className="font-medium text-gray-900">Date adiționale</div>
                          <div className="text-gray-600 space-y-1">
                            {contractNr && <div>Nr. contract: {contractNr}</div>}
                            {contractData && <div>Data contract: {new Date(contractData).toLocaleDateString('ro-RO')}</div>}
                            {delegat && <div>Delegat: {delegat}</div>}
                            {auto && <div>Auto: {auto}</div>}
                            {mentiuni && <div>Mentiuni: {mentiuni}</div>}
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="w-1/2 pl-6">
                      <div className="bg-gray-50 rounded-lg border p-4">
                        <div className="flex items-center justify-between"><span className="text-gray-600">Subtotal</span><span className="font-medium text-gray-900">{formatMoney(Math.round(subtotal))}</span></div>
                        <div className="flex items-center justify-between"><span className="text-gray-600">TVA</span><span className="font-medium text-gray-900">{formatMoney(Math.round(tvaVal))}</span></div>
                        <div className="mt-2 border-t pt-2 flex items-center justify-between"><span className="text-gray-900 font-semibold">Total</span><span className="text-gray-900 font-semibold">{formatMoney(Math.round(total))}</span></div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 text-xs text-gray-500 border-t pt-3">
                    Aceasta este o previzualizare. După salvare, se poate trimite pe email sau descărca PDF.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

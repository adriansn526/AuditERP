"use client";
import { useState } from 'react';
import supplier from '@/config/supplier';

type Item = { denumire: string; um: string; cant: number; pret: number; tva: number };

function formatMoney(v: number) {
  return new Intl.NumberFormat('ro-RO').format(v) + ' Lei';
}

export default function IssueInvoicePage() {
  // Header fields
  const [serie, setSerie] = useState('INV');
  const [numar, setNumar] = useState('0001');
  const today = new Date().toISOString().slice(0, 10);
  const [data, setData] = useState<string>(today);
  const [termenZile, setTermenZile] = useState<number>(7);
  const [moneda, setMoneda] = useState<'RON' | 'EUR'>('RON');
  const [limba, setLimba] = useState<'Romana' | 'Engleza'>('Romana');

  // Client
  const [client, setClient] = useState('');
  const [cui, setCui] = useState('');

  // Quick options & additional
  const [incasareConcomitenta, setIncasareConcomitenta] = useState(false);
  const [furnizatorCuCodFiscal, setFurnizatorCuCodFiscal] = useState(true);
  const [showDateAdditionale, setShowDateAdditionale] = useState(false);
  const [contractNr, setContractNr] = useState('');
  const [contractData, setContractData] = useState<string>('');
  const [delegat, setDelegat] = useState('');
  const [auto, setAuto] = useState('');
  const [mentiuni, setMentiuni] = useState('');
  const [observatii, setObservatii] = useState('');

  // Items
  const [items, setItems] = useState<Item[]>([{ denumire: '', um: 'buc', cant: 1, pret: 100, tva: 19 }]);
  function addRow() { setItems((arr) => [...arr, { denumire: '', um: 'buc', cant: 1, pret: 0, tva: 19 }]); }
  function removeRow(idx: number) { setItems((arr) => arr.filter((_, i) => i !== idx)); }
  function updateRow(idx: number, patch: Partial<Item>) { setItems((arr) => arr.map((it, i) => i === idx ? { ...it, ...patch } : it)); }

  const subtotal = items.reduce((s, it) => s + it.cant * it.pret, 0);
  const tvaVal = items.reduce((s, it) => s + (it.cant * it.pret * it.tva) / 100, 0);
  const total = subtotal + tvaVal;

  // Preview state
  const [openPreview, setOpenPreview] = useState(false);
  const [compact, setCompact] = useState(false);

  function handlePreview() {
    setOpenPreview(true);
  }

  return (
    <div className="p-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Emitere • Factură</h1>
          <p className="text-sm text-gray-600">Completează câmpurile și previzualizează documentul.</p>
        </div>
      </div>

      {/* Header fields */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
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
      <div className="mt-2 flex flex-wrap items-center gap-6 text-sm text-gray-700">
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" className="rounded border-gray-300 accent-blue-600 focus:ring-2 focus:ring-blue-500" checked={incasareConcomitenta} onChange={(e) => setIncasareConcomitenta(e.target.checked)} />
          <span className="text-gray-700">Încasare concomitentă</span>
        </label>
        <label className="inline-flex items-center gap-2">
          <input type="checkbox" className="rounded border-gray-300 accent-blue-600 focus:ring-2 focus:ring-blue-500" checked={furnizatorCuCodFiscal} onChange={(e) => setFurnizatorCuCodFiscal(e.target.checked)} />
          <span className="text-gray-700">Furnizator cu cod fiscal</span>
        </label>
        <div className="relative">
          <button type="button" className="px-3 py-1.5 rounded-md border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500" onClick={() => setShowDateAdditionale((v) => !v)}>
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
          <div className="min-w-[720px] grid grid-cols-12 gap-2 items-center px-3 py-2 bg-gray-50 text-xs text-gray-700">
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
        <button onClick={handlePreview} className="px-3 py-2 text-sm rounded-md bg-blue-600 text-white hover:bg-blue-700">Previzualizează</button>
      </div>

      {/* Preview Modal */}
      {openPreview && (
        <div className="fixed inset-0 z-50 flex items-start justify-center p-2 sm:p-6">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpenPreview(false)} />
          <div className="relative z-10 w-full max-w-5xl rounded-xl border bg-white shadow-2xl">
            <div className="flex items-center justify-between px-4 py-3 border-b print:hidden">
              <div className="flex items-center gap-3">
                <h3 className="text-base font-semibold text-gray-900">Previzualizare factură</h3>
                <span className="text-xs text-gray-500">{serie}-{numar} • {new Date(data).toLocaleDateString('ro-RO')}</span>
              </div>
              <div className="flex gap-2">
                <button type="button" className="px-3 py-1.5 text-sm rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50" onClick={() => setCompact((v) => !v)}>{compact ? 'Mod detaliat' : 'Mod compact'}</button>
                <button type="button" className="px-3 py-1.5 text-sm rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50" onClick={() => window.print()}>Printează</button>
                <button type="button" className="px-3 py-1.5 text-sm rounded-md border border-gray-300 text-gray-400 cursor-not-allowed" disabled>Descarcă PDF</button>
                <button className="px-3 py-1.5 text-sm rounded-md border border-gray-300 text-gray-700 hover:bg-gray-50">Trimite email</button>
                <button onClick={() => setOpenPreview(false)} className="px-3 py-1.5 text-sm rounded-md bg-blue-600 text-white hover:bg-blue-700">Salvează</button>
              </div>
            </div>
            <div className="flex">
              {/* Left panel options */}
              <div className="hidden sm:block w-64 border-r p-4 space-y-4 text-sm print:hidden">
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
                <div className={`mx-auto bg-white border shadow-md rounded-lg ${compact ? 'p-4 sm:p-6' : 'p-6 sm:p-8'} max-w-[800px] print:shadow-none print:border-0 print:p-0`}>
                  <div className="flex items-start justify-between">
                    <div>
                      <div className={`${compact ? 'text-xl' : 'text-2xl'} font-bold tracking-tight text-gray-900`}>FACTURA</div>
                      <div className={`mt-1 ${compact ? 'text-xs' : 'text-sm'} text-gray-600`}>Data: {new Date(data).toLocaleDateString('ro-RO')}</div>
                      <div className={`${compact ? 'text-xs' : 'text-sm'} text-gray-600`}>Scadență: {new Date(new Date(data).getTime() + termenZile * 86400000).toLocaleDateString('ro-RO')}</div>
                      <div className={`${compact ? 'text-xs' : 'text-sm'} text-gray-600`}>Monedă: {moneda} • Limba: {limba}</div>
                      {incasareConcomitenta && (
                        <div className="mt-2 inline-flex items-center text-xs px-2 py-0.5 rounded-full bg-green-100 text-green-700 border border-green-200">Încasare concomitentă</div>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-xs uppercase tracking-wide text-gray-500">Serie / Nr</div>
                      <div className="mt-1 text-lg font-semibold text-gray-900">{serie} / {numar}</div>
                      {supplier.logoPath && (
                        <div className="mt-3">
                          <img src={supplier.logoPath} alt={supplier.name} className="inline-block h-8 w-auto" />
                        </div>
                      )}
                    </div>
                  </div>

                  <div className={`mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 ${compact ? 'text-xs' : 'text-sm'}`}>
                    <div className="rounded-lg border bg-gray-50 p-4">
                      <div className="text-xs uppercase tracking-wide text-gray-500">Furnizor</div>
                      <div className="mt-1 font-medium text-gray-900">{supplier.name}</div>
                      <div className="mt-1 text-gray-600">CUI: {furnizatorCuCodFiscal ? supplier.cui : '—'}</div>
                      <div className="text-gray-600">IBAN: {supplier.iban}</div>
                      {supplier.address && <div className="text-gray-600">{supplier.address}</div>}
                    </div>
                    <div className="rounded-lg border bg-gray-50 p-4">
                      <div className="text-xs uppercase tracking-wide text-gray-500">Client</div>
                      <div className="mt-1 font-medium text-gray-900 break-words">{client || '—'}</div>
                      <div className="mt-1 text-gray-600 break-words">CUI/CNP: {cui || '—'}</div>
                    </div>
                  </div>

                  <div className="mt-6 overflow-x-auto">
                    <table className={`min-w-full ${compact ? 'text-xs' : 'text-sm'} border rounded-lg overflow-hidden`}>
                      <thead>
                        <tr className="bg-gray-50 text-gray-700 font-medium uppercase text-xs tracking-wide">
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
                          <tr key={idx} className="border-t odd:bg-white even:bg-gray-50">
                            <td className="px-3 py-2">{idx + 1}</td>
                            <td className="px-3 py-2">{it.denumire || '—'}</td>
                            <td className="px-3 py-2">{it.um}</td>
                            <td className="px-3 py-2 text-right font-mono">{it.cant}</td>
                            <td className="px-3 py-2 text-right font-mono">{formatMoney(it.pret)}</td>
                            <td className="px-3 py-2 text-right font-mono">{it.tva}%</td>
                            <td className="px-3 py-2 text-right font-mono">{formatMoney(Math.round((it.cant * it.pret + (it.cant * it.pret * it.tva) / 100)))}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className={`mt-4 flex items-start justify-between ${compact ? 'text-xs' : 'text-sm'}`}>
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
                      <div className="bg-white rounded-lg border ring-1 ring-gray-100 p-4">
                        <div className="flex items-center justify-between"><span className="text-gray-600">Subtotal</span><span className="font-medium text-gray-900 font-mono">{formatMoney(Math.round(subtotal))}</span></div>
                        <div className="flex items-center justify-between"><span className="text-gray-600">TVA</span><span className="font-medium text-gray-900 font-mono">{formatMoney(Math.round(tvaVal))}</span></div>
                        <div className="mt-3 border-t pt-3 flex items-center justify-between">
                          <span className="text-gray-900 font-semibold">Total</span>
                          <span className="text-xl font-bold text-gray-900 font-mono">{formatMoney(Math.round(total))}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 text-xs text-gray-600 border-t pt-3 flex items-start gap-2 print:hidden">
                    <svg className="w-4 h-4 text-gray-400 mt-0.5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M18 10A8 8 0 11.001 10 8 8 0 0118 10zM9 9V5h2v6H9V9zm2 6H9v-2h2v2z" clipRule="evenodd"/></svg>
                    <span>Acesta este un preview. După salvare, vei putea trimite pe email sau descărca PDF.</span>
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

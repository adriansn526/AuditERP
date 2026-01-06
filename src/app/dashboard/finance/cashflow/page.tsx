'use client';

export default function FinanceCashflowPage() {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Financiar • Cashflow</h1>
      <p className="text-gray-600 mb-6">Flux de numerar: proiecții vs realizat, intrări/ieșiri.</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border rounded-xl p-6">
          <h2 className="font-semibold text-gray-900 mb-2">Evoluție pe perioade</h2>
          <p className="text-sm text-gray-600">Placeholder grafic linie/zonă.</p>
        </div>
        <div className="bg-white border rounded-xl p-6">
          <h2 className="font-semibold text-gray-900 mb-2">Breakdown intrări/ieșiri</h2>
          <p className="text-sm text-gray-600">Placeholder bar chart și listă categorii.</p>
        </div>
      </div>
    </div>
  );
}

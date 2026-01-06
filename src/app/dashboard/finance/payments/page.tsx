'use client';

export default function FinancePaymentsPage() {
  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Financiar • Plăți & Încasări</h1>
        <p className="mt-1 text-sm text-gray-600">Registru mișcări, reconciliere și metode de plată.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border rounded-xl p-6">
          <h2 className="font-semibold text-gray-900 mb-2">Plăți recente</h2>
          <p className="text-sm text-gray-600">Placeholder tabel plăți.</p>
        </div>
        <div className="bg-white border rounded-xl p-6">
          <h2 className="font-semibold text-gray-900 mb-2">Încasări recente</h2>
          <p className="text-sm text-gray-600">Placeholder tabel încasări.</p>
        </div>
      </div>
    </div>
  );
}

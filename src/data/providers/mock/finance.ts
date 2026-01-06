import type { FinanceKpis, UnpaidInvoice, FinanceActivity } from '@/data/types';

export async function getKpisMock({ range }: { range: 'curent' | '7d' | '30d' | '90d' }): Promise<FinanceKpis> {
  try {
    if (typeof window !== 'undefined') {
      const res = await fetch(`/api/finance/kpis?range=${range}`);
      if (res.ok) return (await res.json()) as FinanceKpis;
    }
  } catch {}
  return { sales: '83 427 Lei', receivables: '41 200 Lei', unpaidTotal: '83 427 Lei', cash: null };
}

export async function listUnpaidMock(_: { range: 'curent' | '7d' | '30d' | '90d' }): Promise<UnpaidInvoice[]> {
  try {
    if (typeof window !== 'undefined') {
      const res = await fetch('/api/finance/unpaid');
      if (res.ok) {
        const json = await res.json();
        return (json.data || []) as UnpaidInvoice[];
      }
    }
  } catch {}
  return [
    { no: 'INV-01216', client: 'MANFEST SRL', total: '10.400 RON', due: 'de 19z', link: '#' },
    { no: 'OMD-0012', client: 'TENVITER IMARASEL', total: '8.000 RON', due: 'de 12z', link: '#' },
    { no: 'OMD-0184', client: 'SWISS AVANMET', total: '6.100 RON', due: 'de 7z', link: '#' },
  ];
}

export async function listActivityMock(_: { range: 'curent' | '7d' | '30d' | '90d' }): Promise<FinanceActivity[]> {
  try {
    if (typeof window !== 'undefined') {
      const res = await fetch('/api/finance/activity');
      if (res.ok) {
        const json = await res.json();
        return (json.data || []) as FinanceActivity[];
      }
    }
  } catch {}
  return [
    { type: 'Emitere Factură', ref: 'OMD01216', at: 'azi, 09:21' },
    { type: 'Încasare', ref: 'OP 10210', at: 'ieri, 15:09' },
    { type: 'Notificare client', ref: 'OMD01205', at: 'ieri, 09:25' },
  ];
}

export async function listTopClientsMock(_: { range: 'curent' | '7d' | '30d' | '90d' }): Promise<Array<{ name: string; value: string }>> {
  try {
    if (typeof window !== 'undefined') {
      const res = await fetch('/api/finance/top-clients');
      if (res.ok) {
        const json = await res.json();
        return (json.data || []) as Array<{ name: string; value: string }>;
      }
    }
  } catch {}
  return [
    { name: 'ACME Construct', value: '34.120 RON' },
    { name: 'Delta Install', value: '21.840 RON' },
    { name: 'TermoGlass', value: '18.920 RON' },
  ];
}

export async function listTopProductsMock(_: { range: 'curent' | '7d' | '30d' | '90d' }): Promise<Array<{ name: string; value: string }>> {
  try {
    if (typeof window !== 'undefined') {
      const res = await fetch('/api/finance/top-products');
      if (res.ok) {
        const json = await res.json();
        return (json.data || []) as Array<{ name: string; value: string }>;
      }
    }
  } catch {}
  return [
    { name: 'Fereastră PVC 76mm', value: '12.430 RON' },
    { name: 'Ușă termoizolantă', value: '9.870 RON' },
    { name: 'Montaj premium', value: '7.120 RON' },
  ];
}

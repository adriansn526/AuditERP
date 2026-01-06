import type { Offer } from '@/data/types';

export async function listOffersMock(): Promise<Offer[]> {
  try {
    if (typeof window !== 'undefined') {
      const res = await fetch('/api/offers');
      if (res.ok) {
        const json = await res.json();
        return (json.data || []) as Offer[];
      }
    }
  } catch {}
  // Fallback
  return [
    { nr: 'OF-0001', client: 'ACME SRL', total: 12450, currency: 'RON', status: 'Trimisă' },
    { nr: 'OF-0002', client: 'TermoTemp SRL', total: 7980, currency: 'RON', status: 'În lucru' },
    { nr: 'OF-0003', client: 'SOTEC GRUP SRL', total: 23200, currency: 'RON', status: 'Acceptată' },
  ];
}

export async function createOfferMock(payload: any): Promise<{ id: string; nr: string }> {
  const res = await fetch('/api/offers', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error('createOffer failed');
  return res.json();
}

export async function updateOfferMock(id: string, payload: any): Promise<{ id: string; nr: string }> {
  const res = await fetch(`/api/offers/${id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error('updateOffer failed');
  return res.json();
}

export async function getOfferMock(id: string): Promise<any> {
  const res = await fetch(`/api/offers/${id}`);
  if (!res.ok) throw new Error('getOffer failed');
  return res.json();
}

export async function sendOfferMock(id: string): Promise<{ ok: true }> {
  const res = await fetch(`/api/offers/${id}/send`, { method: 'POST' });
  if (!res.ok) throw new Error('sendOffer failed');
  return res.json();
}

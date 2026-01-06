import type { Client } from '@/data/types';

export async function searchClientsMock(params: { q: string }): Promise<Client[]> {
  const q = (params.q || '').toLowerCase();
  try {
    const res = await fetch(`/api/crm/clients?q=${encodeURIComponent(q)}`);
    if (!res.ok) throw new Error('Network error');
    const json = await res.json();
    return (json.data as Client[]).filter(
      (c) => !q || c.name.toLowerCase().includes(q) || (c.cui || '').toLowerCase().includes(q)
    );
  } catch {
    // Fallback static data
    const data: Client[] = [
      { id: 'CL-001', name: 'ACME Construct SRL', cui: 'RO12345678', email: 'contact@acme.ro', contact: 'Ionescu Mihai', address: 'București' },
      { id: 'CL-002', name: 'TermoTemp SRL', cui: 'RO23456789', email: 'office@termotemp.ro', contact: 'Popa Ana', address: 'Cluj-Napoca' },
      { id: 'CL-003', name: 'SOTEC GRUP SRL', cui: 'RO34567890', email: 'sales@sotec.ro', contact: 'Munteanu Radu', address: 'Timișoara' },
    ];
    return data.filter(
      (c) => !q || c.name.toLowerCase().includes(q) || (c.cui || '').toLowerCase().includes(q)
    );
  }
}

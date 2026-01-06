import type { Service } from '@/data/types';

export async function listServicesMock(): Promise<Service[]> {
  try {
    if (typeof window !== 'undefined') {
      const res = await fetch('/api/services');
      if (res.ok) {
        const json = await res.json();
        return (json.data || []) as Service[];
      }
    }
  } catch {}
  return [
    { code: 'SVC-001', name: 'Montaj fereastră', price: '300.00 RON', unit: 'lucrare' },
    { code: 'SVC-002', name: 'Consultanță tehnică', price: '150.00 RON', unit: 'ora' },
    { code: 'SVC-003', name: 'Mentenanță lunară', price: '500.00 RON', unit: 'abonament' },
  ];
}

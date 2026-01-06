import type { Product } from '@/data/types';

export async function listProductsMock(): Promise<Product[]> {
  try {
    if (typeof window !== 'undefined') {
      const res = await fetch('/api/products');
      if (res.ok) {
        const json = await res.json();
        return (json.data || []) as Product[];
      }
    }
  } catch {}
  return [
    { sku: 'ITC-001', name: 'Ciment 40kg', price: '32.50 RON', stock: 120 },
    { sku: 'ITC-002', name: 'Nisip 1mc', price: '90.00 RON', stock: 25 },
    { sku: 'ITC-003', name: 'Fier Beton 12mm', price: '14.00 RON/m', stock: 600 },
  ];
}

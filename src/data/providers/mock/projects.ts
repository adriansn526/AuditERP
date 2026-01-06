import type { Project } from '@/data/types';

export async function listProjectsMock(): Promise<Project[]> {
  try {
    if (typeof window !== 'undefined') {
      const res = await fetch('/api/projects');
      if (res.ok) {
        const json = await res.json();
        return (json.data || []) as Project[];
      }
    }
  } catch {}
  return [
    { id: 'PRJ-001', name: 'Bloc Rezidențial A', status: 'În execuție', progress: 65 },
    { id: 'PRJ-002', name: 'Hala Industrială', status: 'Planificare', progress: 20 },
    { id: 'PRJ-003', name: 'Clădire Birouri', status: 'Recepție', progress: 95 },
  ];
}

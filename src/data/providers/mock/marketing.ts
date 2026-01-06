import type { MarketingStats, Campaign, TimeRange } from '@/data/types';

// Prefer MSW-backed network mocks when available; fall back to local generation
export async function getStatsMock({ range }: { range: TimeRange; platform?: string }): Promise<MarketingStats> {
  try {
    if (typeof window !== 'undefined') {
      const res = await fetch(`/api/marketing/stats?range=${range}`);
      if (res.ok) return (await res.json()) as MarketingStats;
    }
  } catch {}
  // Local fallback
  const factor = range === '7d' ? 0.25 : range === '30d' ? 1 : range === '90d' ? 3 : 5;
  const baseClicks = 4800;
  const impressions = Math.round(120000 * factor);
  const clicks = Math.round(baseClicks * factor);
  const ctr = impressions ? +(100 * (clicks / impressions)).toFixed(2) : 0;
  const spend = +(3456.78 * factor).toFixed(2);
  return { clicks, impressions, ctr, spend, conversions: Math.round(120 * factor), revenue: +(spend * 4.2).toFixed(2) };
}

export async function listCampaignsMock({}: { range: TimeRange; platform?: string }): Promise<Campaign[]> {
  try {
    if (typeof window !== 'undefined') {
      const res = await fetch('/api/marketing/campaigns');
      if (res.ok) {
        const json = await res.json();
        return (json.data || []) as Campaign[];
      }
    }
  } catch {}
  // Local fallback
  return [
    { id: 'C-001', platform: 'Google Ads', name: 'Construcții Rezidențiale - București', status: 'active', clicks: 1200, impressions: 54000, ctr: 2.22, spend: 1640 },
    { id: 'C-002', platform: 'Facebook', name: 'Renovări Apartamente - Video', status: 'active', clicks: 820, impressions: 31000, ctr: 2.65, spend: 980 },
    { id: 'C-003', platform: 'LinkedIn', name: 'Proiecte Comerciale B2B', status: 'paused', clicks: 210, impressions: 5400, ctr: 3.89, spend: 760 },
    { id: 'C-004', platform: 'Instagram', name: 'Inspirație Design Interior', status: 'active', clicks: 560, impressions: 19400, ctr: 2.88, spend: 540 },
  ];
}

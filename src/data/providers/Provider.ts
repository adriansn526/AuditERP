import type { TimeRange, MarketingStats, Campaign as MarketingCampaign, Offer, Project, Product, Service, FinanceKpis, UnpaidInvoice, FinanceActivity, Client } from '@/data/types';

export interface MarketingProvider {
  getStats: (params: { range: TimeRange; platform?: string }) => Promise<MarketingStats>;
  listCampaigns: (params: { range: TimeRange; platform?: string }) => Promise<MarketingCampaign[]>;
}

export interface DataProvider {
  marketing: MarketingProvider;
  crm: {
    searchClients: (params: { q: string }) => Promise<Client[]>;
  };
  offers: {
    list: () => Promise<Offer[]>;
    create: (payload: any) => Promise<{ id: string; nr: string }>;
    update: (id: string, payload: any) => Promise<{ id: string; nr: string }>;
    get: (id: string) => Promise<any>;
    send: (id: string) => Promise<{ ok: true }>;
  };
  projects: {
    list: () => Promise<Project[]>;
  };
  products: {
    list: () => Promise<Product[]>;
  };
  services: {
    list: () => Promise<Service[]>;
  };
  finance: {
    getKpis: (params: { range: 'curent' | '7d' | '30d' | '90d' }) => Promise<FinanceKpis>;
    listUnpaid: (params: { range: 'curent' | '7d' | '30d' | '90d' }) => Promise<UnpaidInvoice[]>;
    listActivity: (params: { range: 'curent' | '7d' | '30d' | '90d' }) => Promise<FinanceActivity[]>;
    listTopClients: (params: { range: 'curent' | '7d' | '30d' | '90d' }) => Promise<Array<{ name: string; value: string }>>;
    listTopProducts: (params: { range: 'curent' | '7d' | '30d' | '90d' }) => Promise<Array<{ name: string; value: string }>>;
  };
}

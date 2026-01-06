export type TimeRange = '7d' | '30d' | '90d' | '180d';

export type MarketingStats = {
  clicks: number;
  impressions: number;
  ctr: number; // percentage (0-100)
  spend: number; // in default currency
  conversions?: number;
  revenue?: number;
};

export type Campaign = {
  id: string;
  platform: 'Google Ads' | 'Facebook' | 'LinkedIn' | 'Instagram' | 'TikTok' | 'Other';
  name: string;
  status: 'active' | 'paused' | 'draft';
  clicks: number;
  impressions: number;
  ctr: number;
  spend: number;
};

export type InvoiceItem = { denumire: string; um: string; cant: number; pret: number; tva: number };
export type Invoice = {
  id: string;
  serie: string;
  numar: string;
  date: string; // ISO date
  client: string;
  total: number;
  moneda: 'RON' | 'EUR';
  items: InvoiceItem[];
};

// Offers, Projects, Products (for dashboards)
export type Offer = { nr: string; client: string; total: number; currency: 'RON' | 'EUR'; status: 'Trimisă' | 'În lucru' | 'Acceptată' | 'Respinsă' };
export type Project = { id: string; name: string; status: 'Planificare' | 'În execuție' | 'Recepție'; progress: number };
export type Product = { sku: string; name: string; price: string; stock: number };
export type Service = { code: string; name: string; price: string; unit?: 'ora' | 'lucrare' | 'abonament' | string };

// CRM / Clients
export type Client = {
  id: string;
  name: string;
  cui?: string;
  email?: string;
  contact?: string;
  address?: string;
};

// Finance dashboard types
export type FinanceKpis = {
  sales: string; // formatted with unit
  receivables: string; // formatted
  unpaidTotal: string; // formatted
  cash?: string | null;
};
export type UnpaidInvoice = { no: string; client: string; total: string; due: string; link: string };
export type FinanceActivity = { type: string; ref: string; at: string };

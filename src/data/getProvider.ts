import type { DataProvider } from '@/data/providers/Provider';
import { getStatsMock, listCampaignsMock } from '@/data/providers/mock/marketing';
import { listOffersMock, createOfferMock, updateOfferMock, getOfferMock, sendOfferMock } from '@/data/providers/mock/offers';
import { listProjectsMock } from '@/data/providers/mock/projects';
import { listProductsMock } from '@/data/providers/mock/products';
import { listServicesMock } from '@/data/providers/mock/services';
import { getKpisMock, listUnpaidMock, listActivityMock, listTopClientsMock, listTopProductsMock } from '@/data/providers/mock/finance';
import { searchClientsMock } from '@/data/providers/mock/crm';

let cached: DataProvider | null = null;

export function getProvider(): DataProvider {
  if (cached) return cached;

  const mode = process.env.NEXT_PUBLIC_DATA_PROVIDER || 'mock';

  if (mode === 'mock') {
    cached = {
      marketing: {
        getStats: getStatsMock,
        listCampaigns: listCampaignsMock,
      },
      crm: {
        searchClients: searchClientsMock,
      },
      offers: {
        list: listOffersMock,
        create: createOfferMock,
        update: updateOfferMock,
        get: getOfferMock,
        send: sendOfferMock,
      },
      projects: {
        list: listProjectsMock,
      },
      products: {
        list: listProductsMock,
      },
      services: {
        list: listServicesMock,
      },
      finance: {
        getKpis: getKpisMock,
        listUnpaid: listUnpaidMock,
        listActivity: listActivityMock,
        listTopClients: listTopClientsMock,
        listTopProducts: listTopProductsMock,
      },
    };
    return cached;
  }

  // TODO: wire ERPNext provider when backend is ready
  cached = {
    marketing: {
      getStats: getStatsMock,
      listCampaigns: listCampaignsMock,
    },
    crm: { searchClients: searchClientsMock },
    offers: { list: listOffersMock, create: createOfferMock, update: updateOfferMock, get: getOfferMock, send: sendOfferMock },
    projects: { list: listProjectsMock },
    products: { list: listProductsMock },
    services: { list: listServicesMock },
    finance: {
      getKpis: getKpisMock,
      listUnpaid: listUnpaidMock,
      listActivity: listActivityMock,
      listTopClients: listTopClientsMock,
      listTopProducts: listTopProductsMock,
    },
  };
  return cached;
}

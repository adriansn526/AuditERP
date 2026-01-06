'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Fragment, useState } from 'react';
import type React from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  HomeIcon,
  ChartBarIcon,
  UsersIcon,
  CurrencyDollarIcon,
  MegaphoneIcon,
  FolderIcon,
  CogIcon,
  XMarkIcon,
  ChevronDownIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import { cn } from '@/lib/utils';
import api from '@/lib/apiClient';
import { useEffect } from 'react';

const navigation = [
  { name: 'Overview', href: '/dashboard/overview', icon: HomeIcon },
  // Analytics va fi acum sub Marketing
  { name: 'CRM', href: '/dashboard/crm', icon: UsersIcon },
  { name: 'Financiar', href: '/dashboard/finance', icon: CurrencyDollarIcon },
  { name: 'Marketing', href: '/dashboard/marketing', icon: MegaphoneIcon },
  { name: 'Oferte', href: '/dashboard/oferte', icon: FolderIcon },
  { name: 'Produse', href: '/dashboard/produse', icon: FolderIcon },
  { name: 'Servicii', href: '/dashboard/servicii', icon: FolderIcon },
  { name: 'Proiecte', href: '/dashboard/proiecte', icon: FolderIcon },
  { name: 'Setări', href: '/dashboard/settings', icon: CogIcon },
];


interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export default function Sidebar({ sidebarOpen, setSidebarOpen }: SidebarProps) {
  const pathname = usePathname();
  const [marketingOpen, setMarketingOpen] = useState(() => pathname.startsWith('/dashboard/marketing'));
  const [financeOpen, setFinanceOpen] = useState(() => pathname.startsWith('/dashboard/finance'));
  const [allowedModules, setAllowedModules] = useState<string[] | null>(null);
  const [tenants, setTenants] = useState<Array<{ id: string; name: string }>>([]);
  const [activeTenantId, setActiveTenantId] = useState<string | null>(null);
  const [isSuperAdmin, setIsSuperAdmin] = useState<boolean>(false);

  // Load tenants and initialize active tenant
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { tenants } = await api.getTenants();
        if (!mounted) return;
        setTenants(tenants);
        const stored = api.getActiveTenantId();
        const initial = stored || tenants[0]?.id || null;
        if (initial) {
          setActiveTenantId(initial);
          api.setActiveTenantId(initial);
        }
      } catch {
        // ignore
      }
    })();
    return () => { mounted = false };
  }, []);

  // Load allowed modules from /api/auth/me when tenant changes
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const me = await api.me();
        if (!active) return;
        setAllowedModules(me.modules || []);
        setIsSuperAdmin(!!me.isSuperAdmin);
      } catch {
        if (!active) return;
        setAllowedModules([]);
        setIsSuperAdmin(false);
      }
    })();
    return () => { active = false };
  }, [activeTenantId]);

  const handleTenantChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value || null;
    setActiveTenantId(id);
    api.setActiveTenantId(id);
    // Notify other components in the app about tenant change
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('active-tenant-changed'));
    }
  };

  // Listen for tenant changes triggered elsewhere (e.g., header switcher)
  useEffect(() => {
    const handler = async () => {
      const id = api.getActiveTenantId();
      setActiveTenantId(id);
      // Also refetch tenants to ensure we have the latest names and access
      try {
        const { tenants } = await api.getTenants();
        setTenants(tenants || []);
      } catch {
        // ignore fetch errors
      }
    };
    if (typeof window !== 'undefined') {
      window.addEventListener('active-tenant-changed', handler as EventListener);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('active-tenant-changed', handler as EventListener);
      }
    };
  }, []);
  const marketingSub = [
    { name: 'Overview', href: '/dashboard/marketing', icon: MegaphoneIcon },
    { name: 'Analytics', href: '/dashboard/marketing/analytics', icon: ChartBarIcon },
    { name: 'Gestionează campanii', href: '/dashboard/marketing/campaigns', icon: MegaphoneIcon },
    { name: 'Conexiuni API', href: '/dashboard/marketing/connections', icon: CogIcon },
    { name: 'Audiențe & Segmente', href: '/dashboard/marketing/audiences', icon: UsersIcon },
    { name: 'Conținut & Creatives', href: '/dashboard/marketing/assets', icon: FolderIcon },
    { name: 'Bugete & Bidding', href: '/dashboard/marketing/budgets', icon: CurrencyDollarIcon },
    { name: 'Automatizări', href: '/dashboard/marketing/automations', icon: CogIcon },
    { name: 'Rapoarte', href: '/dashboard/marketing/reports', icon: ChartBarIcon },
    { name: 'Pixel & Tracking', href: '/dashboard/marketing/tracking', icon: ChartBarIcon },
    { name: 'Setări Marketing', href: '/dashboard/marketing/settings', icon: CogIcon },
  ];
  const financeSub: Array<
    | { type?: 'link'; name: string; href: string; icon: any }
    | { type: 'header'; label: string }
  > = [
    { name: 'Overview', href: '/dashboard/finance', icon: CurrencyDollarIcon },
    { name: 'Cashflow', href: '/dashboard/finance/cashflow', icon: ChartBarIcon },
    { name: 'Facturi', href: '/dashboard/finance/invoices', icon: FolderIcon },
    { name: 'Plăți & Încasări', href: '/dashboard/finance/payments', icon: CurrencyDollarIcon },
    { type: 'header', label: 'Emitere' },
    { name: 'Factură', href: '/dashboard/finance/issue/invoice', icon: FolderIcon },
    { name: 'Proformă', href: '/dashboard/finance/issue/proforma', icon: FolderIcon },
    { name: 'Storno', href: '/dashboard/finance/issue/storno', icon: FolderIcon },
    { name: 'Aviz', href: '/dashboard/finance/issue/notice', icon: FolderIcon },
    { name: 'Voucher', href: '/dashboard/finance/issue/voucher', icon: FolderIcon },
    { type: 'header', label: 'Încasări' },
    { name: 'Încasare (Chitanță/OP)', href: '/dashboard/finance/receipts/new', icon: CurrencyDollarIcon },
    { type: 'header', label: 'Cheltuieli și plăți' },
    { name: 'Preluare facturi furnizor', href: '/dashboard/finance/suppliers/import', icon: FolderIcon },
    { name: 'Cheltuială', href: '/dashboard/finance/expenses/new', icon: FolderIcon },
    { name: 'Plata factură furnizor', href: '/dashboard/finance/suppliers/payments', icon: CurrencyDollarIcon },
    { type: 'header', label: 'Documente recurente' },
    { name: 'Facturi recurente', href: '/dashboard/finance/recurring/invoices', icon: FolderIcon },
    { name: 'Proforme recurente', href: '/dashboard/finance/recurring/proformas', icon: FolderIcon },
    { type: 'header', label: 'Rapoarte & Integrări' },
    { name: 'Rapoarte', href: '/dashboard/finance/reports', icon: ChartBarIcon },
    { name: 'Integrări', href: '/dashboard/finance/integrations', icon: CogIcon },
    { type: 'header', label: 'Setări' },
    { name: 'Setări Financiar', href: '/dashboard/finance/settings', icon: CogIcon },
  ];

  // Map primary nav hrefs to module slugs
  const moduleByHref: Record<string, string | undefined> = {
    '/dashboard/overview': 'overview',
    '/dashboard/proiecte': 'projects',
    '/dashboard/oferte': 'offers',
    '/dashboard/finance': 'finance',
    '/dashboard/marketing': 'marketing',
    // Unscoped to modules (always visible) or not yet modularized
    '/dashboard/crm': undefined,
    '/dashboard/produse': undefined,
    '/dashboard/servicii': undefined,
    '/dashboard/settings': undefined,
  };

  const isAllowedHref = (href: string) => {
    const slug = moduleByHref[href];
    if (!slug) return true; // not gated
    if (!allowedModules) return false; // until loaded, hide gated items
    return allowedModules.includes(slug);
  };

  const filteredNavigation = navigation.filter((item) => isAllowedHref(item.href));

  // Resolve active tenant name for branding
  const activeTenantName = (
    tenants.find(t => t.id === (activeTenantId || api.getActiveTenantId()))?.name
  ) || 'IntraConstruct';

  return (
    <>
      {/* Mobile sidebar */}
      <Transition.Root show={sidebarOpen} as={Fragment}>
        <Dialog as="div" className="relative z-40 md:hidden" onClose={setSidebarOpen}>
          <Transition.Child
            as={Fragment}
            enter="transition-opacity ease-linear duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="transition-opacity ease-linear duration-300"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-gray-600 bg-opacity-75" />
          </Transition.Child>

          <div className="fixed inset-0 flex z-40">
            <Transition.Child
              as={Fragment}
              enter="transition ease-in-out duration-300 transform"
              enterFrom="-translate-x-full"
              enterTo="translate-x-0"
              leave="transition ease-in-out duration-300 transform"
              leaveFrom="translate-x-0"
              leaveTo="-translate-x-full"
            >
              <Dialog.Panel className="relative flex-1 flex flex-col max-w-xs w-full bg-white">
                <Transition.Child
                  as={Fragment}
                  enter="ease-in-out duration-300"
                  enterFrom="opacity-0"
                  enterTo="opacity-100"
                  leave="ease-in-out duration-300"
                  leaveFrom="opacity-100"
                  leaveTo="opacity-0"
                >
                  <div className="absolute top-0 right-0 -mr-12 pt-2">
                    <button
                      type="button"
                      className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                      onClick={() => setSidebarOpen(false)}
                    >
                      <span className="sr-only">Close sidebar</span>
                      <XMarkIcon className="h-6 w-6 text-white" aria-hidden="true" />
                    </button>
                  </div>
                </Transition.Child>
                <div className="flex-1 h-0 pt-5 pb-4 overflow-y-auto">
                  <div className="flex-shrink-0 flex items-center px-4">
                    <h1 className="text-xl font-bold text-blue-900">{activeTenantName}</h1>
                  </div>
                  <nav className="mt-5 px-2 space-y-1">
                    {filteredNavigation.map((item) => (
                      item.name === 'Marketing' ? (
                        <div key={item.name}>
                          <button
                            type="button"
                            onClick={() => setMarketingOpen((v) => !v)}
                            className={cn(
                              pathname.startsWith('/dashboard/marketing')
                                ? 'bg-blue-100 text-blue-900'
                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                              'w-full flex items-center justify-between px-2 py-2 text-base font-medium rounded-md'
                            )}
                          >
                            <span className="flex items-center">
                              <item.icon
                                className={cn(
                                  pathname.startsWith('/dashboard/marketing') ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500',
                                  'mr-4 flex-shrink-0 h-6 w-6'
                                )}
                                aria-hidden="true"
                              />
                              Marketing
                            </span>
                            <ChevronDownIcon className={cn('h-5 w-5 transition-transform', marketingOpen ? 'rotate-180' : 'rotate-0')} />
                          </button>
                          {marketingOpen && (
                            <div className="ml-10 mt-1 space-y-1">
                              {marketingSub.map((sub) => (
                                <Link
                                  key={sub.name}
                                  href={sub.href}
                                  className={cn(
                                    pathname === sub.href
                                      ? 'text-blue-900'
                                      : 'text-gray-600 hover:text-gray-900',
                                    'group flex items-center px-2 py-1 text-sm rounded-md'
                                  )}
                                  onClick={() => setSidebarOpen(false)}
                                >
                                  <sub.icon className={cn(pathname === sub.href ? 'text-blue-500' : 'text-gray-400', 'mr-3 h-5 w-5')} />
                                  {sub.name}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      ) : item.name === 'Financiar' ? (
                        <div key={item.name}>
                          <button
                            type="button"
                            onClick={() => setFinanceOpen((v) => !v)}
                            className={cn(
                              pathname.startsWith('/dashboard/finance')
                                ? 'bg-blue-100 text-blue-900'
                                : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                              'w-full flex items-center justify-between px-2 py-2 text-base font-medium rounded-md'
                            )}
                          >
                            <span className="flex items-center">
                              <item.icon
                                className={cn(
                                  pathname.startsWith('/dashboard/finance') ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500',
                                  'mr-4 flex-shrink-0 h-6 w-6'
                                )}
                                aria-hidden="true"
                              />
                              Financiar
                            </span>
                            <ChevronDownIcon className={cn('h-5 w-5 transition-transform', financeOpen ? 'rotate-180' : 'rotate-0')} />
                          </button>
                          {financeOpen && (
                            <div className="ml-10 mt-1 space-y-1">
                              {financeSub.map((sub, idx) => {
                                if ('type' in sub && sub.type === 'header') {
                                  return (
                                    <div key={`h-${idx}`} className="px-2 pt-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
                                      {sub.label}
                                    </div>
                                  );
                                }
                                const link = sub as any;
                                const IconComp = link.icon;
                                return (
                                  <Link
                                    key={link.name}
                                    href={link.href}
                                    className={cn(
                                      pathname === link.href
                                        ? 'text-blue-900'
                                        : 'text-gray-600 hover:text-gray-900',
                                      'group flex items-center px-2 py-1 text-sm rounded-md'
                                    )}
                                    onClick={() => setSidebarOpen(false)}
                                  >
                                    <IconComp className={cn(pathname === link.href ? 'text-blue-500' : 'text-gray-400', 'mr-3 h-5 w-5')} />
                                    {link.name}
                                  </Link>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ) : (
                        <Link
                          key={item.name}
                          href={item.href}
                          className={cn(
                            pathname === item.href
                              ? 'bg-blue-100 text-blue-900'
                              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                            'group flex items-center px-2 py-2 text-base font-medium rounded-md'
                          )}
                          onClick={() => setSidebarOpen(false)}
                        >
                          <item.icon
                            className={cn(
                              pathname === item.href ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500',
                              'mr-4 flex-shrink-0 h-6 w-6'
                            )}
                            aria-hidden="true"
                          />
                          {item.name}
                        </Link>
                      )
                    ))}
                  </nav>
                  {isSuperAdmin && (
                    <div className="mt-6 border-t pt-4">
                      <div className="px-4 text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">Admin</div>
                      <nav className="px-2 space-y-1">
                        <Link
                          href="/admin/tenants"
                          className={cn(
                            pathname === '/admin/tenants'
                              ? 'bg-purple-100 text-purple-900'
                              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                            'group flex items-center px-2 py-2 text-base font-medium rounded-md'
                          )}
                          onClick={() => setSidebarOpen(false)}
                        >
                          <ShieldCheckIcon className={cn(pathname === '/admin/tenants' ? 'text-purple-500' : 'text-gray-400 group-hover:text-gray-500', 'mr-4 h-6 w-6')} />
                          Tenants
                        </Link>
                        <Link
                          href="/admin/provider"
                          className={cn(
                            pathname === '/admin/provider'
                              ? 'bg-purple-100 text-purple-900'
                              : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                            'group flex items-center px-2 py-2 text-base font-medium rounded-md'
                          )}
                          onClick={() => setSidebarOpen(false)}
                        >
                          <ShieldCheckIcon className={cn(pathname === '/admin/provider' ? 'text-purple-500' : 'text-gray-400 group-hover:text-gray-500', 'mr-4 h-6 w-6')} />
                          Provider CRM
                        </Link>
                      </nav>
                    </div>
                  )}
                </div>
              </Dialog.Panel>
            </Transition.Child>
            <div className="flex-shrink-0 w-14">{/* Force sidebar to shrink to fit close icon */}</div>
          </div>
        </Dialog>
      </Transition.Root>

      {/* Static sidebar for desktop */}
      <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0">
        <div className="flex-1 flex flex-col min-h-0 border-r border-gray-200 bg-white">
          <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
            <div className="flex items-center flex-shrink-0 px-4">
              <h1 className="text-xl font-bold text-blue-900">{activeTenantName}</h1>
            </div>
            {/* Tenant selector (visible only when user has >1 tenants) */}
            {tenants.length > 1 && (
              <div className="px-4 mt-3">
                <label className="block text-xs text-gray-500 mb-1">Companie activă</label>
                <select
                  value={activeTenantId || ''}
                  onChange={handleTenantChange}
                  className="block w-full rounded-md border-gray-300 text-sm focus:border-blue-500 focus:ring-blue-500"
                >
                  {tenants.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>
            )}
            <nav className="mt-5 flex-1 px-2 bg-white space-y-1">
              {filteredNavigation.map((item) => (
                item.name === 'Marketing' ? (
                  <div key={item.name}>
                    <button
                      type="button"
                      onClick={() => setMarketingOpen((v) => !v)}
                      className={cn(
                        pathname.startsWith('/dashboard/marketing')
                          ? 'bg-blue-100 text-blue-900'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                        'w-full flex items-center justify-between px-2 py-2 text-sm font-medium rounded-md'
                      )}
                    >
                      <span className="flex items-center">
                        <item.icon
                          className={cn(
                            pathname.startsWith('/dashboard/marketing') ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500',
                            'mr-3 flex-shrink-0 h-6 w-6'
                          )}
                          aria-hidden="true"
                        />
                        Marketing
                      </span>
                      <ChevronDownIcon className={cn('h-5 w-5 transition-transform', marketingOpen ? 'rotate-180' : 'rotate-0')} />
                    </button>
                    {marketingOpen && (
                      <div className="ml-9 mt-1 space-y-1">
                        {marketingSub.map((sub) => (
                          <Link
                            key={sub.name}
                            href={sub.href}
                            className={cn(
                              pathname === sub.href
                                ? 'text-blue-900'
                                : 'text-gray-600 hover:text-gray-900',
                              'group flex items-center px-2 py-1 text-sm rounded-md'
                            )}
                          >
                            <sub.icon className={cn(pathname === sub.href ? 'text-blue-500' : 'text-gray-400', 'mr-3 h-5 w-5')} />
                            {sub.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ) : item.name === 'Financiar' ? (
                  <div key={item.name}>
                    <button
                      type="button"
                      onClick={() => setFinanceOpen((v) => !v)}
                      className={cn(
                        pathname.startsWith('/dashboard/finance')
                          ? 'bg-blue-100 text-blue-900'
                          : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                        'w-full flex items-center justify-between px-2 py-2 text-sm font-medium rounded-md'
                      )}
                    >
                      <span className="flex items-center">
                        <item.icon
                          className={cn(
                            pathname.startsWith('/dashboard/finance') ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500',
                            'mr-3 flex-shrink-0 h-6 w-6'
                          )}
                          aria-hidden="true"
                        />
                        Financiar
                      </span>
                      <ChevronDownIcon className={cn('h-5 w-5 transition-transform', financeOpen ? 'rotate-180' : 'rotate-0')} />
                    </button>
                    {financeOpen && (
                      <div className="ml-9 mt-1 space-y-1">
                        {financeSub.map((sub, idx) => {
                          if ('type' in sub && sub.type === 'header') {
                            return (
                              <div key={`dh-${idx}`} className="px-2 pt-3 text-xs font-semibold uppercase tracking-wide text-gray-400">
                                {sub.label}
                              </div>
                            );
                          }
                          const link = sub as any;
                          const IconComp = link.icon;
                          return (
                            <Link
                              key={link.name}
                              href={link.href}
                              className={cn(
                                pathname === link.href
                                  ? 'text-blue-900'
                                  : 'text-gray-600 hover:text-gray-900',
                                'group flex items-center px-2 py-1 text-sm rounded-md'
                              )}
                            >
                              <IconComp className={cn(pathname === link.href ? 'text-blue-500' : 'text-gray-400', 'mr-3 h-5 w-5')} />
                              {link.name}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                      pathname === item.href
                        ? 'bg-blue-100 text-blue-900'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                      'group flex items-center px-2 py-2 text-sm font-medium rounded-md'
                    )}
                  >
                    <item.icon
                      className={cn(
                        pathname === item.href ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500',
                        'mr-3 flex-shrink-0 h-6 w-6'
                      )}
                      aria-hidden="true"
                    />
                    {item.name}
                  </Link>
                )
              ))}
            </nav>
            {isSuperAdmin && (
              <div className="mt-6 border-t pt-4">
                <div className="px-4 text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">Admin</div>
                <nav className="px-2 space-y-1">
                  <Link
                    href="/admin/tenants"
                    className={cn(
                      pathname === '/admin/tenants'
                        ? 'bg-purple-100 text-purple-900'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                      'group flex items-center px-2 py-2 text-sm font-medium rounded-md'
                    )}
                  >
                    <ShieldCheckIcon className={cn(pathname === '/admin/tenants' ? 'text-purple-500' : 'text-gray-400 group-hover:text-gray-500', 'mr-3 h-5 w-5')} />
                    Tenants
                  </Link>
                  <Link
                    href="/admin/provider"
                    className={cn(
                      pathname === '/admin/provider'
                        ? 'bg-purple-100 text-purple-900'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900',
                      'group flex items-center px-2 py-2 text-sm font-medium rounded-md'
                    )}
                  >
                    <ShieldCheckIcon className={cn(pathname === '/admin/provider' ? 'text-purple-500' : 'text-gray-400 group-hover:text-gray-500', 'mr-3 h-5 w-5')} />
                    Provider CRM
                  </Link>
                </nav>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Fragment, useState, useEffect } from 'react';
import { Dialog, Transition } from '@headlessui/react';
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
  ChevronRightIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import { cn } from '@/lib/utils';
import api from '@/lib/apiClient';

const navigation = [
  { name: 'Overview', href: '/dashboard/overview', icon: HomeIcon },
  { name: 'Audituri', href: '/dashboard/audits', icon: ShieldCheckIcon },
  { name: 'Constatări', href: '/dashboard/findings', icon: ChartBarIcon },
  { name: 'Rapoarte', href: '/dashboard/reports', icon: FolderIcon },
  { name: 'Clienți', href: '/dashboard/clients', icon: UsersIcon },
  { name: 'Proiecte', href: '/dashboard/projects', icon: FolderIcon },
  { name: 'Financiar', href: '/dashboard/finance', icon: CurrencyDollarIcon },
  { name: 'Setări', href: '/dashboard/settings', icon: CogIcon },
];

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export default function ModernSidebar({ sidebarOpen, setSidebarOpen }: SidebarProps) {
  const pathname = usePathname();
  const [marketingOpen, setMarketingOpen] = useState(() => pathname.startsWith('/dashboard/marketing'));
  const [financeOpen, setFinanceOpen] = useState(() => pathname.startsWith('/dashboard/finance'));
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [tenants, setTenants] = useState<Array<{ id: string; name: string }>>([]);
  const [activeTenantId, setActiveTenantId] = useState<string | null>(null);

  // Load superadmin flag so we can show Admin section
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const me = await api.me();
        if (!alive) return;
        setIsSuperAdmin(!!me.isSuperAdmin);
      } catch {
        if (!alive) return;
        setIsSuperAdmin(false);
      }
    })();
    return () => { alive = false };
  }, []);
  
  // Load tenants and initialize active tenant
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const { tenants } = await api.getTenants();
        if (!mounted) return;
        setTenants(tenants || []);
        const stored = api.getActiveTenantId();
        const initial = stored || tenants?.[0]?.id || null;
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

  // Listen for tenant changes triggered elsewhere and refresh tenants
  useEffect(() => {
    const handler = async () => {
      const id = api.getActiveTenantId();
      setActiveTenantId(id);
      try {
        const { tenants } = await api.getTenants();
        setTenants(tenants || []);
      } catch {
        // ignore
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

  // Resolve active tenant name for branding
  const activeTenantName = (
    tenants.find(t => t.id === (activeTenantId || api.getActiveTenantId()))?.name
  ) || 'IntraConstruct';
  
  const marketingSub = [
    { name: 'Overview', href: '/dashboard/marketing', icon: MegaphoneIcon },
    { name: 'Analytics', href: '/dashboard/marketing/analytics', icon: ChartBarIcon },
    { name: 'Campanii', href: '/dashboard/marketing/campaigns', icon: MegaphoneIcon },
    { name: 'Conexiuni API', href: '/dashboard/marketing/connections', icon: CogIcon },
    { name: 'Audiențe', href: '/dashboard/marketing/audiences', icon: UsersIcon },
    { name: 'Conținut', href: '/dashboard/marketing/assets', icon: FolderIcon },
    { name: 'Bugete', href: '/dashboard/marketing/budgets', icon: CurrencyDollarIcon },
    { name: 'Automatizări', href: '/dashboard/marketing/automations', icon: CogIcon },
    { name: 'Rapoarte', href: '/dashboard/marketing/reports', icon: ChartBarIcon },
    { name: 'Tracking', href: '/dashboard/marketing/tracking', icon: ChartBarIcon },
    { name: 'Setări', href: '/dashboard/marketing/settings', icon: CogIcon },
  ];

  const financeSub = [
    { name: 'Overview', href: '/dashboard/finance', icon: CurrencyDollarIcon },
    { name: 'Cashflow', href: '/dashboard/finance/cashflow', icon: ChartBarIcon },
    { name: 'Facturi', href: '/dashboard/finance/invoices', icon: FolderIcon },
    { name: 'Plăți & Încasări', href: '/dashboard/finance/payments', icon: CurrencyDollarIcon },
    { name: 'Factură Nouă', href: '/dashboard/finance/issue/invoice', icon: FolderIcon },
    { name: 'Proformă', href: '/dashboard/finance/issue/proforma', icon: FolderIcon },
    { name: 'Cheltuieli', href: '/dashboard/finance/expenses/new', icon: FolderIcon },
    { name: 'Rapoarte', href: '/dashboard/finance/reports', icon: ChartBarIcon },
    { name: 'Integrări', href: '/dashboard/finance/integrations', icon: CogIcon },
    { name: 'Setări', href: '/dashboard/finance/settings', icon: CogIcon },
  ];

  const NavItem = ({ item, isActive, isSubItem = false }: { item: any, isActive: boolean, isSubItem?: boolean }) => (
    <div>
      <Link
        href={item.href}
        className={cn(
          'group flex items-center px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-200',
          isSubItem ? 'ml-6 pl-8' : '',
          isActive
            ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/25'
            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 hover:shadow-sm'
        )}
      >
        <item.icon
          className={cn(
            'mr-3 flex-shrink-0 h-5 w-5 transition-colors duration-200',
            isActive ? 'text-white' : 'text-gray-400 group-hover:text-gray-600'
          )}
          aria-hidden="true"
        />
        <span className="truncate">{item.name}</span>
        {isActive && !isSubItem && (
          <div className="ml-auto w-2 h-2 bg-white rounded-full" />
        )}
      </Link>
    </div>
  );

  const CollapsibleSection = ({ 
    item, 
    isOpen, 
    setIsOpen, 
    subItems, 
    isActive 
  }: { 
    item: any, 
    isOpen: boolean, 
    setIsOpen: (open: boolean) => void, 
    subItems: any[], 
    isActive: boolean 
  }) => (
    <div>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'w-full group flex items-center px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-200',
          isActive
            ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/25'
            : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 hover:shadow-sm'
        )}
      >
        <item.icon
          className={cn(
            'mr-3 flex-shrink-0 h-5 w-5 transition-colors duration-200',
            isActive ? 'text-white' : 'text-gray-400 group-hover:text-gray-600'
          )}
          aria-hidden="true"
        />
        <span className="flex-1 text-left truncate">{item.name}</span>
        <div
          className={cn(
            'ml-2 h-4 w-4 transition-transform duration-200',
            isOpen ? 'rotate-90' : 'rotate-0'
          )}
        >
          <ChevronRightIcon
            className={cn(
              'h-4 w-4 transition-colors duration-200',
              isActive ? 'text-white' : 'text-gray-400 group-hover:text-gray-600'
            )}
          />
        </div>
      </button>
      
      {isOpen && (
        <div className="mt-2 space-y-1">
          {subItems.map((subItem) => (
            <NavItem
              key={subItem.name}
              item={subItem}
              isActive={pathname === subItem.href}
              isSubItem={true}
            />
          ))}
        </div>
      )}
    </div>
  );

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex-shrink-0 flex items-center px-6 py-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
            <ShieldCheckIcon className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-gray-900">ERP Management</h1>
            <p className="text-xs text-gray-500 font-medium">System for CB</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 pb-4 space-y-2 overflow-y-auto">
        <div className="space-y-1">
          {navigation.map((item) => {
            if (item.name === 'Marketing') {
              return (
                <CollapsibleSection
                  key={item.name}
                  item={item}
                  isOpen={marketingOpen}
                  setIsOpen={setMarketingOpen}
                  subItems={marketingSub}
                  isActive={pathname.startsWith('/dashboard/marketing')}
                />
              );
            }
            
            if (item.name === 'Financiar') {
              return (
                <CollapsibleSection
                  key={item.name}
                  item={item}
                  isOpen={financeOpen}
                  setIsOpen={setFinanceOpen}
                  subItems={financeSub}
                  isActive={pathname.startsWith('/dashboard/finance')}
                />
              );
            }

            return (
              <NavItem
                key={item.name}
                item={item}
                isActive={pathname === item.href}
              />
            );
          })}
        </div>

        {isSuperAdmin && (
          <div className="mt-6 pt-4 border-t border-gray-100">
            <div className="px-1 pb-2 text-xs font-semibold uppercase tracking-wide text-gray-400">Admin</div>
            <div className="space-y-1">
              <Link
                href="/admin/tenants"
                className={cn(
                  'group flex items-center px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-200',
                  pathname === '/admin/tenants'
                    ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg shadow-purple-500/25'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 hover:shadow-sm'
                )}
              >
                <ShieldCheckIcon className={cn('mr-3 h-5 w-5', pathname === '/admin/tenants' ? 'text-white' : 'text-gray-400 group-hover:text-gray-600')} />
                <span className="truncate">Tenants</span>
              </Link>
              <Link
                href="/admin/provider"
                className={cn(
                  'group flex items-center px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-200',
                  pathname === '/admin/provider'
                    ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg shadow-purple-500/25'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 hover:shadow-sm'
                )}
              >
                <ShieldCheckIcon className={cn('mr-3 h-5 w-5', pathname === '/admin/provider' ? 'text-white' : 'text-gray-400 group-hover:text-gray-600')} />
                <span className="truncate">Provider CRM</span>
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Footer */}
      <div className="flex-shrink-0 p-4 border-t border-gray-100">
        <div className="flex items-center space-x-3 p-3 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl">
          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">Status: Online</p>
            <p className="text-xs text-gray-500">Toate sistemele funcționează</p>
          </div>
        </div>
      </div>
    </div>
  );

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
            <div className="fixed inset-0 bg-gray-900/80 backdrop-blur-sm" />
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
              <Dialog.Panel className="relative flex-1 flex flex-col max-w-xs w-full bg-white shadow-2xl">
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
                      className="ml-1 flex items-center justify-center h-10 w-10 rounded-full bg-white/10 backdrop-blur-sm text-white hover:bg-white/20 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                      onClick={() => setSidebarOpen(false)}
                    >
                      <span className="sr-only">Close sidebar</span>
                      <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                    </button>
                  </div>
                </Transition.Child>
                <SidebarContent />
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </Dialog>
      </Transition.Root>

      {/* Static sidebar for desktop */}
      <div className="hidden md:flex md:w-72 md:flex-col md:fixed md:inset-y-0">
        <div className="flex-1 flex flex-col min-h-0 bg-white border-r border-gray-200 shadow-sm">
          <SidebarContent />
        </div>
      </div>
    </>
  );
}

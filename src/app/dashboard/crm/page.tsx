'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  UsersIcon,
  ChartBarIcon,
  CurrencyDollarIcon,
  TrophyIcon,
  PhoneIcon,
  EnvelopeIcon,
  PresentationChartBarIcon,
  FlagIcon,
  Squares2X2Icon,
  ListBulletIcon,
  ViewColumnsIcon,
  CalendarDaysIcon,
} from '@heroicons/react/24/outline';
import StatCard from '@/components/dashboard/widgets/StatCard';
import LeadCard from '@/components/dashboard/widgets/LeadCard';
import ContactsTable from '@/components/dashboard/widgets/ContactsTable';
import ContactLeadModal from '@/components/dashboard/widgets/ContactLeadModal';

export default function CRMPage() {
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'new' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [modalInitialTab, setModalInitialTab] = useState<'call' | 'email' | 'sms' | 'log' | 'followup' | 'edit'>('call');
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y' | 'custom'>('30d');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [customFrom, setCustomFrom] = useState<string>('');
  const [customTo, setCustomTo] = useState<string>('');
  const [viewMode, setViewMode] = useState<'card' | 'list' | 'kanban'>('card');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [bulkStatus, setBulkStatus] = useState<'new' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost' | ''>('');
  const [compactStats, setCompactStats] = useState<boolean>(true);
  const [statsCollapsed, setStatsCollapsed] = useState<boolean>(false);
  const [pipelineCollapsed, setPipelineCollapsed] = useState<boolean>(true);
  const [showMoreFilters, setShowMoreFilters] = useState<boolean>(false);
  const moreFiltersRef = useRef<HTMLDivElement | null>(null);
  const headerCheckboxRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    // Simulate data loading
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  // Load compact stats preference
  useEffect(() => {
    try {
      // Load saved filter/view preferences
      const savedFilter = localStorage.getItem('crm_selected_filter');
      if (savedFilter && ['all','new','qualified','proposal','negotiation','won','lost'].includes(savedFilter)) {
        setSelectedFilter(savedFilter as any);
      }
      const savedView = localStorage.getItem('crm_view_mode');
      if (savedView && ['card','list','kanban'].includes(savedView)) {
        setViewMode(savedView as any);
      }

      const saved = localStorage.getItem('crm_compact_stats');
      if (saved !== null) setCompactStats(saved === '1');
      const savedStatsCollapsed = localStorage.getItem('crm_stats_collapsed');
      if (savedStatsCollapsed !== null) {
        setStatsCollapsed(savedStatsCollapsed === '1');
      } else {
        // Default: collapse on mobile (sm and below)
        if (typeof window !== 'undefined') {
          const isMobile = window.matchMedia('(max-width: 640px)').matches;
          setStatsCollapsed(isMobile);
        }
      }
      const savedPipe = localStorage.getItem('crm_pipeline_collapsed');
      if (savedPipe !== null) setPipelineCollapsed(savedPipe === '1');
    } catch {}
  }, []);

  // Persist compact stats preference
  useEffect(() => {
    try {
      localStorage.setItem('crm_compact_stats', compactStats ? '1' : '0');
    } catch {}
  }, [compactStats]);

  // Persist selected filter and view mode
  useEffect(() => {
    try { localStorage.setItem('crm_selected_filter', selectedFilter); } catch {}
  }, [selectedFilter]);
  useEffect(() => {
    try { localStorage.setItem('crm_view_mode', viewMode); } catch {}
  }, [viewMode]);

  // Persist stats collapsed preference
  useEffect(() => {
    try {
      localStorage.setItem('crm_stats_collapsed', statsCollapsed ? '1' : '0');
    } catch {}
  }, [statsCollapsed]);

  // Persist pipeline collapsed preference
  useEffect(() => {
    try {
      localStorage.setItem('crm_pipeline_collapsed', pipelineCollapsed ? '1' : '0');
    } catch {}
  }, [pipelineCollapsed]);

  // Close 'Mai multe' on outside click
  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (!showMoreFilters) return;
      const target = e.target as Node;
      if (moreFiltersRef.current && !moreFiltersRef.current.contains(target)) {
        setShowMoreFilters(false);
      }
    }
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [showMoreFilters]);

  // Mock CRM data
  const crmStats = [
    {
      name: 'Lead-uri Active',
      value: '47',
      change: '+12',
      changeType: 'increase' as const,
      icon: <UsersIcon className="h-6 w-6 text-blue-600" aria-hidden="true" />,
    },
    {
      name: 'Rata Conversie',
      value: '18.5%',
      change: '+2.3%',
      changeType: 'increase' as const,
      icon: <ChartBarIcon className="h-6 w-6 text-indigo-600" aria-hidden="true" />,
    },
    {
      name: 'Valoare Pipeline',
      value: '245,600 RON',
      change: '+15.2%',
      changeType: 'increase' as const,
      icon: <CurrencyDollarIcon className="h-6 w-6 text-emerald-600" aria-hidden="true" />,
    },
    {
      name: 'Deal-uri Câștigate',
      value: '8',
      change: '+3',
      changeType: 'increase' as const,
      icon: <TrophyIcon className="h-6 w-6 text-amber-600" aria-hidden="true" />,
    },
  ];

  interface Lead {
    id: number;
    name: string;
    company: string;
    email: string;
    phone: string;
    source: string;
    status: 'new' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost';
    value: string;
    lastContact: string;
    priority: 'high' | 'medium' | 'low';
    project: string;
  }

  const initialLeads: Lead[] = [
    {
      id: 1,
      name: 'Maria Popescu',
      company: 'Construct Elite SRL',
      email: 'maria@constructelite.ro',
      phone: '+40721123456',
      source: 'Website',
      status: 'new',
      value: '45,000 RON',
      lastContact: '2 ore',
      priority: 'high',
      project: 'Renovare apartament 3 camere'
    },
    {
      id: 2,
      name: 'Ion Marinescu',
      company: 'Villa Dreams',
      email: 'ion.marinescu@gmail.com',
      phone: '+40722987654',
      source: 'Google Ads',
      status: 'qualified',
      value: '120,000 RON',
      lastContact: '1 zi',
      priority: 'high',
      project: 'Construcție vilă'
    },
    {
      id: 3,
      name: 'Ana Gheorghe',
      company: 'Modern Living',
      email: 'ana@modernliving.ro',
      phone: '+40723456789',
      source: 'Facebook',
      status: 'proposal',
      value: '28,500 RON',
      lastContact: '3 zile',
      priority: 'medium',
      project: 'Amenajare birou'
    },
    {
      id: 4,
      name: 'Mihai Stoica',
      company: 'Industrial Build',
      email: 'mihai@industrialbuild.ro',
      phone: '+40724567890',
      source: 'Referral',
      status: 'negotiation',
      value: '85,000 RON',
      lastContact: '5 zile',
      priority: 'high',
      project: 'Hală industrială'
    }
  ];

  const [leads, setLeads] = useState<Lead[]>(initialLeads);

  const pipelineData = [
    { key: 'new', stage: 'Lead-uri Noi', count: 15, value: 180000, color: 'bg-blue-50 text-blue-700 border-blue-200' },
    { key: 'qualified', stage: 'Calificare', count: 12, value: 145000, color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
    { key: 'proposal', stage: 'Propunere', count: 8, value: 98000, color: 'bg-amber-50 text-amber-700 border-amber-200' },
    { key: 'negotiation', stage: 'Negociere', count: 5, value: 67000, color: 'bg-purple-50 text-purple-700 border-purple-200' },
    { key: 'won', stage: 'Câștigat', count: 3, value: 45000, color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  ];

  const pipelineTotals = pipelineData.reduce(
    (acc, s) => ({ count: acc.count + s.count, value: acc.value + s.value }),
    { count: 0, value: 0 }
  );

  const contacts = [
    {
      id: 1,
      name: 'Elena Radu',
      company: 'Smart Homes',
      email: 'elena@smarthomes.ro',
      phone: '+40721111222',
      lastContact: '2025-08-15',
      status: 'active',
      deals: 2,
      value: '67,500 RON'
    },
    {
      id: 2,
      name: 'Cristian Munteanu',
      company: 'Green Building',
      email: 'cristian@greenbuilding.ro',
      phone: '+40722333444',
      lastContact: '2025-08-12',
      status: 'prospect',
      deals: 0,
      value: '0 RON'
    },
    {
      id: 3,
      name: 'Andreea Vasile',
      company: 'Luxury Interiors',
      email: 'andreea@luxuryinteriors.ro',
      phone: '+40723555666',
      lastContact: '2025-08-10',
      status: 'customer',
      deals: 5,
      value: '234,000 RON'
    }
  ];

  const filteredLeads = leads.filter(lead => {
    const matchesFilter = selectedFilter === 'all' || lead.status === selectedFilter;
    const matchesSearch = lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lead.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         lead.project.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const allChecked = filteredLeads.length > 0 && filteredLeads.every(l => selectedIds.has(l.id));
  const someChecked = filteredLeads.some(l => selectedIds.has(l.id)) && !allChecked;

  useEffect(() => {
    if (headerCheckboxRef.current) {
      headerCheckboxRef.current.indeterminate = someChecked;
    }
  }, [someChecked]);

  const toggleSelectAll = () => {
    if (allChecked) {
      // clear only filtered selection
      setSelectedIds(prev => {
        const next = new Set(prev);
        filteredLeads.forEach(l => next.delete(l.id));
        return next;
      });
    } else {
      setSelectedIds(prev => {
        const next = new Set(prev);
        filteredLeads.forEach(l => next.add(l.id));
        return next;
      });
    }
  };

  const toggleOne = (id: number) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const clearSelection = () => setSelectedIds(new Set());

  const applyBulkStatus = () => {
    if (!bulkStatus) return;
    setLeads(prev => prev.map(l => selectedIds.has(l.id) ? { ...l, status: bulkStatus } : l));
  };

  const contactSelected = () => {
    const firstId = Array.from(selectedIds)[0];
    const lead = leads.find(l => l.id === firstId);
    if (lead) openContactModal(lead, lead.phone ? 'call' : 'email');
  };

  const openContactModal = (lead: Lead, initialTab?: typeof modalInitialTab) => {
    setSelectedLead(lead);
    setModalInitialTab(initialTab || (lead.phone ? 'call' : 'email'));
    setContactModalOpen(true);
  };

  // Mobile: cycle time range via icon button
  const cycleTimeRange = () => {
    const order: Array<'7d' | '30d' | '90d' | '1y'> = ['7d','30d','90d','1y'];
    const current: '7d' | '30d' | '90d' | '1y' = timeRange === 'custom' ? '30d' : timeRange;
    const idx = order.indexOf(current);
    const next = order[(idx + 1) % order.length];
    setTimeRange(next);
  };

  const openMobileCalendar = () => {
    // Prefill defaults if empty (last 30 days)
    const fmt = (d: Date) => {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${dd}`;
    };
    if (!customFrom || !customTo) {
      const to = new Date();
      const from = new Date();
      from.setDate(from.getDate() - 30);
      setCustomFrom(fmt(from));
      setCustomTo(fmt(to));
    }
    setShowDatePicker(true);
  };
  const closeMobileCalendar = () => setShowDatePicker(false);
  const applyCustomRange = () => {
    if (customFrom && customTo) {
      setTimeRange('custom');
    }
    setShowDatePicker(false);
  };

  const closeContactModal = () => {
    setContactModalOpen(false);
    setSelectedLead(null);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white overflow-hidden shadow rounded-lg p-5">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center justify-between">
          <div className="hidden sm:block text-sm text-gray-500">Dashboard / <span className="text-gray-900 font-medium">CRM</span></div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">CRM Dashboard</h1>
          {/* Mobile inline icon actions */}
          <div className="sm:hidden ml-auto flex items-center gap-2">
            <button
              aria-label="Schimbă perioada"
              onClick={openMobileCalendar}
              className="p-1.5 rounded border border-gray-300 bg-white text-gray-700"
              title={`Perioadă: ${timeRange === 'custom' ? `${customFrom} → ${customTo}` : timeRange === '7d' ? '7 zile' : timeRange === '30d' ? '30 zile' : timeRange === '90d' ? '90 zile' : '1 an'}`}
            >
              <CalendarDaysIcon className="h-5 w-5" />
            </button>
            <button
              aria-label={statsCollapsed ? 'Arată statistici' : 'Ascunde statistici'}
              onClick={() => setStatsCollapsed(v => !v)}
              className={`p-1.5 rounded border border-gray-300 bg-white ${statsCollapsed ? 'text-gray-700' : 'text-blue-600 border-blue-300'}`}
              title={statsCollapsed ? 'Arată statistici' : 'Ascunde statistici'}
            >
              <ChartBarIcon className="h-5 w-5" />
            </button>
            <button
              aria-label={pipelineCollapsed ? 'Extinde pipeline' : 'Restrânge pipeline'}
              onClick={() => setPipelineCollapsed(v => !v)}
              className={`p-1.5 rounded border border-gray-300 bg-white ${pipelineCollapsed ? 'text-gray-700' : 'text-blue-600 border-blue-300'}`}
              title={pipelineCollapsed ? 'Extinde pipeline' : 'Restrânge pipeline'}
            >
              <ViewColumnsIcon className="h-5 w-5" />
            </button>
          </div>
          <div className="hidden sm:flex mt-1 text-sm text-gray-500 items-center gap-2">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-green-500"></span>
              Live
            </span>
            <span className="text-gray-300">•</span>
            <span>Actualizat recent</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Mobile: period selector hidden; use calendar icon */}
          <div className="hidden">
            <label className="sr-only" htmlFor="crm-time-range">Perioadă</label>
            <select
              id="crm-time-range"
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value as any)}
              className="text-xs px-2 py-1 rounded-md border border-gray-300 bg-white text-gray-800"
            >
              <option value="7d">Perioadă: 7 zile</option>
              <option value="30d">Perioadă: 30 zile</option>
              <option value="90d">Perioadă: 90 zile</option>
              <option value="1y">Perioadă: 1 an</option>
            </select>
          </div>
          {/* Desktop: full buttons (only >= lg) */}
          <div className="hidden lg:flex items-center gap-2">
            {(['7d','30d','90d','1y'] as const).map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-2 text-sm font-medium rounded-md ${
                  timeRange === range
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                {range === '7d' && '7 zile'}
                {range === '30d' && '30 zile'}
                {range === '90d' && '90 zile'}
                {range === '1y' && '1 an'}
              </button>
            ))}
          </div>
          <div className="ml-2 hidden sm:flex gap-2">
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium">+ Lead Nou</button>
            <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium">+ Contact Nou</button>
          </div>
        </div>
      </div>

      {/* Mobile date range modal */}
      {showDatePicker && (
        <div className="sm:hidden fixed inset-0 z-50 flex items-end justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={closeMobileCalendar}></div>
          <div className="relative w-full max-w-md bg-white rounded-t-xl shadow-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-gray-900">Alege perioadă</h4>
              <button onClick={closeMobileCalendar} className="text-gray-500 text-sm">Închide</button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-600 mb-1">De la</label>
                <input
                  type="date"
                  value={customFrom}
                  onChange={(e) => setCustomFrom(e.target.value)}
                  className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">Până la</label>
                <input
                  type="date"
                  value={customTo}
                  onChange={(e) => setCustomTo(e.target.value)}
                  className="w-full rounded border border-gray-300 px-2 py-1 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button onClick={closeMobileCalendar} className="px-3 py-1.5 text-sm rounded border border-gray-300 bg-white text-gray-700">Anulează</button>
              <button onClick={applyCustomRange} className="px-3 py-1.5 text-sm rounded bg-blue-600 text-white">Aplică</button>
            </div>
          </div>
        </div>
      )}

      {/* CRM stats */}
      <div className="mb-2 flex items-center justify-between">
        <h3 className="hidden sm:block text-sm font-medium text-gray-700">Statistici</h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setStatsCollapsed(v => !v)}
            className="hidden lg:inline-flex text-xs px-3 py-1.5 rounded border bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
          >{statsCollapsed ? 'Arată statistici' : 'Ascunde statistici'}</button>
          <button
            onClick={() => setCompactStats(v => !v)}
            className="hidden lg:inline-flex text-xs px-3 py-1.5 rounded border bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
          >{compactStats ? 'Extinde carduri' : 'Restrânge carduri'}</button>
        </div>
      </div>
      {!statsCollapsed && (
        <div className={`mb-3 grid grid-cols-1 ${compactStats ? 'gap-2' : 'gap-5'} sm:grid-cols-2 lg:grid-cols-4`}>
          {crmStats.map((stat) => (
            <StatCard key={stat.name} {...stat} size={compactStats ? 'xs' : 'md'} />
          ))}
        </div>
      )}

      {/* Pipeline Overview - collapsible */}
      <div className={`bg-white overflow-hidden shadow rounded-lg ${pipelineCollapsed ? 'hidden lg:block' : ''}`}>
        <div className="px-4 py-2 sm:p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h3 className="hidden sm:block text-sm sm:text-base font-semibold text-gray-900">Pipeline Vânzări</h3>
              <div className="text-xs text-gray-500 hidden sm:block">rezumat • {pipelineTotals.count} lead-uri • {(pipelineTotals.value).toLocaleString('ro-RO')} RON</div>
            </div>
            <button
              onClick={() => setPipelineCollapsed(v => !v)}
              className="hidden lg:inline-flex text-[11px] px-2 py-1 sm:text-xs sm:px-3 sm:py-1.5 rounded border bg-white text-gray-700 border-gray-300 hover:bg-gray-50"
            >{pipelineCollapsed ? 'Extinde pipeline' : 'Restrânge pipeline'}</button>
          </div>
          {!pipelineCollapsed && (
            <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {pipelineData.map((s) => (
                <div key={s.stage} className={`rounded-md border p-3 ${s.color}`}>
                  <p className="text-xs truncate">{s.stage}</p>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="text-lg font-bold">{s.count}</span>
                    <span className="text-xs">{(s.value).toLocaleString('ro-RO')} RON</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Leads Management */}
      <div className="bg-white overflow-hidden shadow rounded-lg">
        <div className="p-0">
          <div className="sticky top-0 z-10 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 border-b border-gray-200 px-6 py-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Lead-uri Recente ({filteredLeads.length})
            </h3>
            {/* Filters - Desktop */}
            <div className="hidden sm:flex flex-wrap gap-2">
              {([
                {key:'all', label:'Toate'},
                {key:'new', label:'Leaduri noi'},
                {key:'qualified', label:'Lead-uri contactate'},
                {key:'proposal', label:'Ofertate'},
                {key:'negotiation', label:'Negociere'},
                {key:'won', label:'Câștigate'},
                {key:'lost', label:'Pierdute'},
              ] as const).map(btn => (
                <button
                  key={btn.key}
                  className={`text-xs px-3 py-1.5 rounded border ${selectedFilter===btn.key ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'}`}
                  onClick={() => setSelectedFilter(btn.key as any)}
                >{btn.label}</button>
              ))}
            </div>

            {/* Filters + Search - Mobile */}
            <div className="sm:hidden flex flex-col gap-2">
              <div className="relative" ref={moreFiltersRef}>
                <div className="flex gap-2 overflow-x-auto snap-x -mx-6 px-6 pb-1">
                  {([
                    {key:'all', label:'Toate'},
                    {key:'new', label:'Leaduri noi'},
                    {key:'qualified', label:'Contactate'},
                    {key:'proposal', label:'Ofertate'},
                  ] as const).map(btn => (
                    <button
                      key={btn.key}
                      className={`text-[11px] px-2.5 py-1 rounded border shrink-0 snap-start ${selectedFilter===btn.key ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'}`}
                      onClick={() => setSelectedFilter(btn.key as any)}
                    >{btn.label}</button>
                  ))}
                  <button
                    onClick={() => setShowMoreFilters(v=>!v)}
                    className={`text-[11px] px-2.5 py-1 rounded border shrink-0 snap-start ${showMoreFilters ? 'bg-gray-100 text-gray-800 border-gray-300' : 'bg-white text-gray-700 border-gray-300'}`}
                  >Mai multe</button>
                </div>
                {showMoreFilters && (
                  <div className="absolute left-6 mt-2 z-20 bg-white border border-gray-200 rounded-md shadow p-2 flex gap-2">
                    {([
                      {key:'negotiation', label:'Negociere'},
                      {key:'won', label:'Câștigate'},
                      {key:'lost', label:'Pierdute'},
                    ] as const).map(btn => (
                      <button
                        key={btn.key}
                        className={`text-[11px] px-2.5 py-1 rounded border ${selectedFilter===btn.key ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'}`}
                        onClick={() => { setSelectedFilter(btn.key as any); setShowMoreFilters(false); }}
                      >{btn.label}</button>
                    ))}
                  </div>
                )}
              </div>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Caută lead-uri..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 placeholder-gray-400"
                />
                {searchTerm && (
                  <button
                    aria-label="Golește căutarea"
                    onClick={() => setSearchTerm('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 text-sm px-1"
                  >×</button>
                )}
              </div>
              <div className="flex items-center justify-end gap-2 px-1">
                <button
                  aria-label="Afișare Card"
                  onClick={() => setViewMode('card')}
                  className={`p-1.5 rounded border ${viewMode==='card' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'}`}
                >
                  <Squares2X2Icon className="h-4 w-4" />
                </button>
                <button
                  aria-label="Afișare Listă"
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded border ${viewMode==='list' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'}`}
                >
                  <ListBulletIcon className="h-4 w-4" />
                </button>
                <button
                  aria-label="Afișare Kanban"
                  onClick={() => setViewMode('kanban')}
                  className={`p-1.5 rounded border ${viewMode==='kanban' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'}`}
                >
                  <ViewColumnsIcon className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Search + View mode - Desktop */}
            <div className="hidden sm:flex space-x-3 items-center">
              <input
                type="text"
                placeholder="Caută lead-uri..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900 placeholder-gray-400"
              />
              <div className="hidden sm:flex items-center gap-1">
                <button
                  onClick={() => setViewMode('card')}
                  className={`px-3 py-2 text-xs font-medium rounded-md border ${viewMode==='card' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'}`}
                >Card</button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`px-3 py-2 text-xs font-medium rounded-md border ${viewMode==='list' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'}`}
                >Listă</button>
                <button
                  onClick={() => setViewMode('kanban')}
                  className={`px-3 py-2 text-xs font-medium rounded-md border ${viewMode==='kanban' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'}`}
                >Kanban</button>
              </div>
            </div>
          </div>
          
          {viewMode === 'card' ? (
            <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
              {filteredLeads.map((lead) => (
                <LeadCard
                  key={lead.id}
                  {...lead}
                  onStatusChange={(newStatus) => {
                    setLeads(prev => prev.map(l => l.id === lead.id ? { ...l, status: newStatus } : l));
                  }}
                  onContact={() => openContactModal(lead)}
                  onEdit={() => openContactModal(lead, 'edit')}
                />
              ))}
            </div>
          ) : viewMode === 'list' ? (
            <div className="p-6">
              {selectedIds.size > 0 && (
                <div className="mb-3 flex flex-wrap items-center gap-3 rounded-md border border-blue-100 bg-blue-50 px-3 py-2">
                  <span className="text-sm text-blue-900 font-medium">{selectedIds.size} selectate</span>
                  <div className="flex items-center gap-2">
                    <select
                      value={bulkStatus}
                      onChange={(e) => setBulkStatus(e.target.value as any)}
                      className="text-xs border-gray-300 rounded-md bg-white text-gray-900"
                    >
                      <option value="">Schimbă status...</option>
                      <option value="new">Nou</option>
                      <option value="qualified">Calificat</option>
                      <option value="proposal">Propunere</option>
                      <option value="negotiation">Negociere</option>
                      <option value="won">Câștigat</option>
                      <option value="lost">Pierdut</option>
                    </select>
                    <button
                      onClick={applyBulkStatus}
                      className="px-3 py-1.5 text-xs rounded-md bg-blue-600 text-white hover:bg-blue-700"
                      disabled={!bulkStatus}
                    >Aplică</button>
                    <button
                      onClick={contactSelected}
                      className="px-3 py-1.5 text-xs rounded-md bg-emerald-600 text-white hover:bg-emerald-700"
                    >Contactează</button>
                    <button
                      onClick={clearSelection}
                      className="px-3 py-1.5 text-xs rounded-md bg-gray-100 text-gray-800 hover:bg-gray-200"
                    >Curăță selecția</button>
                  </div>
                </div>
              )}
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2">
                        <input
                          ref={headerCheckboxRef}
                          type="checkbox"
                          checked={allChecked}
                          onChange={toggleSelectAll}
                          className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                          aria-label="Selectează toate"
                        />
                      </th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Lead</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Companie</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Proiect</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Valoare</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase">Acțiuni</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-100">
                    {filteredLeads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedIds.has(lead.id)}
                            onChange={() => toggleOne(lead.id)}
                            className="h-4 w-4 text-blue-600 border-gray-300 rounded"
                            aria-label={`Selectează ${lead.name}`}
                          />
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-900 font-medium">{lead.name}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{lead.company}</td>
                        <td className="px-4 py-3 text-sm text-gray-700 truncate max-w-[260px]">{lead.project}</td>
                        <td className="px-4 py-3 text-sm font-semibold text-gray-900">{lead.value}</td>
                        <td className="px-4 py-3">
                          <select
                            value={lead.status}
                            onChange={(e) => {
                              const newStatus = e.target.value as typeof lead.status;
                              setLeads(prev => prev.map(l => l.id === lead.id ? { ...l, status: newStatus } : l));
                            }}
                            className="text-xs border-gray-300 rounded-md bg-white text-gray-900"
                          >
                            <option value="new">Nou</option>
                            <option value="qualified">Calificat</option>
                            <option value="proposal">Propunere</option>
                            <option value="negotiation">Negociere</option>
                            <option value="won">Câștigat</option>
                            <option value="lost">Pierdut</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right text-sm">
                          <button onClick={() => openContactModal(lead)} className="text-blue-600 hover:underline mr-3">Contactează</button>
                          <button onClick={() => openContactModal(lead, 'edit')} className="text-gray-600 hover:underline">Editează</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="p-6 overflow-x-auto">
              <div className="min-w-[900px] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
                {([
                  { key: 'new', title: 'Leaduri noi', color: 'border-blue-300', bg: 'bg-blue-50' },
                  { key: 'qualified', title: 'Lead-uri contactate', color: 'border-indigo-300', bg: 'bg-indigo-50' },
                  { key: 'proposal', title: 'Ofertate', color: 'border-amber-300', bg: 'bg-amber-50' },
                  { key: 'negotiation', title: 'Negociere', color: 'border-purple-300', bg: 'bg-purple-50' },
                  { key: 'won', title: 'Câștigate', color: 'border-emerald-300', bg: 'bg-emerald-50' },
                  { key: 'lost', title: 'Pierdute', color: 'border-red-300', bg: 'bg-red-50' },
                ] as const).map((col) => {
                  const items = leads.filter(l => l.status === col.key).filter(l => {
                    const matchesFilter = selectedFilter === 'all' || l.status === selectedFilter;
                    const matchesSearch = l.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      l.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                      l.project.toLowerCase().includes(searchTerm.toLowerCase());
                    return matchesFilter && matchesSearch;
                  });
                  return (
                    <div
                      key={col.key}
                      className={`rounded-lg border ${col.color} bg-white`}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        const id = Number(e.dataTransfer.getData('text/plain'));
                        if (!id) return;
                        setLeads(prev => prev.map(l => l.id === id ? { ...l, status: col.key } : l));
                      }}
                    >
                      <div className={`px-4 py-3 border-b ${col.color} ${col.bg} rounded-t-lg flex items-center justify-between`}>
                        <h4 className="text-sm font-semibold text-gray-900">{col.title}</h4>
                        <span className="text-xs text-gray-600">{items.length}</span>
                      </div>
                      <div className="p-3 space-y-3 min-h-[120px]">
                        {items.map((lead) => (
                          <div
                            key={lead.id}
                            className="bg-white border border-gray-200 rounded-md p-3 shadow-sm cursor-move"
                            draggable
                            onDragStart={(e) => {
                              e.dataTransfer.setData('text/plain', String(lead.id));
                              e.dataTransfer.effectAllowed = 'move';
                            }}
                          >
                            <div className="flex items-center justify-between">
                              <div className="font-medium text-gray-900 truncate">{lead.name}</div>
                              <span className={`text-xs px-2 py-0.5 rounded-full ${lead.priority==='high' ? 'bg-red-100 text-red-700' : lead.priority==='medium' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-700'}`}>{lead.priority}</span>
                            </div>
                            <div className="text-xs text-gray-600 truncate">{lead.company}</div>
                            <div className="mt-1 text-sm font-semibold text-gray-900">{lead.value}</div>
                            <div className="mt-2 flex gap-2">
                              <button onClick={() => openContactModal(lead)} className="text-xs text-blue-600 hover:underline">Contactează</button>
                              <button onClick={() => openContactModal(lead, 'edit')} className="text-xs text-gray-600 hover:underline">Editează</button>
                            </div>
                          </div>
                        ))}
                        {items.length === 0 && (
                          <div className="text-center text-xs text-gray-500 py-6">Trage lead-uri aici</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          
          {filteredLeads.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              Nu există lead-uri care să corespundă criteriilor de căutare.
            </div>
          )}
        </div>
      </div>

      {/* Contacts Table */}
      <div className="bg-white overflow-hidden shadow rounded-lg">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg leading-6 font-medium text-gray-900">
              Contacte ({contacts.length})
            </h3>
            <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium">
              + Contact Nou
            </button>
          </div>
          <ContactsTable contacts={contacts} />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <button className="bg-white p-6 rounded-lg shadow text-left">
          <PhoneIcon className="h-6 w-6 text-blue-600 mb-2" aria-hidden="true" />
          <h4 className="font-semibold text-gray-900 mb-1">Programează Apel</h4>
          <p className="text-sm text-gray-600">Planifică un apel cu un lead sau client</p>
        </button>
        
        <button className="bg-white p-6 rounded-lg shadow text-left">
          <EnvelopeIcon className="h-6 w-6 text-indigo-600 mb-2" aria-hidden="true" />
          <h4 className="font-semibold text-gray-900 mb-1">Trimite Email</h4>
          <p className="text-sm text-gray-600">Campanie email pentru lead-uri</p>
        </button>
        
        <button className="bg-white p-6 rounded-lg shadow text-left">
          <PresentationChartBarIcon className="h-6 w-6 text-emerald-600 mb-2" aria-hidden="true" />
          <h4 className="font-semibold text-gray-900 mb-1">Raport Vânzări</h4>
          <p className="text-sm text-gray-600">Generează raport de performanță</p>
        </button>
        
        <button className="bg-white p-6 rounded-lg shadow text-left">
          <FlagIcon className="h-6 w-6 text-amber-600 mb-2" aria-hidden="true" />
          <h4 className="font-semibold text-gray-900 mb-1">Setează Target</h4>
          <p className="text-sm text-gray-600">Definește obiective de vânzări</p>
        </button>
      </div>

      {/* Contact Lead Modal */}
      <ContactLeadModal
        open={contactModalOpen}
        lead={selectedLead ? {
          id: selectedLead.id,
          name: selectedLead.name,
          company: selectedLead.company,
          email: selectedLead.email,
          phone: selectedLead.phone,
          status: selectedLead.status,
          value: selectedLead.value,
          project: selectedLead.project,
          source: selectedLead.source,
          priority: selectedLead.priority,
        } : null}
        onClose={closeContactModal}
        initialTab={modalInitialTab}
        onSave={({ status, changes }: { status: Lead['status'], changes?: Partial<Lead> }) => {
          if (!selectedLead) return;
          setLeads(prev => prev.map(l => l.id === selectedLead.id ? { ...l, status, ...(changes || {}) } : l));
          closeContactModal();
        }}
        onStatusChange={(status: Lead['status']) => {
          if (!selectedLead) return;
          setLeads(prev => prev.map(l => l.id === selectedLead.id ? { ...l, status } : l));
        }}
      />
    </div>
  );
}

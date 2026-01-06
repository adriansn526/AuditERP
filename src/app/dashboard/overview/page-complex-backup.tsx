'use client';

import type React from 'react';
import { useState, useCallback, useEffect } from 'react';
import { Responsive, WidthProvider, Layout } from 'react-grid-layout';
import 'react-grid-layout/css/styles.css';
import 'react-resizable/css/styles.css';
import { 
  ChevronRightIcon,
  ClockIcon,
  XMarkIcon,
  PlusIcon,
  UserGroupIcon,
  CurrencyEuroIcon,
  DocumentTextIcon,
  BuildingOfficeIcon,
  CalendarDaysIcon,
  PhoneIcon,
  EnvelopeIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  SunIcon,
  CloudIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import api from '@/lib/apiClient';

const ResponsiveGridLayout = WidthProvider(Responsive);

interface Widget {
  id: string;
  title: string;
  type: 'quickActions' | 'stats' | 'calendar' | 'team';
}

interface AvailableWidget {
  type: 'quickActions' | 'stats' | 'calendar' | 'team';
  title: string;
  description: string;
  icon: React.ReactNode;
}

// Map widget types to module slug used for gating
const MODULE_FOR_WIDGET: Record<Widget['type'], string | undefined> = {
  quickActions: 'overview',
  stats: 'overview',
  calendar: 'overview',
  team: 'overview',
};

export default function DashboardOverview() {
  const [allowedModules, setAllowedModules] = useState<string[] | null>(null);
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const me = await api.me();
        if (!mounted) return;
        setAllowedModules(me.modules || []);
      } catch {
        if (!mounted) return;
        // Keep as null on error to avoid clearing widgets due to transient failures
        setAllowedModules(null);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const isWidgetTypeAllowed = useCallback((type: Widget['type']) => {
    const slug = MODULE_FOR_WIDGET[type];
    if (!slug) return true;
    if (!allowedModules) return false;
    return allowedModules.includes(slug);
  }, [allowedModules]);

  const [isEditMode, setIsEditMode] = useState(false);
  const [widgets, setWidgets] = useState<Widget[]>([
    { id: '1', title: 'Acțiuni Rapide', type: 'quickActions' },
    { id: '2', title: 'Statistici', type: 'stats' },
    { id: '3', title: 'Calendar & Vreme', type: 'calendar' },
    { id: '4', title: 'Status Echipă', type: 'team' }
  ]);

  // Filter out disallowed widgets once modules are known
  useEffect(() => {
    if (allowedModules === null) return;
    // If modules are empty, skip filtering to avoid wiping widgets due to a transient state
    if (allowedModules.length === 0) return;
    setWidgets(prev => {
      const filtered = prev.filter(w => isWidgetTypeAllowed(w.type));
      // If filtered becomes empty but 'overview' is allowed, reseed defaults
      if (filtered.length === 0 && allowedModules.includes('overview')) {
        return [
          { id: '1', title: 'Acțiuni Rapide', type: 'quickActions' },
          { id: '2', title: 'Statistici', type: 'stats' },
          { id: '3', title: 'Calendar & Vreme', type: 'calendar' },
          { id: '4', title: 'Status Echipă', type: 'team' }
        ];
      }
      return filtered;
    });
  }, [allowedModules, isWidgetTypeAllowed]);

  const [layouts, setLayouts] = useState({
    lg: [
      { i: '1', x: 0, y: 0, w: 6, h: 4, minW: 4, minH: 3 },
      { i: '2', x: 6, y: 0, w: 6, h: 4, minW: 4, minH: 3 },
      { i: '3', x: 0, y: 4, w: 6, h: 5, minW: 4, minH: 4 },
      { i: '4', x: 6, y: 4, w: 6, h: 6, minW: 4, minH: 5 }
    ],
    md: [
      { i: '1', x: 0, y: 0, w: 6, h: 4, minW: 4, minH: 3 },
      { i: '2', x: 6, y: 0, w: 6, h: 4, minW: 4, minH: 3 },
      { i: '3', x: 0, y: 4, w: 6, h: 5, minW: 4, minH: 4 },
      { i: '4', x: 6, y: 4, w: 6, h: 6, minW: 4, minH: 5 }
    ],
    sm: [
      { i: '1', x: 0, y: 0, w: 2, h: 4, minW: 2, minH: 3 },
      { i: '2', x: 0, y: 4, w: 2, h: 4, minW: 2, minH: 3 },
      { i: '3', x: 0, y: 8, w: 2, h: 5, minW: 2, minH: 4 },
      { i: '4', x: 0, y: 13, w: 2, h: 6, minW: 2, minH: 5 }
    ]
  });

  const BASE_AVAILABLE_WIDGETS: AvailableWidget[] = [
    {
      type: 'quickActions' as const,
      title: 'Acțiuni Rapide',
      description: 'Butoane pentru acțiuni frecvente',
      icon: <PlusIcon className="w-4 h-4 text-blue-600" />
    },
    {
      type: 'stats' as const,
      title: 'Statistici',
      description: 'KPI-uri și metrici importante',
      icon: <ChartBarIcon className="w-4 h-4 text-blue-600" />
    },
    {
      type: 'calendar' as const,
      title: 'Calendar & Vreme',
      description: 'Evenimente și informații meteo',
      icon: <CalendarDaysIcon className="w-4 h-4 text-blue-600" />
    },
    {
      type: 'team' as const,
      title: 'Status Echipă',
      description: 'Disponibilitatea membrilor echipei',
      icon: <UserGroupIcon className="w-4 h-4 text-blue-600" />
    }
  ];
  const availableWidgets: AvailableWidget[] = BASE_AVAILABLE_WIDGETS.filter((w) =>
    isWidgetTypeAllowed(w.type)
  );

  const toggleEditMode = () => {
    setIsEditMode(!isEditMode);
  };

  const removeWidget = (widgetId: string) => {
    setWidgets(widgets.filter(w => w.id !== widgetId));
    
    // Remove from layouts
    const newLayouts = { ...layouts };
    newLayouts.lg = layouts.lg?.filter(item => item.i !== widgetId) || [];
    newLayouts.md = layouts.md?.filter(item => item.i !== widgetId) || [];
    newLayouts.sm = layouts.sm?.filter(item => item.i !== widgetId) || [];
    setLayouts(newLayouts);
  };

  const addWidget = (availableWidget: AvailableWidget) => {
    if (!isWidgetTypeAllowed(availableWidget.type)) return;
    // Check if widget already exists
    const exists = widgets.some(w => w.type === availableWidget.type);
    if (exists) return;
    
    const newWidget: Widget = {
      id: Date.now().toString(),
      title: availableWidget.title,
      type: availableWidget.type
    };
    
    // Add layout for new widget
    const newLayouts = { ...layouts };
    const newId = newWidget.id;
    
    // Find next available position
    const existingItems = layouts.lg || [];
    const maxY = Math.max(...existingItems.map(item => item.y + item.h), 0);
    
    // Set appropriate height based on widget type
    const getWidgetHeight = (type: Widget['type']) => {
      switch (type) {
        case 'calendar': return { lg: 5, md: 5, sm: 5, minH: 4 };
        case 'team': return { lg: 6, md: 6, sm: 6, minH: 5 };
        default: return { lg: 4, md: 4, sm: 4, minH: 3 };
      }
    };
    
    const heights = getWidgetHeight(availableWidget.type);
    
    newLayouts.lg = [...(layouts.lg || []), { i: newId, x: 0, y: maxY, w: 6, h: heights.lg, minW: 4, minH: heights.minH }];
    newLayouts.md = [...(layouts.md || []), { i: newId, x: 0, y: maxY, w: 6, h: heights.md, minW: 4, minH: heights.minH }];
    newLayouts.sm = [...(layouts.sm || []), { i: newId, x: 0, y: maxY, w: 2, h: heights.sm, minW: 2, minH: heights.minH }];
    
    setLayouts(newLayouts);
    setWidgets([...widgets, newWidget]);
  };

  const onLayoutChange = useCallback((layout: Layout[], layouts: any) => {
    setLayouts(layouts);
  }, []);

  const renderWidgetContent = (widget: Widget) => {
    switch (widget.type) {
      case 'quickActions':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <button className="group p-4 bg-gradient-to-br from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 rounded-xl border border-blue-200 transition-all duration-200 hover:shadow-lg hover:scale-105">
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 bg-white rounded-xl shadow-sm group-hover:shadow-md transition-shadow">
                    <UserGroupIcon className="w-5 h-5 text-blue-600" />
                  </div>
                  <span className="text-sm font-semibold text-blue-800">Adaugă Lead</span>
                </div>
              </button>
              <button className="group p-4 bg-gradient-to-br from-emerald-50 to-emerald-100 hover:from-emerald-100 hover:to-emerald-200 rounded-xl border border-emerald-200 transition-all duration-200 hover:shadow-lg hover:scale-105">
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 bg-white rounded-xl shadow-sm group-hover:shadow-md transition-shadow">
                    <DocumentTextIcon className="w-5 h-5 text-emerald-600" />
                  </div>
                  <span className="text-sm font-semibold text-emerald-800">Ofertă Nouă</span>
                </div>
              </button>
              <button className="group p-4 bg-gradient-to-br from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 rounded-xl border border-purple-200 transition-all duration-200 hover:shadow-lg hover:scale-105">
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 bg-white rounded-xl shadow-sm group-hover:shadow-md transition-shadow">
                    <CalendarDaysIcon className="w-5 h-5 text-purple-600" />
                  </div>
                  <span className="text-sm font-semibold text-purple-800">Program Întâlnire</span>
                </div>
              </button>
              <button className="group p-4 bg-gradient-to-br from-amber-50 to-amber-100 hover:from-amber-100 hover:to-amber-200 rounded-xl border border-amber-200 transition-all duration-200 hover:shadow-lg hover:scale-105">
                <div className="flex flex-col items-center gap-2">
                  <div className="p-3 bg-white rounded-xl shadow-sm group-hover:shadow-md transition-shadow">
                    <CurrencyEuroIcon className="w-5 h-5 text-amber-600" />
                  </div>
                  <span className="text-sm font-semibold text-amber-800">Factură Nouă</span>
                </div>
              </button>
            </div>
            <div className="pt-3 border-t border-gray-100">
              <div className="flex justify-between text-xs text-gray-600">
                <span>Acțiuni astăzi: <strong className="text-blue-600">8</strong></span>
                <span>Obiectiv: <strong className="text-green-600">12</strong></span>
              </div>
              <div className="mt-2 bg-gray-200 rounded-full h-2">
                <div className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full" style={{width: '67%'}}></div>
              </div>
            </div>
          </div>
        );
      case 'stats':
        return (
          <div className="space-y-3">
            <div className="group p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-100 hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-500 rounded-lg shadow-sm">
                    <UserGroupIcon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">24</div>
                    <div className="text-sm text-gray-600">Lead-uri active</div>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-emerald-600 font-semibold">
                  <ArrowTrendingUpIcon className="w-4 h-4" />
                  <span>+12%</span>
                </div>
              </div>
            </div>
            
            <div className="group p-4 bg-gradient-to-r from-emerald-50 to-green-50 rounded-xl border border-emerald-100 hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-500 rounded-lg shadow-sm">
                    <CurrencyEuroIcon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">€127.5K</div>
                    <div className="text-sm text-gray-600">Venituri luna</div>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-emerald-600 font-semibold">
                  <ArrowTrendingUpIcon className="w-4 h-4" />
                  <span>+18.2%</span>
                </div>
              </div>
            </div>
            
            <div className="group p-4 bg-gradient-to-r from-purple-50 to-violet-50 rounded-xl border border-purple-100 hover:shadow-md transition-all duration-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-500 rounded-lg shadow-sm">
                    <BuildingOfficeIcon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-gray-900">8</div>
                    <div className="text-sm text-gray-600">Proiecte active</div>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-emerald-600 font-semibold">
                  <ArrowTrendingUpIcon className="w-4 h-4" />
                  <span>+2</span>
                </div>
              </div>
            </div>
            
            <div className="pt-2 border-t border-gray-100">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500">Performanță generală</span>
                <div className="flex items-center gap-1 text-emerald-600 font-semibold">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
                  <span>Excelent</span>
                </div>
              </div>
            </div>
          </div>
        );
      case 'calendar':
        return (
          <div className="space-y-4">
            <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-100">
              <div className="text-3xl font-bold text-gray-900">23</div>
              <div className="text-sm text-gray-600 font-medium">August 2025</div>
              <div className="text-xs text-blue-600 font-semibold mt-1">Sâmbătă</div>
              <div className="flex items-center justify-center gap-2 mt-2">
                <SunIcon className="w-4 h-4 text-amber-500" />
                <span className="text-sm font-medium text-gray-700">24°C</span>
                <span className="text-xs text-gray-500">Perfect pentru lucrări exterioare</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg border-l-4 border-blue-500 hover:bg-blue-100 transition-colors">
                <div className="flex-shrink-0 mt-1">
                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900">Întâlnire cu clientul ABC</div>
                  <div className="text-xs text-gray-600 flex items-center gap-1 mt-1">
                    <ClockIcon className="w-3 h-3" />
                    <span>10:00 - Biroul central</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-3 bg-orange-50 rounded-lg border-l-4 border-orange-500 hover:bg-orange-100 transition-colors">
                <div className="flex-shrink-0 mt-1">
                  <ExclamationTriangleIcon className="w-4 h-4 text-orange-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900">Deadline oferta XYZ</div>
                  <div className="text-xs text-gray-600 flex items-center gap-1 mt-1">
                    <ClockIcon className="w-3 h-3" />
                    <span>17:00 - Prioritate înaltă</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg border-l-4 border-green-500 hover:bg-green-100 transition-colors">
                <div className="flex-shrink-0 mt-1">
                  <CheckCircleIcon className="w-4 h-4 text-green-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900">Inspecție șantier Vila Popescu</div>
                  <div className="text-xs text-gray-600 flex items-center gap-1 mt-1">
                    <ClockIcon className="w-3 h-3" />
                    <span>14:30 - Sector 1</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'team':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border border-green-100">
                <div className="flex items-center justify-center w-8 h-8 bg-green-500 rounded-full mx-auto mb-2">
                  <CheckCircleIcon className="w-4 h-4 text-white" />
                </div>
                <div className="text-2xl font-bold text-green-600">5</div>
                <div className="text-xs text-gray-600 font-medium">Disponibili</div>
              </div>
              <div className="text-center p-3 bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl border border-amber-100">
                <div className="flex items-center justify-center w-8 h-8 bg-amber-500 rounded-full mx-auto mb-2">
                  <ClockIcon className="w-4 h-4 text-white" />
                </div>
                <div className="text-2xl font-bold text-amber-600">3</div>
                <div className="text-xs text-gray-600 font-medium">În lucru</div>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-100 hover:shadow-sm transition-all">
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold text-sm">IP</span>
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold text-gray-900">Ion Popescu</div>
                  <div className="text-xs text-gray-600">Project Manager</div>
                  <div className="text-xs text-green-600 font-medium">Disponibil • Acum 2 min</div>
                </div>
                <div className="flex gap-1">
                  <button className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors">
                    <PhoneIcon className="w-4 h-4" />
                  </button>
                  <button className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors">
                    <EnvelopeIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-100 hover:shadow-sm transition-all">
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold text-sm">MS</span>
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-amber-500 rounded-full border-2 border-white"></div>
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold text-gray-900">Maria Stan</div>
                  <div className="text-xs text-gray-600">Architect</div>
                  <div className="text-xs text-amber-600 font-medium">În lucru • Santier Vila ABC</div>
                </div>
                <div className="flex gap-1">
                  <button className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors">
                    <PhoneIcon className="w-4 h-4" />
                  </button>
                  <button className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors">
                    <EnvelopeIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-100 hover:shadow-sm transition-all">
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-semibold text-sm">AP</span>
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                </div>
                <div className="flex-1">
                  <div className="text-sm font-semibold text-gray-900">Andrei Popa</div>
                  <div className="text-xs text-gray-600">Inginer Constructor</div>
                  <div className="text-xs text-green-600 font-medium">Disponibil • Acum 15 min</div>
                </div>
                <div className="flex gap-1">
                  <button className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors">
                    <PhoneIcon className="w-4 h-4" />
                  </button>
                  <button className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors">
                    <EnvelopeIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      default:
        return <div>Widget not found</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            {/* Breadcrumbs */}
            <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-4">
              <span className="hover:text-gray-700 cursor-pointer">Dashboard</span>
              <ChevronRightIcon className="w-4 h-4" />
              <span className="text-gray-900 font-medium">Overview</span>
            </nav>
            
            {/* Title and Actions */}
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
                <div className="flex items-center mt-2 text-sm text-gray-600">
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                  </svg>
                  Privire de ansamblu asupra performanței business-ului tău
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                {/* Live Data Indicator */}
                <div className="flex items-center text-sm">
                  <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse"></div>
                  <span className="text-green-600 font-medium">Live Data</span>
                </div>
                
                {/* Last Update */}
                <div className="flex items-center text-sm text-gray-500">
                  <span>Ultima actualizare</span>
                  <ClockIcon className="w-4 h-4 ml-1 mr-1" />
                  <span>Acum 2 min</span>
                </div>
                
                {/* Edit Mode Toggle */}
                <button
                  onClick={toggleEditMode}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    isEditMode 
                      ? 'bg-blue-600 text-white hover:bg-blue-700' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {isEditMode ? 'Salvează' : 'Editează dashboard'}
                </button>
              </div>
            </div>
            
            {/* Edit Mode Indicator */}
            {isEditMode && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Adaugă Widget-uri</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {availableWidgets.map((widget) => (
                    <button
                      key={widget.type}
                      onClick={() => addWidget(widget)}
                      className="p-4 bg-white border border-gray-200 rounded-lg hover:border-blue-300 hover:shadow-md transition-all duration-200 text-left group"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                          {widget.icon}
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 text-sm">{widget.title}</h4>
                          <p className="text-xs text-gray-500 mt-1">{widget.description}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className={`dashboard-grid ${isEditMode ? 'edit-mode' : ''}`}>
          <ResponsiveGridLayout
            className="layout"
            layouts={layouts}
            onLayoutChange={onLayoutChange}
            breakpoints={{ lg: 1200, md: 996, sm: 768 }}
            cols={{ lg: 12, md: 12, sm: 2 }}
            rowHeight={90}
            isDraggable={isEditMode}
            isResizable={isEditMode}
            margin={[16, 16]}
            containerPadding={[0, 0]}
            useCSSTransforms={true}
            preventCollision={false}
            compactType="vertical"
            draggableHandle=".widget-drag-handle"
          >
            {widgets.map((widget) => (
              <div key={widget.id} className="widget-item bg-white border border-gray-200 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 group">
                {/* Widget Header */}
                <div className={`px-4 py-3 border-b border-gray-100 flex items-center justify-between bg-gradient-to-r from-gray-50 to-gray-100/50 rounded-t-xl ${isEditMode ? 'widget-drag-handle cursor-move' : ''}`}>
                  <h3 className="text-sm font-bold text-gray-900 truncate">{widget.title}</h3>
                  
                  <div className="flex items-center gap-2">
                    {isEditMode && (
                      <>
                        <div className="flex items-center gap-1 text-gray-400">
                          <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                          <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                          <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                          <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removeWidget(widget.id);
                          }}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 hover:scale-110"
                          title="Remove widget"
                        >
                          <XMarkIcon className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
                
                {/* Widget Content */}
                <div className="widget-content p-4 flex-1 overflow-hidden">
                  <div className="h-full overflow-y-auto">
                    {renderWidgetContent(widget)}
                  </div>
                </div>
              </div>
            ))}
          </ResponsiveGridLayout>
        </div>
      </div>
    </div>
  );
}

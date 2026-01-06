'use client';

import { useState, useCallback, useEffect } from 'react';
import { Responsive, WidthProvider, Layout } from 'react-grid-layout';
import { 
  PlusIcon, 
  Cog6ToothIcon,
  ChevronRightIcon,
  CalendarIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import WidgetContainer from './widgets/WidgetContainer';
import QuickActionsWidget from './widgets/QuickActionsWidget';
import CompactStatsWidget from './widgets/CompactStatsWidget';
import CalendarWidget from './widgets/CalendarWidget';
import TeamStatusWidget from './widgets/TeamStatusWidget';
import api from '@/lib/apiClient';

// Make ResponsiveGridLayout responsive
const ResponsiveGridLayout = WidthProvider(Responsive);

// Widget types and configurations
export interface WidgetConfig {
  id: string;
  type: 'quickActions' | 'stats' | 'calendar' | 'team' | 'chart' | 'activity';
  title: string;
  minW: number;
  minH: number;
  defaultW: number;
  defaultH: number;
}

export const WIDGET_TYPES: Record<string, WidgetConfig> = {
  quickActions: {
    id: 'quickActions',
    type: 'quickActions',
    title: 'Acțiuni Rapide',
    minW: 2,
    minH: 3,
    defaultW: 2,
    defaultH: 4
  },
  stats: {
    id: 'stats',
    type: 'stats',
    title: 'Statistici',
    minW: 2,
    minH: 3,
    defaultW: 2,
    defaultH: 4
  },
  calendar: {
    id: 'calendar',
    type: 'calendar',
    title: 'Calendar & Vreme',
    minW: 2,
    minH: 4,
    defaultW: 2,
    defaultH: 5
  },
  team: {
    id: 'team',
    type: 'team',
    title: 'Status Echipă',
    minW: 2,
    minH: 4,
    defaultW: 2,
    defaultH: 5
  }
};

// Map each widget type to the module slug that gates it
const MODULE_FOR_WIDGET: Record<keyof typeof WIDGET_TYPES, string | undefined> = {
  quickActions: 'overview',
  stats: 'overview',
  calendar: 'overview',
  team: 'overview',
};

interface DashboardWidget {
  id: string;
  type: keyof typeof WIDGET_TYPES;
  title: string;
}

interface DashboardGridProps {
  isEditMode?: boolean;
  onToggleEditMode?: () => void;
}

export default function DashboardGrid({ isEditMode = false, onToggleEditMode }: DashboardGridProps) {
  const [allowedModules, setAllowedModules] = useState<string[] | null>(null);

  // Load allowed modules from /api/auth/me
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const me = await api.me();
        if (!active) return;
        setAllowedModules(me.modules || []);
      } catch {
        if (!active) return;
        setAllowedModules([]);
      }
    })();
    return () => { active = false; };
  }, []);

  const isWidgetTypeAllowed = useCallback((type: keyof typeof WIDGET_TYPES) => {
    const slug = MODULE_FOR_WIDGET[type];
    if (!slug) return true;
    if (!allowedModules) return false;
    return allowedModules.includes(slug);
  }, [allowedModules]);

  // Default widgets and layout
  const [widgets, setWidgets] = useState<DashboardWidget[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('dashboard-widgets');
      if (saved) {
        return JSON.parse(saved);
      }
    }
    return [
      { id: 'quickActions-1', type: 'quickActions', title: 'Acțiuni Rapide' },
      { id: 'stats-1', type: 'stats', title: 'Statistici' },
      { id: 'calendar-1', type: 'calendar', title: 'Calendar & Vreme' },
      { id: 'team-1', type: 'team', title: 'Status Echipă' }
    ];
  });

  // Once modules are known, filter out disallowed widgets
  useEffect(() => {
    if (!allowedModules) return;
    const none = allowedModules.length === 0;
    setWidgets(prev => {
      let filtered = none ? prev : prev.filter(w => isWidgetTypeAllowed(w.type));
      // If everything was filtered out but 'overview' is allowed, reseed defaults
      const overviewAllowed = allowedModules.includes('overview');
      if (!none && filtered.length === 0 && overviewAllowed) {
        filtered = [
          { id: 'quickActions-1', type: 'quickActions', title: 'Acțiuni Rapide' },
          { id: 'stats-1', type: 'stats', title: 'Statistici' },
          { id: 'calendar-1', type: 'calendar', title: 'Calendar & Vreme' },
          { id: 'team-1', type: 'team', title: 'Status Echipă' }
        ];
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem('dashboard-widgets', JSON.stringify(filtered));
      }
      return filtered;
    });
  }, [allowedModules, isWidgetTypeAllowed]);

  const [layouts, setLayouts] = useState<Record<string, Layout[]>>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('dashboard-layout');
      if (saved) {
        return JSON.parse(saved);
      }
    }
    return {
      lg: [
        { i: 'quickActions-1', x: 0, y: 0, w: 2, h: 3, minW: 2, minH: 3 },
        { i: 'stats-1', x: 2, y: 0, w: 2, h: 3, minW: 2, minH: 3 },
        { i: 'calendar-1', x: 4, y: 0, w: 2, h: 5, minW: 2, minH: 4 },
        { i: 'team-1', x: 6, y: 0, w: 2, h: 5, minW: 2, minH: 4 }
      ],
      md: [
        { i: 'quickActions-1', x: 0, y: 0, w: 3, h: 4, minW: 2, minH: 3 },
        { i: 'stats-1', x: 3, y: 0, w: 3, h: 4, minW: 2, minH: 3 },
        { i: 'calendar-1', x: 0, y: 4, w: 3, h: 5, minW: 2, minH: 4 },
        { i: 'team-1', x: 3, y: 4, w: 3, h: 5, minW: 2, minH: 4 }
      ],
      sm: [
        { i: 'quickActions-1', x: 0, y: 0, w: 2, h: 4, minW: 2, minH: 3 },
        { i: 'stats-1', x: 0, y: 4, w: 2, h: 4, minW: 2, minH: 3 },
        { i: 'calendar-1', x: 0, y: 8, w: 2, h: 5, minW: 2, minH: 4 },
        { i: 'team-1', x: 0, y: 13, w: 2, h: 5, minW: 2, minH: 4 }
      ]
    };
  });

  const handleLayoutChange = useCallback((layout: Layout[], layouts: Record<string, Layout[]>) => {
    setLayouts(layouts);
    // Here you would typically save to localStorage or API
    localStorage.setItem('dashboard-layout', JSON.stringify(layouts));
  }, []);

  // Keep layouts in sync with widgets: add missing entries and remove stale ones
  useEffect(() => {
    setLayouts(prev => {
      const next: Record<string, Layout[]> = { ...prev };
      const ids = new Set(widgets.map(w => w.id));
      const ensureForBp = (bp: string) => {
        const current = Array.isArray(next[bp]) ? [...next[bp]] : [];
        // Remove stale layout items not present in widgets
        let updated = current.filter(item => ids.has(item.i));
        // Add missing layout items for widgets
        widgets.forEach(w => {
          if (!updated.some(item => item.i === w.id)) {
            const cfg = WIDGET_TYPES[w.type];
            const maxY = updated.length ? Math.max(...updated.map(i => i.y + i.h)) : 0;
            updated.push({
              i: w.id,
              x: 0,
              y: maxY,
              w: cfg.defaultW,
              h: cfg.defaultH,
              minW: cfg.minW,
              minH: cfg.minH,
            });
          }
        });
        next[bp] = updated;
      };
      ['lg', 'md', 'sm', 'xs', 'xxs'].forEach(ensureForBp);
      if (typeof window !== 'undefined') {
        localStorage.setItem('dashboard-layout', JSON.stringify(next));
      }
      return next;
    });
  }, [widgets]);

  const handleRemoveWidget = useCallback((widgetId: string) => {
    console.log('Removing widget:', widgetId);
    setWidgets(prev => {
      const newWidgets = prev.filter(w => w.id !== widgetId);
      console.log('New widgets:', newWidgets);
      // Save widgets to localStorage
      localStorage.setItem('dashboard-widgets', JSON.stringify(newWidgets));
      return newWidgets;
    });
    setLayouts(prev => {
      const newLayouts = { ...prev };
      Object.keys(newLayouts).forEach(breakpoint => {
        newLayouts[breakpoint] = newLayouts[breakpoint].filter(item => item.i !== widgetId);
      });
      // Save updated layout to localStorage
      localStorage.setItem('dashboard-layout', JSON.stringify(newLayouts));
      return newLayouts;
    });
  }, []);

  const handleAddWidget = useCallback((type: keyof typeof WIDGET_TYPES) => {
    if (!isWidgetTypeAllowed(type)) return;
    const widgetConfig = WIDGET_TYPES[type];
    const newId = `${type}-${Date.now()}`;
    
    // Add widget
    setWidgets(prev => {
      const newWidgets = [...prev, {
        id: newId,
        type,
        title: widgetConfig.title
      }];
      // Save widgets to localStorage
      localStorage.setItem('dashboard-widgets', JSON.stringify(newWidgets));
      return newWidgets;
    });

    // Add to layouts
    setLayouts(prev => {
      const newLayouts = { ...prev };
      Object.keys(newLayouts).forEach(breakpoint => {
        const existingItems = newLayouts[breakpoint];
        const maxY = Math.max(...existingItems.map(item => item.y + item.h), 0);
        
        newLayouts[breakpoint] = [...existingItems, {
          i: newId,
          x: 0,
          y: maxY,
          w: widgetConfig.defaultW,
          h: widgetConfig.defaultH,
          minW: widgetConfig.minW,
          minH: widgetConfig.minH
        }];
      });
      // Save layout to localStorage
      localStorage.setItem('dashboard-layout', JSON.stringify(newLayouts));
      return newLayouts;
    });
  }, []);

  const createRemoveHandler = useCallback((widgetId: string) => {
    return () => {
      console.log('handleRemoveWidget called for:', widgetId);
      handleRemoveWidget(widgetId);
    };
  }, [handleRemoveWidget]);

  const renderWidget = (widget: DashboardWidget) => {
    let content;
    switch (widget.type) {
      case 'quickActions':
        content = (
          <div className="p-4 space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <button className="p-3 bg-blue-50 hover:bg-blue-100 rounded-lg border border-blue-200 text-center">
                <div className="text-blue-600 text-sm font-medium">Adaugă Lead</div>
              </button>
              <button className="p-3 bg-green-50 hover:bg-green-100 rounded-lg border border-green-200 text-center">
                <div className="text-green-600 text-sm font-medium">Ofertă Nouă</div>
              </button>
              <button className="p-3 bg-purple-50 hover:bg-purple-100 rounded-lg border border-purple-200 text-center">
                <div className="text-purple-600 text-sm font-medium">Program Întâlnire</div>
              </button>
              <button className="p-3 bg-orange-50 hover:bg-orange-100 rounded-lg border border-orange-200 text-center">
                <div className="text-orange-600 text-sm font-medium">Factură Nouă</div>
              </button>
            </div>
          </div>
        );
        break;
      case 'stats':
        content = (
          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <div className="text-lg font-bold text-blue-600">24</div>
                <div className="text-sm text-gray-600">Lead-uri</div>
              </div>
              <div className="text-green-600 text-sm font-medium">+12%</div>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <div className="text-lg font-bold text-green-600">45.2K</div>
                <div className="text-sm text-gray-600">Venituri</div>
              </div>
              <div className="text-green-600 text-sm font-medium">+8.2%</div>
            </div>
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div>
                <div className="text-lg font-bold text-purple-600">8</div>
                <div className="text-sm text-gray-600">Proiecte</div>
              </div>
              <div className="text-green-600 text-sm font-medium">+2</div>
            </div>
          </div>
        );
        break;
      case 'calendar':
        content = (
          <div className="p-4 space-y-3">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-900">23 aug.</div>
              <div className="text-sm text-gray-500">sâm.</div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 p-2 bg-blue-50 rounded-lg">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <div className="text-sm">Întâlnire cu clientul ABC</div>
              </div>
              <div className="flex items-center gap-2 p-2 bg-orange-50 rounded-lg">
                <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                <div className="text-sm">Deadline oferta XYZ</div>
              </div>
            </div>
          </div>
        );
        break;
      case 'team':
        content = (
          <div className="p-4 space-y-3">
            <div className="flex justify-center gap-8 mb-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">2</div>
                <div className="text-xs text-gray-500">Disponibili</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">1</div>
                <div className="text-xs text-gray-500">Ocupați</div>
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-3 p-2">
                <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                <div className="flex-1">
                  <div className="text-sm font-medium">Ion Popescu</div>
                  <div className="text-xs text-gray-500">Project Manager</div>
                </div>
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              </div>
              <div className="flex items-center gap-3 p-2">
                <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
                <div className="flex-1">
                  <div className="text-sm font-medium">Maria Stan</div>
                  <div className="text-xs text-gray-500">Architect</div>
                </div>
                <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
              </div>
            </div>
          </div>
        );
        break;
      default:
        content = <div>Widget not found</div>;
    }

    return (
      <div key={widget.id} className="widget-item" style={{ height: '100%' }}>
        <WidgetContainer
          title={widget.title}
          onRemove={isEditMode ? createRemoveHandler(widget.id) : undefined}
          className="h-full"
        >
          {content}
        </WidgetContainer>
      </div>
    );
  };

  return (
    <div className="space-y-6 p-6">
      {/* Dashboard Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm rounded-xl">
        <div className="px-6 py-4">
          {/* Breadcrumbs */}
          <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-3">
            <span className="hover:text-gray-700 cursor-pointer">Dashboard</span>
            <ChevronRightIcon className="w-4 h-4" />
            <span className="text-blue-600 font-medium">Overview</span>
          </nav>
          
          {/* Header Content */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-1">Dashboard Overview</h1>
              <p className="text-gray-600 flex items-center gap-2">
                <CalendarIcon className="w-4 h-4" />
                {isEditMode ? 'Trage widget-urile pentru a le rearanja' : 'Privire de ansamblu asupra performanței business-ului tău'}
              </p>
              <div className="mt-2 text-sm text-blue-600">
                Edit Mode: {isEditMode ? 'ENABLED' : 'DISABLED'}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                ● Live Data
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <div className="text-sm text-gray-500">Ultima actualizare</div>
                  <div className="text-sm font-medium text-gray-900 flex items-center gap-1">
                    <ClockIcon className="w-4 h-4" />
                    Acum 2 min
                  </div>
                </div>
                <button
                  onClick={() => {
                    console.log('Edit button clicked, current isEditMode:', isEditMode);
                    if (onToggleEditMode) {
                      onToggleEditMode();
                    }
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isEditMode
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {isEditMode ? 'Salvează' : 'Editează dashboard'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Widget Addition Controls - Only show in edit mode */}
      {isEditMode && (
        <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600 font-medium">Adaugă widget:</span>
            {Object.entries(WIDGET_TYPES).map(([key, config]) => {
              const enabled = isWidgetTypeAllowed(key as keyof typeof WIDGET_TYPES);
              return (
                <button
                  key={key}
                  onClick={() => enabled && handleAddWidget(key as keyof typeof WIDGET_TYPES)}
                  disabled={!enabled}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors text-sm ${
                    enabled
                      ? 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  <PlusIcon className="w-4 h-4" />
                  {config.title}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Grid Layout */}
      <div className="dashboard-grid">
        <ResponsiveGridLayout
          className="layout"
          layouts={layouts}
          onLayoutChange={handleLayoutChange}
          breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
          cols={{ lg: 8, md: 6, sm: 2, xs: 2, xxs: 2 }}
          rowHeight={60}
          isDraggable={isEditMode}
          isResizable={isEditMode}
          margin={[16, 16]}
          containerPadding={[0, 0]}
          useCSSTransforms={true}
        >
          {widgets.map(renderWidget)}
        </ResponsiveGridLayout>
      </div>
    </div>
  );
}

// Keep layouts in sync with widgets: add missing entries and remove stale ones
// Note: Placed after component to keep code compact; React hooks must be inside component,
// so we export a wrapped component below to attach this effect.


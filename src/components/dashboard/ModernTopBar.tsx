'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bars3Icon, 
  BellIcon, 
  UserCircleIcon,
  MagnifyingGlassIcon,
  SunIcon,
  MoonIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon
} from '@heroicons/react/24/outline';
import { cn, fadeInUp } from '@/lib/utils';
import api, { type TenantListItem, type MeResponse } from '@/lib/apiClient';

interface TopBarProps {
  setSidebarOpen: (open: boolean) => void;
}

interface User {
  name: string;
  company: string;
  plan: string;
  avatar?: string;
}

interface Notification {
  id: number;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'info' | 'warning' | 'success' | 'error';
}

export default function ModernTopBar({ setSidebarOpen }: TopBarProps) {
  const [user, setUser] = useState<User | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const [me, setMe] = useState<MeResponse | null>(null);
  const [tenants, setTenants] = useState<TenantListItem[]>([]);
  const [userRole, setUserRole] = useState<string>('');
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: 1,
      title: 'Factură nouă',
      message: 'Factura #2024-001 a fost generată cu succes',
      time: '5 min',
      read: false,
      type: 'success'
    },
    {
      id: 2,
      title: 'Campanie marketing',
      message: 'Campania Facebook Ads necesită atenție',
      time: '15 min',
      read: false,
      type: 'warning'
    },
    {
      id: 3,
      title: 'Lead nou',
      message: 'Contact nou din formular website',
      time: '1h',
      read: true,
      type: 'info'
    }
  ]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem('pro_user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  // React to active tenant changes dispatched by Sidebar (same-tab custom event)
  useEffect(() => {
    const handler = async () => {
      try {
        const data = await api.me();
        setMe(data);
      } catch {}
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

  // Detect server-side demo auth to show a global Demo chip
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const data = await api.me();
        if (!alive) return;
        setMe(data);
        setIsDemo(data?.email === 'demo@intraconstruct.ro');
        // Seed active tenant header for subsequent requests
        api.setActiveTenantId(data?.tenantId || null);
        // Load tenants (super admin sees all; regular sees owned)
        try {
          const t = await api.getTenants();
          if (!alive) return;
          setTenants(t.tenants || []);
        } catch {}
      } catch {
        if (!alive) return;
        setIsDemo(false);
        setUserRole('');
      }
    })();
    return () => { alive = false; };
  }, []);

  // Refresh role whenever tenant, user, or tenants list changes
  useEffect(() => {
    let alive = true;
    (async () => {
      if (!me) return;
      if (me.isSuperAdmin) {
        setUserRole('admin');
        return;
      }
      // If the current user is the owner of the active tenant, treat as admin
      const currentTenantId = me.tenantId || api.getActiveTenantId();
      const currentTenant = tenants.find(t => t.id === currentTenantId);
      // We don't have ownerUserId here, but /api/tenants returns ownerEmail
      // So check by email equality when we have tenants enriched list with ownerEmail
      // Note: our local TenantListItem has only id and name, but we populated tenants from /api/tenants
      // which augments items to include ownerEmail in runtime, so we cast to any here safely
      const ownerEmail = (currentTenant as any)?.ownerEmail as string | undefined;
      if (ownerEmail && me.email && ownerEmail.toLowerCase() === me.email.toLowerCase()) {
        setUserRole('admin');
        return;
      }
      // Fallback to membership endpoint: get my role for the active tenant from DB
      try {
        const membership = await api.getMyMembership();
        if (!alive) return;
        const normalized = (membership as any)?.role ? String((membership as any).role).toLowerCase() : 'member';
        setUserRole(normalized);
      } catch {
        if (!alive) return;
        setUserRole('member');
      }
    })();
    return () => { alive = false; };
  }, [me?.tenantId, me?.email, me?.isSuperAdmin, tenants]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleLogout = () => {
    localStorage.removeItem('pro_user');
    window.location.href = '/pro';
  };

  const markAsRead = (id: number) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const getNotificationIcon = (type: string) => {
    const baseClasses = "w-2 h-2 rounded-full";
    switch (type) {
      case 'success': return `${baseClasses} bg-green-500`;
      case 'warning': return `${baseClasses} bg-yellow-500`;
      case 'error': return `${baseClasses} bg-red-500`;
      default: return `${baseClasses} bg-blue-500`;
    }
  };

  const getPlanBadgeStyle = (plan: string) => {
    switch (plan?.toLowerCase()) {
      case 'admin':
        return 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-lg shadow-purple-500/25';
      case 'standard':
        return 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/25';
      default:
        return 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-lg shadow-green-500/25';
    }
  };

  const planLabel = me?.isSuperAdmin ? 'ADMIN' : (user?.plan?.toUpperCase() || 'STANDARD');
  const planStyleKey = me?.isSuperAdmin ? 'admin' : (user?.plan?.toLowerCase() || 'standard');

  // Compute display name and role label
  const displayName = me?.name || user?.name || (me?.email ? me.email.split('@')[0] : '') || 'Utilizatorul actual';
  const roleLabel = (userRole || (me?.isSuperAdmin ? 'admin' : 'member')).toString();

  return (
    <motion.div 
      className="relative z-10 flex-shrink-0 flex h-16 bg-white/80 backdrop-blur-xl border-b border-gray-200/50 shadow-sm"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Mobile menu button */}
      <motion.button
        type="button"
        className="px-4 border-r border-gray-200/50 text-gray-500 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-blue-500 md:hidden transition-colors duration-200"
        onClick={() => setSidebarOpen(true)}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <span className="sr-only">Open sidebar</span>
        <Bars3Icon className="h-6 w-6" aria-hidden="true" />
      </motion.button>
      
      <div className="flex-1 px-4 flex justify-between items-center">
        {/* Left side - Search */}
        <div className="flex-1 flex items-center max-w-lg">
          <div className="relative w-full">
            <motion.div
              className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none"
              whileHover={{ scale: 1.1 }}
            >
              <MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />
            </motion.div>
            <input
              type="text"
              placeholder="Caută în dashboard..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-xl bg-gray-50/50 backdrop-blur-sm text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
            {searchQuery && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
                onClick={() => setSearchQuery('')}
              >
                <span className="text-gray-400 hover:text-gray-600 text-sm">✕</span>
              </motion.button>
            )}
          </div>
        </div>
        
        {/* Right side - Actions */}
        <div className="ml-4 flex items-center space-x-3">
          {/* Dark mode toggle */}
          <motion.button
            type="button"
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all duration-200"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <AnimatePresence mode="wait">
              {isDarkMode ? (
                <motion.div
                  key="sun"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <SunIcon className="h-5 w-5" />
                </motion.div>
              ) : (
                <motion.div
                  key="moon"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <MoonIcon className="h-5 w-5" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>

          {/* Notifications */}
          <div className="relative">
            <motion.button
              type="button"
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-all duration-200"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <BellIcon className="h-5 w-5" />
              {unreadCount > 0 && (
                <motion.span
                  className="absolute -top-1 -right-1 h-5 w-5 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs rounded-full flex items-center justify-center shadow-lg"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                >
                  {unreadCount}
                </motion.span>
              )}
            </motion.button>

            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-gray-200/50 backdrop-blur-xl z-50"
                >
                  <div className="p-4 border-b border-gray-100">
                    <h3 className="text-lg font-semibold text-gray-900">Notificări</h3>
                    <p className="text-sm text-gray-500">{unreadCount} necitite</p>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.map((notification) => (
                      <motion.div
                        key={notification.id}
                        className={cn(
                          "p-4 border-b border-gray-50 hover:bg-gray-50 cursor-pointer transition-colors duration-200",
                          !notification.read && "bg-blue-50/50"
                        )}
                        onClick={() => markAsRead(notification.id)}
                        whileHover={{ x: 4 }}
                      >
                        <div className="flex items-start space-x-3">
                          <div className={getNotificationIcon(notification.type)} />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900">{notification.title}</p>
                            <p className="text-sm text-gray-500 mt-1">{notification.message}</p>
                            <p className="text-xs text-gray-400 mt-2">{notification.time} în urmă</p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  <div className="p-3 border-t border-gray-100">
                    <button className="w-full text-center text-sm text-blue-600 hover:text-blue-700 font-medium">
                      Vezi toate notificările
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User menu */}
          <div className="relative">
            <motion.button
              type="button"
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-3 p-2 rounded-xl hover:bg-gray-100 transition-all duration-200"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="text-right hidden sm:block">
                <p className="text-sm font-medium text-gray-900">{displayName || 'Utilizatorul actual'}</p>
                <p className="text-xs text-gray-500 capitalize">{roleLabel}</p>
              </div>
              <div className="relative">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-medium text-sm">
                    {(displayName || 'Utilizatorul actual').charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
              </div>
            </motion.button>

            <AnimatePresence>
              {showUserMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border border-gray-200/50 backdrop-blur-xl z-50"
                >
                  <div className="p-4 border-b border-gray-100">
                    <p className="font-medium text-gray-900">{displayName || 'Utilizatorul actual'}</p>
                    <p className="text-sm text-gray-500 capitalize">{roleLabel}</p>
                  </div>
                  <div className="py-2">
                    <motion.button
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-3"
                      whileHover={{ x: 4 }}
                    >
                      <UserCircleIcon className="h-4 w-4" />
                      <span>Profil</span>
                    </motion.button>
                    <motion.button
                      className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-3"
                      whileHover={{ x: 4 }}
                    >
                      <Cog6ToothIcon className="h-4 w-4" />
                      <span>Setări</span>
                    </motion.button>
                  </div>
                  <div className="border-t border-gray-100 py-2">
                    <motion.button
                      onClick={handleLogout}
                      className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center space-x-3"
                      whileHover={{ x: 4 }}
                    >
                      <ArrowRightOnRectangleIcon className="h-4 w-4" />
                      <span>Deconectare</span>
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Plan badge */}
          <motion.div 
            className="hidden sm:block"
            whileHover={{ scale: 1.05 }}
          >
            <span className={cn(
              "inline-flex items-center px-3 py-1.5 rounded-full text-xs font-medium",
              getPlanBadgeStyle(planStyleKey)
            )}>
              {planLabel}
            </span>
          </motion.div>

          {/* Tenant switcher (visible if multiple tenants or super admin) */}
          {(tenants?.length || 0) > 1 && (
            <div className="hidden sm:block">
              <select
                className="ml-2 px-2 py-1 text-sm border border-gray-300 rounded-lg bg-white text-gray-900 hover:bg-gray-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                value={me?.tenantId || ''}
                onChange={async (e) => {
                  const id = e.target.value || null;
                  api.setActiveTenantId(id);
                  // Optionally refresh current page data by reloading or refetching /me
                  try {
                    const data = await api.me();
                    setMe(data);
                  } catch {}
                  // Notify rest of app (e.g., Sidebar) about tenant change
                  if (typeof window !== 'undefined') {
                    window.dispatchEvent(new Event('active-tenant-changed'));
                  }
                }}
              >
                {tenants.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Demo chip */}
          {isDemo && (
            <span className="hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
              Demo
            </span>
          )}
        </div>
      </div>

      {/* Click outside handlers */}
      {(showNotifications || showUserMenu) && (
        <div 
          className="fixed inset-0 z-40" 
          onClick={() => {
            setShowNotifications(false);
            setShowUserMenu(false);
          }}
        />
      )}
    </motion.div>
  );
}

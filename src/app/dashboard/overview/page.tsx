'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShieldCheckIcon,
  ExclamationTriangleIcon,
  DocumentTextIcon,
  UsersIcon,
  FolderIcon,
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';
import erpnext from '@/lib/erpnextClient';

export default function DashboardOverview() {
  const [kpis, setKpis] = useState({
    total_projects: 0,
    active_projects: 0,
    total_findings: 0,
    critical_findings: 0,
    reports_pending: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const data = await erpnext.getDashboardKPIs();
      setKpis(data);
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    {
      name: 'Audit Nou',
      href: '/dashboard/audits',
      icon: ShieldCheckIcon,
      color: 'bg-blue-600 hover:bg-blue-700',
    },
    {
      name: 'Constatare Nouă',
      href: '/dashboard/findings',
      icon: ExclamationTriangleIcon,
      color: 'bg-orange-600 hover:bg-orange-700',
    },
    {
      name: 'Raport Nou',
      href: '/dashboard/reports',
      icon: DocumentTextIcon,
      color: 'bg-green-600 hover:bg-green-700',
    },
    {
      name: 'Client Nou',
      href: '/dashboard/clients',
      icon: UsersIcon,
      color: 'bg-purple-600 hover:bg-purple-700',
    },
  ];

  const stats = [
    {
      name: 'Audituri Active',
      value: kpis.active_projects,
      total: kpis.total_projects,
      icon: ShieldCheckIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      href: '/dashboard/audits',
    },
    {
      name: 'Constatări Critice',
      value: kpis.critical_findings,
      total: kpis.total_findings,
      icon: ExclamationTriangleIcon,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
      href: '/dashboard/findings',
    },
    {
      name: 'Rapoarte Pending',
      value: kpis.reports_pending,
      icon: DocumentTextIcon,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
      href: '/dashboard/reports',
    },
    {
      name: 'Total Proiecte',
      value: kpis.total_projects,
      icon: FolderIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      href: '/dashboard/projects',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg shadow-lg p-6 text-white">
        <h1 className="text-3xl font-bold mb-2">Bine ai venit în AuditERP</h1>
        <p className="text-blue-100">
          Platformă integrată pentru gestionarea auditurilor și rapoartelor
        </p>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Acțiuni Rapide</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action) => (
            <Link
              key={action.name}
              href={action.href}
              className={`${action.color} text-white rounded-lg shadow-md p-6 flex items-center gap-4 transition-transform hover:scale-105`}
            >
              <action.icon className="h-8 w-8" />
              <span className="font-semibold">{action.name}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div>
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Statistici Generale</h2>
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Se încarcă datele...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <Link
                key={stat.name}
                href={stat.href}
                className="bg-white overflow-hidden shadow rounded-lg hover:shadow-lg transition-shadow"
              >
                <div className="p-5">
                  <div className="flex items-center">
                    <div className={`flex-shrink-0 ${stat.bgColor} rounded-md p-3`}>
                      <stat.icon className={`h-6 w-6 ${stat.color}`} />
                    </div>
                    <div className="ml-5 w-0 flex-1">
                      <dl>
                        <dt className="text-sm font-medium text-gray-500 truncate">{stat.name}</dt>
                        <dd className="flex items-baseline">
                          <div className="text-2xl font-semibold text-gray-900">{stat.value}</div>
                          {stat.total !== undefined && (
                            <div className="ml-2 text-sm text-gray-500">/ {stat.total}</div>
                          )}
                        </dd>
                      </dl>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Recent Activity & Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Recent Audits */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">Audituri Recente</h3>
              <Link href="/dashboard/audits" className="text-sm text-blue-600 hover:text-blue-800">
                Vezi toate →
              </Link>
            </div>
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <ShieldCheckIcon className="h-5 w-5 text-blue-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">Audit #{i}</p>
                    <p className="text-xs text-gray-500">În progres</p>
                  </div>
                  <span className="text-xs text-gray-500">
                    <ClockIcon className="h-4 w-4 inline mr-1" />
                    Azi
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Performance Chart Placeholder */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Performanță Lunară</h3>
            <div className="flex items-center justify-center h-48 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg">
              <div className="text-center">
                <ChartBarIcon className="h-12 w-12 text-blue-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600">Grafic în dezvoltare</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Status Sistem</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-3">
              <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-700">ERPNext: <span className="font-semibold text-green-600">Online</span></span>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-700">Database: <span className="font-semibold text-green-600">Conectat</span></span>
            </div>
            <div className="flex items-center gap-3">
              <div className="h-3 w-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-700">Cache: <span className="font-semibold text-green-600">Activ</span></span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

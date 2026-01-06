'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import ModernSidebar from '@/components/dashboard/ModernSidebar';
import ModernTopBar from '@/components/dashboard/ModernTopBar';
import { AuthProvider } from '@/lib/auth/AuthProvider';
import api from '@/lib/apiClient';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isDemo, setIsDemo] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    let alive = true;
    const checkAuth = async () => {
      try {
        // Check for demo token
        const token = window.localStorage.getItem('auth_token');
        if (token && token.startsWith('demo_token_')) {
          if (!alive) return;
          setIsAuthenticated(true);
          setIsDemo(true);
          return;
        }
        
        const data = await api.me();
        if (!alive) return;
        setIsAuthenticated(true);
        setIsDemo(data?.email === 'demo@intraconstruct.ro' || data?.email === 'demo@auditerp.ro');
      } catch {
        if (!alive) return;
        setIsAuthenticated(false);
        const next = encodeURIComponent(pathname || '/dashboard/overview');
        router.replace(`/auth/sign-in?next=${next}`);
      }
    };
    checkAuth();
    return () => { alive = false; };
  }, [pathname, router]);

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600 mx-auto mb-4"></div>
            <div className="absolute inset-0 rounded-full h-12 w-12 border-4 border-transparent border-r-purple-400 animate-spin mx-auto" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
          </div>
          <p className="text-gray-700 font-medium">Se încarcă dashboard-ul...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) return null; // Redirecting

  return (
    <AuthProvider>
      <div className="h-screen flex overflow-hidden bg-gradient-to-br from-gray-50 via-white to-blue-50">
        {/* Sidebar */}
        <div className="z-20">
          <ModernSidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        </div>
        
        {/* Main content */}
        <div className="flex flex-col w-0 flex-1 overflow-hidden md:pl-72">
          <ModernTopBar setSidebarOpen={setSidebarOpen} />
          
          {/* Page content */}
          <main className="flex-1 relative overflow-y-auto focus:outline-none">
            <div className="py-6">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 md:px-8">
                {isDemo && (
                  <div className="mb-4 rounded-lg border border-blue-300 bg-blue-50 p-4 text-sm text-blue-900 flex items-center justify-between">
                    <div>
                      <strong>🚀 Mod Demo:</strong> Explorezi platforma în modul demo. Toate funcționalitățile sunt disponibile cu date exemplu.
                    </div>
                    <button
                      onClick={() => {
                        window.localStorage.removeItem('auth_token');
                        document.cookie = 'auth_token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:01 GMT;';
                        router.replace('/');
                      }}
                      className="ml-4 inline-flex items-center rounded-md bg-blue-600 px-3 py-1.5 text-white hover:bg-blue-700 transition"
                    >
                      Ieși din Demo
                    </button>
                  </div>
                )}
                {children}
              </div>
            </div>
          </main>
        </div>
      </div>
    </AuthProvider>
  );
}

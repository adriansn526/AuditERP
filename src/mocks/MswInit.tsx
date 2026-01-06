'use client';

import { useEffect } from 'react';

export default function MswInit() {
  useEffect(() => {
    const shouldMock = process.env.NEXT_PUBLIC_DATA_PROVIDER === 'mock' || process.env.NODE_ENV === 'development';
    if (shouldMock) {
      // Avoid starting MSW multiple times across layouts
      if (typeof window !== 'undefined' && (window as any).__msw_started) return;
      // Only start in browser, dynamically import to avoid SSR issues
      import('./browser').then(({ worker }) => {
        // Bypass non-API requests (e.g., Next.js page navigations like /dashboard/projects/p1)
        // and explicitly set the service worker URL for Next.js dev environment
        worker
          .start({
            onUnhandledRequest: 'bypass',
            serviceWorker: { url: '/mockServiceWorker.js' },
          })
          .then(() => {
            // eslint-disable-next-line no-console
            console.info('[MSW] Service Worker started');
            (window as any).__msw_started = true;
          });
      });
    }
  }, []);

  return null;
}

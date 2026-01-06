'use client';

import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

export function useNavigationLoader() {
  const router = useRouter();

  const navigateWithLoader = useCallback((url: string) => {
    // Dispatch custom event to trigger loading bar
    window.dispatchEvent(new CustomEvent('navigation-start'));
    
    // Navigate to the new URL
    router.push(url);
  }, [router]);

  return { navigateWithLoader };
}

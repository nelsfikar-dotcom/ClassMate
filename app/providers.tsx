'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';
import { useState, type ReactNode } from 'react';
import ThemeProvider from '../src/components/providers/ThemeProvider';
import { SidebarProvider } from '../src/components/layout/SidebarContext';
import { getQueryClient } from '../src/lib/query-client';

/**
 * Root providers wrapper for the app.
 * Wraps all children with:
 * - MUI ThemeProvider
 * - Emotion CacheProvider (via ThemeProvider)
 * - SidebarProvider
 * - TanStack Query QueryClientProvider
 * - Sonner Toaster
 */
export function Providers({ children }: { children: ReactNode }) {
  // Create a stable QueryClient instance for the session
  const [queryClient] = useState(() => getQueryClient());

  return (
    <SidebarProvider>
      <ThemeProvider>
        <QueryClientProvider client={queryClient}>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: 'var(--mui-palette-background-paper)',
                color: 'var(--mui-palette-text-primary)',
                border: '1px solid var(--mui-palette-divider)',
              },
            }}
          />
        </QueryClientProvider>
      </ThemeProvider>
    </SidebarProvider>
  );
}

export default Providers;
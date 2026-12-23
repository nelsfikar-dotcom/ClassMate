'use client';

import * as React from 'react';

interface SidebarContextValue {
  isMobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
  toggleMobile: () => void;
  isPinnedOpen: boolean;
  togglePinnedOpen: () => void;
}

const SidebarContext = React.createContext<SidebarContextValue | undefined>(undefined);

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [isMobileOpen, setIsMobileOpen] = React.useState(false);
  const [isPinnedOpen, setIsPinnedOpen] = React.useState(false);

  const setMobileOpen = React.useCallback((open: boolean) => {
    setIsMobileOpen(open);
  }, []);

  const toggleMobile = React.useCallback(() => {
    setIsMobileOpen((prev) => !prev);
  }, []);

  const togglePinnedOpen = React.useCallback(() => {
    setIsPinnedOpen((prev) => !prev);
  }, []);

  const value = React.useMemo(
    () => ({ isMobileOpen, setMobileOpen, toggleMobile, isPinnedOpen, togglePinnedOpen }),
    [isMobileOpen, setMobileOpen, toggleMobile, isPinnedOpen, togglePinnedOpen]
  );

  return (
    <SidebarContext.Provider value={value}>
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar(): SidebarContextValue {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error('useSidebar must be used within a SidebarProvider');
  }
  return context;
}

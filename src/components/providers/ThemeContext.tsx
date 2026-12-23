'use client';

import * as React from 'react';

export type ThemeMode = 'light' | 'dark';

interface ThemeContextValue {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
}

export const ThemeContext = React.createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  // Keep the server render and the first browser render identical.
  const [mode, setModeState] = React.useState<ThemeMode>('light');
  const [initialized, setInitialized] = React.useState(false);

  React.useEffect(() => {
    const stored = window.localStorage.getItem('theme-mode') as ThemeMode | null;
    const preferredMode = stored === 'light' || stored === 'dark'
      ? stored
      : window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    setModeState(preferredMode);
    setInitialized(true);
  }, []);

  // Apply theme to document for SSR hydration consistency
  React.useEffect(() => {
    if (!initialized) return;
    const root = document.documentElement;
    root.setAttribute('data-theme', mode);
    localStorage.setItem('theme-mode', mode);
  }, [initialized, mode]);

  // Listen for system theme changes
  React.useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = (e: MediaQueryListEvent) => {
      const stored = localStorage.getItem('theme-mode');
      if (!stored) {
        setModeState(e.matches ? 'dark' : 'light');
      }
    };
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const setMode = (newMode: ThemeMode) => {
    setModeState(newMode);
  };

  const toggleMode = () => {
    setModeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const value = React.useMemo(
    () => ({ mode, setMode, toggleMode }),
    [mode]
  );

  return (
    <ThemeContext.Provider value={value}>
      {/* MUI ThemeProvider is handled by the outer ThemeProvider in ThemeProvider.tsx */}
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeMode(): ThemeContextValue {
  const context = React.useContext(ThemeContext);
  if (!context) {
    throw new Error('useThemeMode must be used within a ThemeProvider');
  }
  return context;
}

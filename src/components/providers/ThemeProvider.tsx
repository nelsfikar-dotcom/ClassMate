'use client';

import * as React from 'react';
import { ThemeProvider as MuiThemeProvider, CssBaseline, StyledEngineProvider } from '@mui/material';
import { CacheProvider, type EmotionCache } from '@emotion/react';
import createCache from '@emotion/cache';
import { createAppTheme } from '../../theme/theme';
import { ThemeContext, ThemeProvider as ThemeContextProvider } from './ThemeContext';

// Create an Emotion cache with a specific key to avoid conflicts with other caches.
function createEmotionCache(): EmotionCache {
  return createCache({ key: 'mui', prepend: true });
}

export interface ThemeProviderProps {
  /** Children to render within the provider */
  children: React.ReactNode;
  /** Optional custom Emotion cache (useful for SSR) */
  emotionCache?: EmotionCache;
}

/**
 * Wraps the application with MUI ThemeProvider, CssBaseline and Emotion CacheProvider.
 * This component should be used on the client side (e.g., in app/providers.tsx).
 * Now includes ThemeContext for dark/light mode switching with localStorage persistence.
 */
export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children, emotionCache }) => {
  const cache = React.useMemo(() => emotionCache ?? createEmotionCache(), [emotionCache]);

  // Use ThemeContext to manage mode and create MUI theme dynamically
  // We use a separate inner component to access the theme mode from context
  const ThemeInner = ({ children }: { children: React.ReactNode }) => {
    const context = React.useContext(ThemeContext);
    if (!context) {
      throw new Error('ThemeInner must be used within a ThemeProvider');
    }
    const { mode } = context;
    const muiTheme = React.useMemo(() => createAppTheme(mode), [mode]);

    return (
      <MuiThemeProvider theme={muiTheme}>
        <CssBaseline />
        {children}
      </MuiThemeProvider>
    );
  };

  return (
    <CacheProvider value={cache}>
      {/* StyledEngineProvider ensures that MUI styles are injected before user styles */}
      <StyledEngineProvider injectFirst>
        <ThemeContextProvider>
          <ThemeInner>{children}</ThemeInner>
        </ThemeContextProvider>
      </StyledEngineProvider>
    </CacheProvider>
  );
};

export default ThemeProvider;

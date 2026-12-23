import * as React from 'react';

/**
 * Hook for responsive breakpoints matching Stitch design system.
 * Mobile breakpoint: < 1024px (lg)
 * Desktop breakpoint: >= 1024px (lg)
 */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = React.useState(false);

  React.useEffect(() => {
    const media = window.matchMedia(query);
    if (media.matches !== matches) {
      setMatches(media.matches);
    }
    const listener = () => setMatches(media.matches);
    media.addEventListener('change', listener);
    return () => media.removeEventListener('change', listener);
  }, [matches, query]);

  return matches;
}

/**
 * Convenience hook for Stitch mobile breakpoint (< 1024px)
 */
export function useIsMobile(): boolean {
  return useMediaQuery('(max-width: 1023px)');
}

/**
 * Convenience hook for Stitch desktop breakpoint (>= 1024px)
 */
export function useIsDesktop(): boolean {
  return useMediaQuery('(min-width: 1024px)');
}

/**
 * Convenience hook for Stitch tablet breakpoint
 */
export function useIsTablet(): boolean {
  return useMediaQuery('(min-width: 600px) and (max-width: 1023px)');
}
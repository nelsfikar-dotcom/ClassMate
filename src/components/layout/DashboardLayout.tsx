import * as React from 'react';
import { Box, CssBaseline, useMediaQuery, useTheme } from '@mui/material';
import { cn } from '../../utils/cn';
import { AppSidebar } from '../layout/AppSidebar';
import { Topbar } from '../layout/Topbar';
import { useSidebar } from './SidebarContext';

// DashboardLayout - combines sidebar + topbar + content area
// Uses Tailwind for layout utilities only (flex, grid, spacing, responsive)
// Uses MUI for all components

export interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('lg')); // lg = 1024px
  const { isMobileOpen, setMobileOpen } = useSidebar();

  const handleMobileMenuClick = () => {
    setMobileOpen(true);
  };

  const handleMobileSidebarClose = () => {
    setMobileOpen(false);
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar - drawer on mobile, permanent on desktop */}
      <React.Suspense fallback={<Box component="aside" sx={{ width: { lg: 248 }, flexShrink: 0 }} />}>
        <AppSidebar
          mobileOpen={isMobileOpen}
          onMobileClose={handleMobileSidebarClose}
        />
      </React.Suspense>

      {/* Main content area */}
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0, // Prevents flex overflow issues
          [muiTheme.breakpoints.up('lg')]: {
            marginLeft: 0, // Sidebar is in flow on desktop
          },
        }}
      >
        {/* Topbar - includes mobile menu button */}
        <Topbar onMenuClick={handleMobileMenuClick} />

        {/* Content wrapper */}
        <Box sx={{ flexGrow: 1, pt: { xs: '68px', sm: '76px' }, px: { xs: 2, sm: 3, lg: 4 }, pb: { xs: 4, lg: 5 } }}>
          {children}
        </Box>
      </Box>
    </Box>
  );
};

import * as React from 'react';
import { AppBar, Box, IconButton, Stack, Toolbar, Tooltip, Typography } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import MenuIcon from '@mui/icons-material/Menu';
import { useTheme } from '@mui/material/styles';
import { useThemeMode } from '../providers/ThemeContext';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import { useRouter } from 'next/navigation';
import { createSupabaseBrowserClient } from '../../lib/supabase';
import { queryKeys } from '../../lib/query-keys';

export interface TopbarProps {
  onMenuClick?: () => void;
}

export const Topbar = ({ onMenuClick }: TopbarProps) => {
  const muiTheme = useTheme();
  const { mode, toggleMode } = useThemeMode();
  const router = useRouter();
  const { data: activeSemester } = useQuery({
    queryKey: queryKeys.semesters.active(),
    queryFn: async () => {
      const response = await fetch('/api/semesters/active', { credentials: 'include' });
      const result = await response.json() as { success?: boolean; data?: { name: string; year: string } | null; error?: string };
      if (!response.ok || !result.success) throw new Error(result.error || 'Semester aktif gagal dimuat.');
      if (!result.data) return '';
      const { name, year } = result.data;
      return name.toLocaleLowerCase().includes(year.toLocaleLowerCase()) ? name : `${name} ${year}`;
    },
  });

  const handleSignOut = async () => {
    await createSupabaseBrowserClient().auth.signOut();
    router.replace('/login');
    router.refresh();
  };

  return (
    <AppBar
      position="fixed"
      sx={{
        backgroundColor: (theme) => theme.palette.surface[0],
        color: muiTheme.palette.text.primary,
        borderBottom: `1px solid ${muiTheme.palette.outlineVariant}`,
        zIndex: muiTheme.zIndex.topbar,
      }}
    >
      <Toolbar sx={{ minHeight: { xs: 60, sm: 68 }, px: { xs: 2, sm: 3 } }}>
        <Box sx={{ flexGrow: 1 }}>
          <Stack component="div" direction="row" sx={{ alignItems: 'center', justifyContent: 'flex-start' }}>
            <IconButton
              color="inherit"
              aria-label="open sidebar"
              onClick={onMenuClick}
              sx={{
                marginRight: 2,
                [muiTheme.breakpoints.up('lg')]: {
                  display: 'none',
                },
              }}
            >
              <MenuIcon fontSize="inherit" />
            </IconButton>

            <Typography variant="body2" color="text.secondary" noWrap sx={{ display: { xs: 'block', lg: 'none' }, fontWeight: 600, letterSpacing: '.01em' }}>
              Ruang kerja akademik
            </Typography>
          </Stack>
        </Box>

        <Box sx={{ display: { xs: 'none', lg: 'flex' }, mx: 2 }}>
          <Stack component="div" direction="row" sx={{ alignItems: 'center', justifyContent: 'flex-end' }}>
            {/* Semester badge */}
            <Box sx={{ mr: 2.5, px: 1.25, py: 0.75, borderRadius: 2, backgroundColor: 'action.hover' }}>
              {activeSemester && <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>{activeSemester}</Typography>}
            </Box>

            {/* Theme toggle */}
            <Tooltip title={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}>
              <IconButton
                color="inherit"
                aria-label={mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
                onClick={toggleMode}
                sx={{ mr: 1 }}
              >
                {mode === 'light' ? (
                  <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                    dark_mode
                  </span>
                ) : (
                  <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                    light_mode
                  </span>
                )}
              </IconButton>
            </Tooltip>

            {/* User avatar */}
            <Box sx={{ mr: 2 }}>
              <span className="material-symbols-outlined" style={{ fontSize: 36, color: muiTheme.palette.primary.main }}>
                account_circle
              </span>
            </Box>

            {/* Notifications icon */}
            <IconButton color="inherit" aria-label="notifications">
              <span className="material-symbols-outlined" style={{ fontSize: 20 }}>
                notifications
              </span>
            </IconButton>
            <Tooltip title="Keluar"><IconButton color="inherit" aria-label="Keluar" onClick={handleSignOut}><ExitToAppIcon fontSize="small" /></IconButton></Tooltip>
          </Stack>
        </Box>
        <Tooltip title="Keluar"><IconButton aria-label="Keluar" onClick={handleSignOut} sx={{ display: { xs: 'inline-flex', lg: 'none' }, color: 'text.secondary' }}><ExitToAppIcon fontSize="small" /></IconButton></Tooltip>
      </Toolbar>
    </AppBar>
  );
};

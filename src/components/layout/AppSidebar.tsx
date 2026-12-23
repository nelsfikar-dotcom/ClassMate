'use client';

import * as React from 'react';
import { Drawer, List, ListItemButton, ListItemIcon, ListItemText, IconButton, Box, Divider, CssBaseline, Tooltip, Typography, useMediaQuery, useTheme } from '@mui/material';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import { useSidebar } from './SidebarContext';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

// Material Symbols icon components — no props accepted (avoids fontSize typing issues)
const DashboardIcon = () => <span className="material-symbols-outlined" style={{ fontSize: 24 }}>dashboard</span>;
const LibraryIcon = () => <span className="material-symbols-outlined" style={{ fontSize: 24 }}>library_books</span>;
const LibraryBooksIcon = () => <span className="material-symbols-outlined" style={{ fontSize: 24 }}>library_books</span>;
const PeopleIcon = () => <span className="material-symbols-outlined" style={{ fontSize: 24 }}>people</span>;
const GradeIcon = () => <span className="material-symbols-outlined" style={{ fontSize: 24 }}>grade</span>;
const DescriptionIcon = () => <span className="material-symbols-outlined" style={{ fontSize: 24 }}>description</span>;
const SettingsIcon = () => <span className="material-symbols-outlined" style={{ fontSize: 24 }}>settings</span>;

const navItems = [
  { href: '/dashboard', icon: <DashboardIcon />, label: 'Dashboard' },
  { href: '/data-kelas', icon: <LibraryIcon />, label: 'Data Kelas' },
  { href: '/mata-kuliah', icon: <LibraryBooksIcon />, label: 'Mata Kuliah' },
  { href: '/mahasiswa', icon: <PeopleIcon />, label: 'Mahasiswa' },
  { href: '/input-nilai', icon: <GradeIcon />, label: 'Input Nilai' },
  { href: '/rekap-nilai', icon: <DescriptionIcon />, label: 'Rekap Nilai' },
  { href: '/pengaturan', icon: <SettingsIcon />, label: 'Pengaturan' },
];

const NavList = ({ onSelect, pathname, collapsed = false }: { onSelect?: () => void; pathname: string; collapsed?: boolean }) => (
  <List>
    {navItems.map((item) => (
      <Tooltip key={item.href} title={collapsed ? item.label : ''} placement="right" arrow>
        <ListItemButton
          component={Link}
          href={item.href}
          selected={pathname === item.href || pathname.startsWith(`${item.href}/`)}
          onClick={onSelect}
          aria-label={collapsed ? item.label : undefined}
          sx={{
            textDecoration: 'none',
            minHeight: 48,
            borderRadius: '12px',
            mx: 1.5,
            color: 'text.secondary',
            '&:hover': { backgroundColor: 'action.hover', color: 'text.primary' },
            '&.Mui-selected': { color: 'primary.main', backgroundColor: 'action.selected' },
            '&.Mui-selected:hover': { backgroundColor: 'action.selected' },
            '& .MuiListItemIcon-root': {
              minWidth: 40,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            },
          }}
        >
          <ListItemIcon>{item.icon}</ListItemIcon>
          <ListItemText primary={<Typography variant="body1" sx={{ whiteSpace: 'nowrap' }}>{item.label}</Typography>} sx={{ display: collapsed ? 'none' : 'block' }} />
        </ListItemButton>
      </Tooltip>
    ))}
  </List>
);

const DrawerHeader = ({ children, onClose }: { children: React.ReactNode; onClose: () => void }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2, py: 1.5 }}>
    {children}
    <IconButton onClick={onClose} edge="end" aria-label="close drawer" size="small">
      <ExitToAppIcon fontSize="inherit" />
    </IconButton>
  </Box>
);

const SidebarLogo = ({ expanded, pinned, onTogglePin }: { expanded: boolean; pinned: boolean; onTogglePin: () => void }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 1.5, py: 2 }}>
    <Box component="img" src="/logo.png" alt="ClassMate" sx={{ width: 40, height: 40, flexShrink: 0, borderRadius: '12px', objectFit: 'contain' }} />
    {expanded && <Box sx={{ minWidth: 0, flexGrow: 1 }}>
      <Typography variant="subtitle1" component="h2" sx={{ fontWeight: 750, letterSpacing: '-0.03em', lineHeight: 1.2 }}>
        ClassMate
      </Typography>
      <Typography variant="caption" color="text.secondary">
        Ruang kerja akademik
      </Typography>
    </Box>}
    {expanded && <Tooltip title={pinned ? 'Lepas sidebar' : 'Tahan sidebar tetap terbuka'} placement="right">
      <IconButton onClick={onTogglePin} aria-label={pinned ? 'Lepas sidebar' : 'Tahan sidebar tetap terbuka'} aria-pressed={pinned} size="small" sx={{ ml: 'auto', color: 'text.secondary' }}>
        <span className="material-symbols-outlined" style={{ fontSize: 20 }}>push_pin</span>
      </IconButton>
    </Tooltip>}
  </Box>
);

const SIDEBAR_WIDTH = 248;

interface AppSidebarProps {
  mobileOpen?: boolean;
  onMobileClose: () => void;
}

export const AppSidebar = ({ mobileOpen = false, onMobileClose }: AppSidebarProps) => {
  const muiTheme = useTheme();
  const isMobile = useMediaQuery(muiTheme.breakpoints.down('lg')); // lg = 1024px
  const { isMobileOpen, setMobileOpen, isPinnedOpen, togglePinnedOpen } = useSidebar();
  const pathname = usePathname();
  const [isHovered, setIsHovered] = React.useState(false);
  const [hasFocus, setHasFocus] = React.useState(false);
  const isExpanded = isPinnedOpen || isHovered || hasFocus;

  return (
    <>
      {/* Mobile Drawer - only rendered on mobile and controlled by parent */}
      {isMobile && (
        <Drawer
          variant="temporary"
          anchor="left"
          open={isMobileOpen}
          onClose={onMobileClose}
          ModalProps={{ keepMounted: true }}
          sx={{
            zIndex: (muiTheme) => muiTheme.zIndex.drawer,
            '.MuiDrawer-paper': {
          width: isPinnedOpen ? SIDEBAR_WIDTH : 72,
              boxSizing: 'border-box',
            },
          }}
        >
          <DrawerHeader onClose={onMobileClose}>
            <Typography variant="h6" component="h2">
              ClassMate
            </Typography>
          </DrawerHeader>
          <Divider />
          <Box sx={{ pt: 1 }}>
            <NavList pathname={pathname} onSelect={() => { onMobileClose(); setMobileOpen(false); }} />
          </Box>
        </Drawer>
      )}

      {/* Desktop Permanent Sidebar - only rendered on desktop (lg and up) */}
      {!isMobile && (
        <Box
          component="aside"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onFocus={() => setHasFocus(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHasFocus(false);
          }}
          sx={{
            width: isPinnedOpen ? SIDEBAR_WIDTH : 72,
            minWidth: isPinnedOpen ? SIDEBAR_WIDTH : 72,
            maxWidth: isPinnedOpen ? SIDEBAR_WIDTH : 72,
            flexShrink: 0,
            height: '100vh',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <Box sx={{
            position: 'fixed',
            top: 0,
            bottom: 0,
            left: 0,
            zIndex: (theme) => theme.zIndex.sidebar,
            width: isExpanded ? SIDEBAR_WIDTH : 72,
            overflowX: 'hidden',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: (theme) => theme.palette.surface[0],
            borderRight: (theme) => `1px solid ${theme.palette.outlineVariant}`,
            boxShadow: isHovered && !isPinnedOpen ? '4px 0 16px rgb(15 23 42 / 8%)' : 'none',
            transition: 'width 180ms ease',
          }}>
            <CssBaseline />
            <SidebarLogo expanded={isExpanded} pinned={isPinnedOpen} onTogglePin={togglePinnedOpen} />
            <Divider />
            <Box sx={{ flexGrow: 1, pt: 1 }}>
              <NavList pathname={pathname} collapsed={!isExpanded} />
            </Box>
          </Box>
        </Box>
      )}
    </>
  );
};

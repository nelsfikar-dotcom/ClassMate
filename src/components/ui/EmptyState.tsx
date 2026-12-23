import * as React from 'react';
import { Box, Typography, Button, IconButton, Grid, Paper } from '@mui/material';
import {
  Inbox,
  SearchOff,
  Filter,
  Filter as FilterOff,
  ErrorOutlined,
  CloudOff,
  PersonOff,
  Assignment,
  School,
  Group,
  Schedule,
  Add,
  Refresh,
  Settings,
  Help,
} from '@mui/icons-material';
import { cn } from '../../utils/cn';
import { theme } from '../../theme/theme';

export type EmptyStateVariant =
  | 'default'
  | 'search'
  | 'filter'
  | 'error'
  | 'offline'
  | 'no-permission'
  | 'no-data'
  | 'no-classes'
  | 'no-students'
  | 'no-schedule'
  | 'no-grades';

export interface EmptyStateAction {
  label: string;
  onClick: () => void;
  variant?: 'contained' | 'outlined' | 'text';
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  disabled?: boolean;
}

export interface EmptyStateProps {
  variant?: EmptyStateVariant;
  title?: string;
  message?: string;
  icon?: React.ReactNode;
  actions?: EmptyStateAction[];
  secondaryActions?: EmptyStateAction[];
  illustration?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  fullWidth?: boolean;
  className?: string;
  sx?: React.CSSProperties;
}

const variantConfig: Record<EmptyStateVariant, { defaultIcon: React.ReactNode; defaultTitle: string; defaultMessage: string }> = {
  default: {
    defaultIcon: <Inbox sx={{ fontSize: 64, color: theme.palette.text.disabled }} />,
    defaultTitle: 'Tidak Ada Data',
    defaultMessage: 'Belum ada data yang tersedia.',
  },
  search: {
    defaultIcon: <SearchOff sx={{ fontSize: 64, color: theme.palette.text.disabled }} />,
    defaultTitle: 'Tidak Ada Hasil',
    defaultMessage: 'Pencarian Anda tidak menghasilkan kecocokan. Coba ubah kata kunci atau filter.',
  },
  filter: {
    defaultIcon: <Filter sx={{ fontSize: 64, color: theme.palette.text.disabled }} />,
    defaultTitle: 'Tidak Ada Data Sesuai Filter',
    defaultMessage: 'Coba hapus atau ubah filter untuk melihat lebih banyak hasil.',
  },
  error: {
    defaultIcon: <ErrorOutlined sx={{ fontSize: 64, color: theme.palette.error.main }} />,
    defaultTitle: 'Terjadi Kesalahan',
    defaultMessage: 'Gagal memuat data. Silakan coba lagi nanti.',
  },
  offline: {
    defaultIcon: <CloudOff sx={{ fontSize: 64, color: theme.palette.warning.main }} />,
    defaultTitle: 'Tidak Ada Koneksi',
    defaultMessage: 'Anda sedang offline. Periksa koneksi internet Anda.',
  },
  'no-permission': {
    defaultIcon: <PersonOff sx={{ fontSize: 64, color: theme.palette.text.disabled }} />,
    defaultTitle: 'Akses Ditolak',
    defaultMessage: 'Anda tidak memiliki izin untuk melihat data ini.',
  },
  'no-data': {
    defaultIcon: <Inbox sx={{ fontSize: 64, color: theme.palette.text.disabled }} />,
    defaultTitle: 'Belum Ada Data',
    defaultMessage: 'Mulai dengan menambahkan data baru.',
  },
  'no-classes': {
    defaultIcon: <School sx={{ fontSize: 64, color: theme.palette.primary.light }} />,
    defaultTitle: 'Belum Ada Kelas',
    defaultMessage: 'Anda belum memiliki kelas apapun. Buat kelas baru untuk memulai.',
  },
  'no-students': {
    defaultIcon: <Group sx={{ fontSize: 64, color: theme.palette.secondary.light }} />,
    defaultTitle: 'Belum Ada Mahasiswa',
    defaultMessage: 'Kelas ini belum memiliki mahasiswa terdaftar. Tambahkan mahasiswa untuk memulai.',
  },
  'no-schedule': {
    defaultIcon: <Schedule sx={{ fontSize: 64, color: theme.palette.info.light }} />,
    defaultTitle: 'Belum Ada Jadwal',
    defaultMessage: 'Kelas ini belum memiliki jadwal. Tambahkan jadwal untuk melengkapi data kelas.',
  },
  'no-grades': {
    defaultIcon: <Assignment sx={{ fontSize: 64, color: theme.palette.success.light }} />,
    defaultTitle: 'Belum Ada Nilai',
    defaultMessage: 'Belum ada nilai yang dimasukkan untuk kelas ini.',
  },
};

const sizeStyles: Record<string, { iconSize: number; titleSize: string; messageSize: string; padding: number; gap: number }> = {
  sm: { iconSize: 40, titleSize: '1.125rem', messageSize: '0.875rem', padding: 16, gap: 8 },
  md: { iconSize: 64, titleSize: '1.5rem', messageSize: '1rem', padding: 32, gap: 16 },
  lg: { iconSize: 96, titleSize: '2rem', messageSize: '1.125rem', padding: 48, gap: 24 },
  xl: { iconSize: 128, titleSize: '2.5rem', messageSize: '1.25rem', padding: 64, gap: 32 },
};

export function EmptyState({
  variant = 'default',
  title,
  message,
  icon,
  actions = [],
  secondaryActions = [],
  illustration,
  size = 'md',
  fullWidth = true,
  className,
  sx,
}: EmptyStateProps) {
  const config = variantConfig[variant];
  const sizes = sizeStyles[size];

  const displayIcon = illustration || icon || config.defaultIcon;
  const displayTitle = title || config.defaultTitle;
  const displayMessage = message || config.defaultMessage;

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: sizes.padding,
        gap: sizes.gap,
        width: fullWidth ? '100%' : 'auto',
        minHeight: size === 'xl' ? 400 : size === 'lg' ? 300 : size === 'sm' ? 120 : 200,
        ...sx,
      }}
      className={cn(className)}
    >
      {/* Illustration/Icon */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: sizes.iconSize,
          height: sizes.iconSize,
          borderRadius: '50%',
          backgroundColor: theme.palette.background.default,
          border: `1px solid ${theme.palette.divider}`,
          color: theme.palette.text.disabled,
          flexShrink: 0,
        }}
      >
        {displayIcon}
      </Box>

      {/* Title */}
      <Typography
        variant="h6"
        sx={{
          fontWeight: 700,
          color: theme.palette.text.primary,
          fontSize: sizes.titleSize,
          lineHeight: 1.3,
          maxWidth: '100%',
        }}
      >
        {displayTitle}
      </Typography>

      {/* Message */}
      <Typography
        variant="body1"
        sx={{
          color: theme.palette.text.secondary,
          fontSize: sizes.messageSize,
          lineHeight: 1.6,
          maxWidth: 400,
        }}
      >
        {displayMessage}
      </Typography>

      {/* Primary Actions */}
      {actions.length > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 2, mt: 1 }}>
          {actions.map((action, index) => (
            <Button
              key={index}
              variant={action.variant || 'contained'}
              onClick={action.onClick}
              disabled={action.disabled}
              startIcon={action.startIcon}
              endIcon={action.endIcon}
              size={size === 'sm' ? 'small' : 'medium'}
              sx={{
                minWidth: 120,
                fontWeight: 600,
                textTransform: 'none',
                borderRadius: theme.shape.borderRadius,
              }}
            >
              {action.label}
            </Button>
          ))}
        </Box>
      )}

      {/* Secondary Actions */}
      {secondaryActions.length > 0 && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 1, mt: 1 }}>
          {secondaryActions.map((action, index) => (
            <Button
              key={index}
              variant={action.variant || 'text'}
              onClick={action.onClick}
              disabled={action.disabled}
              startIcon={action.startIcon}
              endIcon={action.endIcon}
              size="small"
              sx={{
                fontWeight: 500,
                textTransform: 'none',
              }}
            >
              {action.label}
            </Button>
          ))}
        </Box>
      )}
    </Box>
  );
}

// Pre-configured empty states for common scenarios
export const EmptyStates = {
  // Search/Filter
  search: (onClearSearch?: () => void) => (
    <EmptyState
      variant="search"
      actions={onClearSearch ? [{ label: 'Hapus Filter', onClick: onClearSearch, variant: 'outlined', startIcon: <FilterOff /> }] : []}
    />
  ),

  filter: (onClearFilter?: () => void) => (
    <EmptyState
      variant="filter"
      actions={onClearFilter ? [{ label: 'Hapus Semua Filter', onClick: onClearFilter, variant: 'outlined', startIcon: <FilterOff /> }] : []}
    />
  ),

  // Errors
  error: (onRetry?: () => void) => (
    <EmptyState
      variant="error"
      actions={onRetry ? [{ label: 'Coba Lagi', onClick: onRetry, variant: 'contained', startIcon: <Refresh /> }] : []}
    />
  ),

  offline: (onRetry?: () => void) => (
    <EmptyState
      variant="offline"
      actions={onRetry ? [{ label: 'Coba Lagi', onClick: onRetry, variant: 'contained', startIcon: <Refresh /> }] : []}
    />
  ),

  noPermission: () => (
    <EmptyState variant="no-permission" />
  ),

  // Data-specific
  noData: (onAdd?: () => void, addLabel = 'Tambah Data') => (
    <EmptyState
      variant="no-data"
      actions={onAdd ? [{ label: addLabel, onClick: onAdd, variant: 'contained', startIcon: <Add /> }] : []}
    />
  ),

  noClasses: (onCreateClass?: () => void) => (
    <EmptyState
      variant="no-classes"
      actions={onCreateClass ? [{ label: 'Buat Kelas Baru', onClick: onCreateClass, variant: 'contained', startIcon: <Add /> }] : []}
    />
  ),

  noStudents: (onAddStudent?: () => void) => (
    <EmptyState
      variant="no-students"
      actions={onAddStudent ? [{ label: 'Tambah Mahasiswa', onClick: onAddStudent, variant: 'contained', startIcon: <Add /> }] : []}
    />
  ),

  noSchedule: (onAddSchedule?: () => void) => (
    <EmptyState
      variant="no-schedule"
      actions={onAddSchedule ? [{ label: 'Tambah Jadwal', onClick: onAddSchedule, variant: 'contained', startIcon: <Add /> }] : []}
    />
  ),

  noGrades: (onAddGrade?: () => void) => (
    <EmptyState
      variant="no-grades"
      actions={onAddGrade ? [{ label: 'Input Nilai', onClick: onAddGrade, variant: 'contained', startIcon: <Add /> }] : []}
    />
  ),

  // Generic with custom content
  custom: (props: Omit<EmptyStateProps, 'variant'>) => <EmptyState {...props} />,
};

// EmptyState wrapper for Table/DataTable
export function TableEmptyState({
  variant = 'no-data',
  onAction,
  actionLabel,
  actionIcon,
  size = 'md',
}: {
  variant?: EmptyStateVariant;
  onAction?: () => void;
  actionLabel?: string;
  actionIcon?: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
}) {
  return (
    <EmptyState
      variant={variant}
      size={size}
      actions={onAction && actionLabel ? [{ label: actionLabel, onClick: onAction, variant: 'contained', startIcon: actionIcon }] : []}
    />
  );
}

// EmptyState for Cards/Grid
export function CardEmptyState({
  variant = 'no-data',
  onAction,
  actionLabel,
  actionIcon,
}: {
  variant?: EmptyStateVariant;
  onAction?: () => void;
  actionLabel?: string;
  actionIcon?: React.ReactNode;
}) {
  return (
    <Paper sx={{ p: 4, textAlign: 'center', minHeight: 200 }}>
      <EmptyState variant={variant} size="md" actions={onAction && actionLabel ? [{ label: actionLabel, onClick: onAction, variant: 'contained', startIcon: actionIcon }] : []} />
    </Paper>
  );
}

export default EmptyState;
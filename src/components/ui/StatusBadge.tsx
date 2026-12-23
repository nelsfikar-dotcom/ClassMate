import * as React from 'react';
import { Box, Typography, Chip } from '@mui/material';
import { cn } from '../../utils/cn';
import { theme } from '../../theme/theme';

export interface StatusBadgeProps {
  variant: 'numeric' | 'dot' | 'text';
  value: string | number;
  status: 'default' | 'success' | 'warning' | 'info' | 'error';
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  variant,
  value,
  status,
  label,
  size = 'md',
}) => {
  const statusColorMap: Record<string, string> = {
    default: theme.palette.text.secondary,
    success: theme.palette.success.main,
    warning: theme.palette.warning.main,
    info: theme.palette.info.main,
    error: theme.palette.error.main,
  };

  const bgColorMap: Record<string, string> = {
    default: theme.palette.surface[0],
    success: theme.palette.success.light,
    warning: theme.palette.warning.light,
    info: theme.palette.info.light,
    error: theme.palette.error.light,
  };

  const textColorMap: Record<string, string> = {
    default: theme.palette.text.secondary,
    success: theme.palette.success.contrastText,
    warning: theme.palette.warning.contrastText,
    info: theme.palette.info.contrastText,
    error: theme.palette.error.contrastText,
  };

  const sizeStyles = {
    sm: { height: 20, fontSize: '11px', padding: '0 6px' },
    md: { height: 24, fontSize: '13px', padding: '0 8px' },
    lg: { height: 28, fontSize: '14px', padding: '0 12px' },
  };

  const styles = sizeStyles[size];

  if (variant === 'numeric') {
    return (
      <Box sx={styles}>
        <Typography sx={{ color: statusColorMap[status], fontWeight: 600 }}>
          {value}
        </Typography>
        {label && (
          <Typography sx={{ ml: 1, fontSize: '11px', color: theme.palette.text.disabled }}>
            {label}
          </Typography>
        )}
      </Box>
    );
  }

  if (variant === 'dot') {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box
          sx={{
            width: 6,
            height: 6,
            borderRadius: 9999,
            backgroundColor: statusColorMap[status],
          }}
        />
        <Typography sx={{ ...styles, color: statusColorMap[status] }}>
          {value}
        </Typography>
      </Box>
    );
  }

  // text variant
  return (
    <Chip
      label={label ? `${value} ${label}` : String(value)}
      sx={{
        ...styles,
        backgroundColor: bgColorMap[status],
        color: textColorMap[status],
        fontWeight: 600,
        height: 'auto',
      }}
    />
  );
};
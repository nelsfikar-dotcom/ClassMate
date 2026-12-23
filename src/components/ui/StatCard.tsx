import * as React from 'react';
import { Box, Grid, Typography, Chip } from '@mui/material';
import { cn } from '../../utils/cn';
import { theme } from '../../theme/theme';

export interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
  color: 'primary' | 'secondary' | 'success' | 'warning' | 'info';
  trend?: { value: number; label: string; isPositive: boolean };
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon,
  color,
  trend,
  onClick,
}) => {
  // Color mapping for StatCard backgrounds
  const colorBg = {
    primary: theme.palette.primary.main,
    secondary: theme.palette.secondary.main,
    success: theme.palette.success.main,
    warning: theme.palette.warning.main,
    info: theme.palette.info.main,
  }[color];

  const colorLight = {
    primary: theme.palette.primary.light,
    secondary: theme.palette.secondary.light,
    success: theme.palette.success.light,
    warning: theme.palette.warning.light,
    info: theme.palette.info.light,
  }[color];

  const colorText = {
    primary: theme.palette.primary.contrastText,
    secondary: theme.palette.secondary.contrastText,
    success: theme.palette.success.contrastText,
    warning: theme.palette.warning.contrastText,
    info: theme.palette.info.contrastText,
  }[color];

  return (
    <Box
      sx={{
        backgroundColor: theme.palette.surface[0],
        border: `1px solid ${theme.palette.outlineVariant}`,
        borderRadius: theme.custom.shape.borderRadiusLg,
        padding: 16,
        transition: `background-color ${theme.custom.transitions.duration.stateChange} ${theme.custom.transitions.easing.stateChange}`,
        '&:hover': {
          backgroundColor: theme.palette.surface[1],
          boxShadow: 'none',
        },
        ...(onClick && { cursor: 'pointer' }),
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <Chip
              label={icon}
              size="small"
              sx={{
                backgroundColor: colorLight,
                color: colorText,
                fontFamily: 'inherit',
                fontWeight: 600,
                height: 28,
                minWidth: 28,
              }}
            />
          </Grid>
          <Grid size={{ xs: 12, sm: 6, md: 6 }}>
            <Typography variant="body1" sx={{ color: theme.palette.text.secondary, fontSize: '12px' }}>
              {label}
            </Typography>
          </Grid>
        </Grid>

        <Box sx={{ alignSelf: 'center' }}>
          <Typography variant="h5" sx={{ color: colorText, fontWeight: 700 }}>
            {value}
          </Typography>
        </Box>
      </Box>

      {/* Trend indicator */}
      {trend && (
        <Box sx={{ mt: 4, fontSize: '12px', display: 'flex', alignItems: 'center' }}>
          <Typography
            variant="body2"
            sx={{
              color: trend.isPositive
                ? theme.palette.success.main
                : theme.palette.error.main,
              ml: 2,
            }}
          >
            {trend.isPositive ? '↑' : '↓'} {trend.value}%
          </Typography>
        </Box>
      )}
    </Box>
  );
};
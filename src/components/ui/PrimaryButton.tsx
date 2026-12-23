import * as React from 'react';
import { Button as MuiButton, Box } from '@mui/material';
import { cn } from '../../utils/cn';
import { theme } from '../../theme/theme';
import { SxProps } from '@mui/material';

export interface PrimaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outlined' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  fullWidth?: boolean;
  sx?: SxProps;
}

export const PrimaryButton: React.FC<PrimaryButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  loading,
  startIcon,
  endIcon,
  fullWidth = false,
  className,
  sx,
  ...rest
}) => {
  const buttonSize = {
    sm: { padding: '6px 12px', fontSize: '12px' },
    md: { padding: '10px 20px', fontSize: '14px' },
    lg: { padding: '12px 24px', fontSize: '15px' },
  }[size];

  const variantStyles = {
    primary: {
      bg: theme.palette.primary.main,
      color: theme.palette.primary.contrastText,
      '&:hover': {
        bg: theme.palette.primary.light,
      },
      '&:active': {
        bg: theme.palette.primary.dark,
      },
    },
    secondary: {
      bg: theme.palette.secondary.main,
      color: '#FFFFFF',
      '&:hover': {
        bg: theme.palette.secondary.light,
      },
      '&:active': {
        bg: theme.palette.secondary.dark,
      },
    },
    outlined: {
      bg: 'transparent',
      border: `1px solid ${theme.palette.primary.main}`,
      color: theme.palette.primary.main,
      '&:hover': {
        bg: theme.palette.primary.main + '10',
      },
    },
    ghost: {
      bg: 'transparent',
      color: theme.palette.text.secondary,
      '&:hover': {
        bg: theme.palette.surface[1],
      },
    },
    destructive: {
      bg: theme.palette.error.main,
      color: theme.palette.error.contrastText,
      '&:hover': {
        bg: theme.palette.error.dark,
      },
    },
  };

  const styles = variantStyles[variant] || variantStyles.primary;

  return (
    <MuiButton
      variant="contained"
      sx={{
        ...buttonSize,
        fontFamily: '"Instrument Sans", sans-serif',
        fontWeight: 600,
        borderRadius: theme.shape.borderRadius,
        ...styles,
        ...(loading && { opacity: 0.7, pointerEvents: 'none' }),
        ...(fullWidth && { width: '100%' }),
        ...(startIcon && {
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }),
        ...(endIcon && {
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-end',
          gap: 8,
        }),
        ...sx,
      }}
      onClick={rest.onClick}
      disabled={rest.disabled}
    >
      {startIcon && <Box sx={{ mr: 8 }}>{startIcon}</Box>}
      {children}
      {endIcon && <Box sx={{ ml: 8 }}>{endIcon}</Box>}
    </MuiButton>
  );
};

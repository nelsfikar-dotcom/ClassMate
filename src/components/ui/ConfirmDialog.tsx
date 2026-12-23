import * as React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
  IconButton,
  Alert,
  AlertTitle,
  Box,
  Typography,
  SxProps,
} from '@mui/material';
import {
  Delete,
  Warning,
  Error as ErrorIcon,
  CheckCircle,
  Info,
  Help,
  Close,
} from '@mui/icons-material';
import { cn } from '../../utils/cn';
import { theme } from '../../theme/theme';

export type ConfirmDialogVariant = 'danger' | 'warning' | 'info' | 'success' | 'question';

export interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: ConfirmDialogVariant;
  loading?: boolean;
  showCloseButton?: boolean;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  fullWidth?: boolean;
  confirmButtonProps?: Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'color'>;
  cancelButtonProps?: Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'color'>;
  content?: React.ReactNode;
  checkboxLabel?: string;
  requireCheckbox?: boolean;
  checkboxChecked?: boolean;
  onCheckboxChange?: (checked: boolean) => void;
}

const variantConfig: Record<ConfirmDialogVariant, { icon: React.ReactNode; color: string; bgColor: string; borderColor: string }> = {
  danger: {
    icon: <Delete sx={{ fontSize: 48, color: theme.palette.error.main }} />,
    color: theme.palette.error.main,
    bgColor: theme.palette.error.light + '20',
    borderColor: theme.palette.error.main,
  },
  warning: {
    icon: <Warning sx={{ fontSize: 48, color: theme.palette.warning.main }} />,
    color: theme.palette.warning.main,
    bgColor: theme.palette.warning.light + '20',
    borderColor: theme.palette.warning.main,
  },
  info: {
    icon: <Info sx={{ fontSize: 48, color: theme.palette.info.main }} />,
    color: theme.palette.info.main,
    bgColor: theme.palette.info.light + '20',
    borderColor: theme.palette.info.main,
  },
  success: {
    icon: <CheckCircle sx={{ fontSize: 48, color: theme.palette.success.main }} />,
    color: theme.palette.success.main,
    bgColor: theme.palette.success.light + '20',
    borderColor: theme.palette.success.main,
  },
  question: {
    icon: <Help sx={{ fontSize: 48, color: theme.palette.primary.main }} />,
    color: theme.palette.primary.main,
    bgColor: theme.palette.primary.light + '20',
    borderColor: theme.palette.primary.main,
  },
};

// Button sx styles for each variant - using SxProps format (not React.CSSProperties)
const variantButtonSx: Record<ConfirmDialogVariant, SxProps> = {
  danger: {
    backgroundColor: 'error.main',
    color: 'error.contrastText',
    '&:hover': { backgroundColor: 'error.dark' },
    '&:disabled': { backgroundColor: 'error.light', color: 'error.contrastText' },
  },
  warning: {
    backgroundColor: 'warning.main',
    color: 'warning.contrastText',
    '&:hover': { backgroundColor: 'warning.dark' },
    '&:disabled': { backgroundColor: 'warning.light', color: 'warning.contrastText' },
  },
  info: {
    backgroundColor: 'info.main',
    color: 'info.contrastText',
    '&:hover': { backgroundColor: 'info.dark' },
    '&:disabled': { backgroundColor: 'info.light', color: 'info.contrastText' },
  },
  success: {
    backgroundColor: 'success.main',
    color: 'success.contrastText',
    '&:hover': { backgroundColor: 'success.dark' },
    '&:disabled': { backgroundColor: 'success.light', color: 'success.contrastText' },
  },
  question: {
    backgroundColor: 'primary.main',
    color: 'primary.contrastText',
    '&:hover': { backgroundColor: 'primary.dark' },
    '&:disabled': { backgroundColor: 'primary.light', color: 'primary.contrastText' },
  },
};

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Ya, Lanjutkan',
  cancelLabel = 'Batal',
  variant = 'question',
  loading = false,
  showCloseButton = true,
  maxWidth = 'sm',
  fullWidth = true,
  confirmButtonProps = {},
  cancelButtonProps = {},
  content,
  checkboxLabel,
  requireCheckbox = false,
  checkboxChecked = false,
  onCheckboxChange,
}: ConfirmDialogProps) {
  const [checked, setChecked] = React.useState(checkboxChecked);
  const [error, setError] = React.useState<string | null>(null);

  const config = variantConfig[variant];

  const handleClose = React.useCallback(() => {
    if (!loading) onClose();
  }, [onClose, loading]);

  const handleConfirm = React.useCallback(async () => {
    if (requireCheckbox && !checked) {
      setError('Harap centang kotak konfirmasi terlebih dahulu');
      return;
    }
    setError(null);
    try {
      await onConfirm();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Terjadi kesalahan';
      setError(message);
    }
  }, [onConfirm, requireCheckbox, checked]);

  const handleCheckboxChange = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newChecked = e.target.checked;
      setChecked(newChecked);
      onCheckboxChange?.(newChecked);
      if (error) setError(null);
    },
    [onCheckboxChange, error]
  );

  React.useEffect(() => {
    setChecked(checkboxChecked);
  }, [checkboxChecked]);

  if (!open) return null;

  // Modal shadow using theme custom properties
  const modalShadow = '0 8px 32px rgba(0, 0, 0, 0.12), 0 4px 16px rgba(0, 0, 0, 0.08)';

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth={maxWidth}
      fullWidth={fullWidth}
      sx={{
        '& .MuiDialog-paper': {
          borderRadius: theme.custom.shape.borderRadiusLg,
          boxShadow: modalShadow,
          overflow: 'hidden',
        },
        '& .MuiDialog-container': {
          alignItems: 'center',
        },
      }}
    >
      <Box sx={{ position: 'relative' }}>
        {/* Icon Header */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '24px 24px 16px',
            backgroundColor: config.bgColor,
            borderBottom: `3px solid ${config.borderColor}`,
          }}
        >
          {config.icon}
          {showCloseButton && (
            <IconButton
              onClick={handleClose}
              disabled={loading}
              sx={{
                position: 'absolute',
                top: 12,
                right: 12,
                color: theme.palette.text.secondary,
                '&:hover': { backgroundColor: theme.palette.action.hover },
              }}
              aria-label="Tutup"
            >
              <Close />
            </IconButton>
          )}
        </Box>

        {/* Content */}
        <DialogContent sx={{ pt: 2, pb: 1, px: 3 }}>
          <Box sx={{ textAlign: 'center', mb: 2 }}>
            <DialogTitle sx={{ variant: 'h6', fontWeight: 700, color: theme.palette.text.primary, mb: 1 }}>
              {title}
            </DialogTitle>
            <DialogContentText sx={{ variant: 'body1', color: theme.palette.text.secondary, lineHeight: 1.6 }}>
              {message}
            </DialogContentText>
          </Box>

          {content && (
            <Box sx={{ mt: 2, textAlign: 'left' }}>{content}</Box>
          )}

          {checkboxLabel && (
            <Box sx={{ mt: 3, display: 'flex', alignItems: 'flex-start', gap: 2, textAlign: 'left' }}>
              <input
                type="checkbox"
                checked={checked}
                onChange={handleCheckboxChange}
                disabled={loading}
                id="confirm-checkbox"
                style={{
                  width: 20,
                  height: 20,
                  marginTop: 2,
                  accentColor: config.color,
                  cursor: loading ? 'not-allowed' : 'pointer',
                }}
              />
              <label
                htmlFor="confirm-checkbox"
                style={{
                  fontSize: '14px',
                  color: theme.palette.text.primary,
                  cursor: loading ? 'not-allowed' : 'pointer',
                  lineHeight: 1.5,
                  userSelect: 'none',
                }}
              >
                {checkboxLabel}
              </label>
            </Box>
          )}

          {error && (
            <Alert severity="error" sx={{ mt: 2, borderRadius: theme.shape.borderRadius }}>
              <AlertTitle>Error</AlertTitle>
              {error}
            </Alert>
          )}
        </DialogContent>

        {/* Actions */}
        <DialogActions
          sx={{
            px: 3,
            pb: 3,
            gap: 2,
            justifyContent: 'flex-end',
            borderTop: `1px solid ${theme.palette.divider}`,
            backgroundColor: theme.palette.background.default,
          }}
        >
          <Button
            variant="outlined"
            onClick={handleClose}
            disabled={loading}
            {...cancelButtonProps}
          >
            {cancelLabel}
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirm}
            disabled={loading || (requireCheckbox && !checked)}
            sx={{
              ...variantButtonSx[variant],
              minWidth: 140,
            }}
            {...confirmButtonProps}
          >
            {loading ? 'Memproses...' : confirmLabel}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

// Convenience wrapper hooks
export function useConfirmDialog() {
  const [state, setState] = React.useState<{
    open: boolean;
    props: ConfirmDialogProps | null;
  }>({
    open: false,
    props: null,
  });

  const confirm = React.useCallback(
    (props: Omit<ConfirmDialogProps, 'open' | 'onClose'>): Promise<void> => {
      return new Promise<void>((resolve, reject) => {
        setState({
          open: true,
          props: {
            ...props,
            onConfirm: async () => {
              try {
                await props.onConfirm?.();
                setState({ open: false, props: null });
                resolve();
              } catch (err) {
                setState({ open: false, props: null });
                reject(err);
              }
            },
            onClose: () => {
              setState({ open: false, props: null });
              reject(new Error('Dialog dibatalkan'));
            },
          } as ConfirmDialogProps,
        });
      });
    },
    []
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const confirmTyped = confirm as any;

  return {
    ...state,
    confirm: confirmTyped,
    close: () => setState({ open: false, props: null }),
  };
}

// Pre-configured confirm dialogs
export const ConfirmDialogs = {
  delete: (props: Omit<ConfirmDialogProps, 'variant' | 'confirmLabel' | 'title' | 'message'> & { itemName?: string }) =>
    ConfirmDialog({
      ...props,
      variant: 'danger',
      title: 'Hapus Data',
      message: props.itemName
        ? `Apakah Anda yakin ingin menghapus "${props.itemName}"? Tindakan ini tidak dapat dibatalkan.`
        : 'Apakah Anda yakin ingin menghapus data ini? Tindakan ini tidak dapat dibatalkan.',
      confirmLabel: 'Hapus',
      cancelLabel: 'Batal',
    }),

  archive: (props: Omit<ConfirmDialogProps, 'variant' | 'confirmLabel' | 'title' | 'message'> & { itemName?: string }) =>
    ConfirmDialog({
      ...props,
      variant: 'warning',
      title: 'Arsipkan Data',
      message: props.itemName
        ? `Apakah Anda yakin ingin mengarsipkan "${props.itemName}"? Data akan disembunyikan dari daftar aktif.`
        : 'Apakah Anda yakin ingin mengarsipkan data ini? Data akan disembunyikan dari daftar aktif.',
      confirmLabel: 'Arsipkan',
      cancelLabel: 'Batal',
    }),

  publish: (props: Omit<ConfirmDialogProps, 'variant' | 'confirmLabel' | 'title' | 'message'> & { itemName?: string }) =>
    ConfirmDialog({
      ...props,
      variant: 'warning',
      title: 'Publikasikan',
      message: props.itemName
        ? `Apakah Anda yakin ingin mempublikasikan "${props.itemName}"? Setelah dipublikasikan, data tidak dapat diedit lagi.`
        : 'Apakah Anda yakin ingin mempublikasikan data ini? Setelah dipublikasikan, data tidak dapat diedit lagi.',
      confirmLabel: 'Publikasikan',
      cancelLabel: 'Batal',
      checkboxLabel: 'Saya memahami bahwa data tidak dapat diedit setelah dipublikasikan',
      requireCheckbox: true,
    }),

  drop: (props: Omit<ConfirmDialogProps, 'variant' | 'confirmLabel' | 'title' | 'message'> & { itemName?: string }) =>
    ConfirmDialog({
      ...props,
      variant: 'danger',
      title: 'Drop/Keluar',
      message: props.itemName
        ? `Apakah Anda yakin ingin drop/keluar dari "${props.itemName}"? Data nilai yang sudah ada akan dihapus.`
        : 'Apakah Anda yakin ingin drop/keluar? Data nilai yang sudah ada akan dihapus.',
      confirmLabel: 'Drop',
      cancelLabel: 'Batal',
      checkboxLabel: 'Saya memahami bahwa data nilai akan dihapus',
      requireCheckbox: true,
    }),

  reset: (props: Omit<ConfirmDialogProps, 'variant' | 'confirmLabel' | 'title' | 'message'>) =>
    ConfirmDialog({
      ...props,
      variant: 'warning',
      title: 'Reset Form',
      message: 'Apakah Anda yakin ingin mereset form? Semua perubahan yang belum disimpan akan hilang.',
      confirmLabel: 'Reset',
      cancelLabel: 'Batal',
    }),

  logout: (props: Omit<ConfirmDialogProps, 'variant' | 'confirmLabel' | 'title' | 'message'>) =>
    ConfirmDialog({
      ...props,
      variant: 'question',
      title: 'Keluar',
      message: 'Apakah Anda yakin ingin keluar dari aplikasi?',
      confirmLabel: 'Keluar',
      cancelLabel: 'Batal',
    }),
};

export default ConfirmDialog;
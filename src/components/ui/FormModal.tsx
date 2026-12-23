import * as React from 'react';
import {
  Modal,
  Box,
  Typography,
  Button,
  Divider,
  FormControl,
  InputLabel,
  TextField,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  RadioGroup,
  Radio,
  Grid,
  Alert,
  AlertTitle,
  IconButton,
} from '@mui/material';
import { Close, Save, Cancel } from '@mui/icons-material';
import { cn } from '../../utils/cn';
import { theme } from '../../theme/theme';
import { useForm, UseFormReturn, Controller, FieldValues, Path, SubmitHandler, DefaultValues } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z, ZodSchema, ZodTypeAny } from 'zod';
import { SxProps } from '@mui/material';

export interface FormField<T extends FieldValues = FieldValues> {
  name: Path<T>;
  label: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'date' | 'datetime-local' | 'textarea' | 'select' | 'checkbox' | 'radio';
  placeholder?: string;
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
  options?: Array<{ value: string; label: string; disabled?: boolean }>;
  radioOptions?: Array<{ value: string; label: string }>;
  multiline?: boolean;
  rows?: number;
  min?: number | string;
  max?: number | string;
  step?: number | string;
  inputProps?: React.InputHTMLAttributes<HTMLInputElement>;
  sx?: React.CSSProperties;
}

export interface FormSection<T extends FieldValues = FieldValues> {
  title?: string;
  description?: string;
  fields: FormField<T>[];
  columns?: 1 | 2 | 3;
}

export interface FormModalProps<T extends FieldValues = FieldValues> {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: T) => Promise<void> | void;
  title: string;
  description?: string;
  sections: FormSection<T>[];
  submitLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  submitButtonVariant?: 'primary' | 'secondary' | 'danger';
  showCloseButton?: boolean;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  fullScreen?: boolean;
  scroll?: 'paper' | 'body';
  validationSchema?: ZodSchema<T>;
  defaultValues?: Partial<T>;
  onReset?: () => void;
  showResetButton?: boolean;
  footerActions?: React.ReactNode;
  error?: string | null;
  warnIfUnsavedChanges?: boolean;
}

interface FormModalState<T extends FieldValues> {
  form: UseFormReturn<T>;
  isDirty: boolean;
}

export function FormModal<T extends FieldValues = FieldValues>({
  open,
  onClose,
  onSubmit,
  title,
  description,
  sections,
  submitLabel = 'Simpan',
  cancelLabel = 'Batal',
  loading = false,
  submitButtonVariant = 'primary',
  showCloseButton = true,
  maxWidth = 'md',
  fullScreen = false,
  scroll = 'paper',
  validationSchema,
  defaultValues = {},
  onReset,
  showResetButton = false,
  footerActions,
  error: externalError = null,
  warnIfUnsavedChanges = true,
}: FormModalProps<T>) {
  const form = useForm<T>({
    resolver: validationSchema ? (zodResolver(validationSchema as any) as any) : undefined,
    defaultValues: defaultValues as DefaultValues<T>,
    mode: 'onChange',
  });

  const [isDirty, setIsDirty] = React.useState(false);
  const [internalError, setInternalError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const subscription = form.watch((_, { name, type }) => {
      if (type === 'change') {
        setIsDirty(true);
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);

  const handleClose = React.useCallback(() => {
    if (warnIfUnsavedChanges && isDirty && !loading) {
      if (window.confirm('Anda memiliki perubahan yang belum disimpan. Yakin ingin menutup?')) {
        onClose();
        setIsDirty(false);
      }
    } else {
      onClose();
      setIsDirty(false);
    }
  }, [onClose, isDirty, loading, warnIfUnsavedChanges]);

  const handleSubmit = React.useCallback(
    async (data: T) => {
      setInternalError(null);
      try {
        await onSubmit(data);
        setIsDirty(false);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan';
        setInternalError(message);
      }
    },
    [onSubmit]
  );

  const handleReset = React.useCallback(() => {
    form.reset(defaultValues as T);
    setIsDirty(false);
    onReset?.();
  }, [form, defaultValues, onReset]);

  const displayError = externalError || internalError;

  const renderField = React.useCallback(
    (field: FormField<T>, index: number) => {
      const {
        name,
        label,
        type = 'text',
        placeholder,
        helperText,
        required,
        disabled,
        fullWidth = true,
        options = [],
        radioOptions = [],
        multiline = false,
        rows = 3,
        min,
        max,
        step,
        inputProps,
        sx,
      } = field;

      const fieldProps = {
        name,
        rules: required ? { required: true } : {},
      };

      const renderInput = () => {
        switch (type) {
          case 'textarea':
            return (
              <Controller
                {...fieldProps}
                control={form.control}
                render={({ field: { onChange, value, onBlur, ref } }) => (
                  <TextField
                    fullWidth={fullWidth}
                    label={label}
                    placeholder={placeholder}
                    disabled={disabled}
                    multiline
                    rows={rows}
                    value={value ?? ''}
                    onChange={onChange}
                    onBlur={onBlur}
                    sx={sx}
                    error={!!form.formState.errors[name]}
                    helperText={form.formState.errors[name] ? String(form.formState.errors[name].message) : helperText}
                  />
                )}
              />
            );

          case 'select':
            return (
              <Controller
                {...fieldProps}
                control={form.control}
                render={({ field: { onChange, value, ref, ...rest } }) => (
                  <FormControl fullWidth={fullWidth} error={!!form.formState.errors[name]} sx={sx}>
                    <InputLabel id={`${name}-label`}>{label}</InputLabel>
                    <Select
                      labelId={`${name}-label`}
                      value={value ?? ''}
                      onChange={onChange}
                      disabled={disabled}
                      {...rest}
                    >
                      {options.map((opt) => (
                        <MenuItem key={opt.value} value={opt.value} disabled={opt.disabled}>
                          {opt.label}
                        </MenuItem>
                      ))}
                    </Select>
                    {form.formState.errors[name] && (
                      <Typography color="error" variant="body2" sx={{ mt: 0.5 }}>
                        {String(form.formState.errors[name].message)}
                      </Typography>
                    )}
                    {helperText && !form.formState.errors[name] && (
                      <Typography color="textSecondary" variant="body2" sx={{ mt: 0.5 }}>
                        {helperText}
                      </Typography>
                    )}
                  </FormControl>
                )}
              />
            );

          case 'checkbox':
            return (
              <Controller
                {...fieldProps}
                control={form.control}
                render={({ field: { onChange, value, ref, ...rest } }) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={value ?? false}
                        onChange={onChange}
                        disabled={disabled}
                        color="primary"
                        {...rest}
                      />
                    }
                    label={label}
                    labelPlacement="end"
                  />
                )}
              />
            );

          case 'radio':
            return (
              <Controller
                {...fieldProps}
                control={form.control}
                render={({ field: { onChange, value, ref, ...rest } }) => (
                  <FormControl fullWidth={fullWidth} error={!!form.formState.errors[name]} sx={sx}>
                    <Typography variant="body2" color="textSecondary" gutterBottom>
                      {label}
                    </Typography>
                    <RadioGroup
                      value={value ?? ''}
                      onChange={onChange}
                      disabled={disabled}
                      row
                      {...rest}
                    >
                      {radioOptions.map((opt) => (
                        <FormControlLabel
                          key={opt.value}
                          value={opt.value}
                          control={<Radio color="primary" />}
                          label={opt.label}
                        />
                      ))}
                    </RadioGroup>
                    {form.formState.errors[name] && (
                      <Typography color="error" variant="body2" sx={{ mt: 0.5 }}>
                        {String(form.formState.errors[name].message)}
                      </Typography>
                    )}
                    {helperText && !form.formState.errors[name] && (
                      <Typography color="textSecondary" variant="body2" sx={{ mt: 0.5 }}>
                        {helperText}
                      </Typography>
                    )}
                  </FormControl>
                )}
              />
            );

          default:
            return (
              <Controller
                {...fieldProps}
                control={form.control}
                render={({ field: { onChange, value, onBlur, ref } }) => (
                  <TextField
                    fullWidth={fullWidth}
                    label={label}
                    type={type}
                    placeholder={placeholder}
                    disabled={disabled}
                    value={value ?? ''}
                    onChange={onChange}
                    onBlur={onBlur}
                    sx={sx}
                    error={!!form.formState.errors[name]}
                    helperText={form.formState.errors[name] ? String(form.formState.errors[name].message) : helperText}
                  />
                )}
              />
            );
        }
      };

      return (
        <div key={`${name}-${index}`} style={{ width: '100%' }}>
          {renderInput()}
        </div>
      );
    },
    [form.control, form.formState.errors]
  );

  const renderSection = React.useCallback(
    (section: FormSection<T>, sectionIndex: number) => {
      const { title, description, fields, columns = 1 } = section;

      return (
        <Box key={sectionIndex} sx={{ mb: 4 }}>
          {(title || description) && (
            <Box sx={{ mb: 2 }}>
              {title && <Typography variant="h6" sx={{ mb: 0.5 }}>{title}</Typography>}
              {description && <Typography variant="body2" color="textSecondary">{description}</Typography>}
            </Box>
          )}
          {columns === 1 ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {fields.map((field, fieldIndex) => renderField(field, fieldIndex))}
            </Box>
          ) : (
            <Grid container spacing={2}>
              {fields.map((field, fieldIndex) => (
                <Grid key={fieldIndex} size={{ xs: 12, sm: columns === 2 ? 6 : 4 }}>
                  {renderField(field, fieldIndex)}
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      );
    },
    [renderField]
  );

  const submitButtonStyles = {
    primary: {
      backgroundColor: theme.palette.primary.main,
      color: theme.palette.primary.contrastText,
      '&:hover': { backgroundColor: theme.palette.primary.dark },
    },
    secondary: {
      backgroundColor: theme.palette.secondary.main,
      color: '#FFFFFF',
      '&:hover': { backgroundColor: theme.palette.secondary.dark },
    },
    danger: {
      backgroundColor: theme.palette.error.main,
      color: theme.palette.error.contrastText,
      '&:hover': { backgroundColor: theme.palette.error.dark },
    },
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      sx={{
        '& .MuiModal-backdrop': {
          backdropFilter: 'blur(2px)',
          backgroundColor: 'rgba(0, 0, 0, 0.4)',
        },
      }}
    >
      <Box sx={{ position: 'relative', borderRadius: theme.custom.shape.borderRadiusLg, backgroundColor: theme.palette.background.paper }}>
        {/* Header */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            p: 3,
            borderBottom: `1px solid ${theme.palette.divider}`,
            position: 'sticky',
            top: 0,
            backgroundColor: theme.palette.background.paper,
            zIndex: 1,
            borderRadius: `${theme.custom.shape.borderRadiusLg} ${theme.custom.shape.borderRadiusLg} 0 0`,
          }}
        >
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {title}
            </Typography>
            {description && <Typography variant="body2" color="textSecondary">{description}</Typography>}
          </Box>
          {showCloseButton && (
            <IconButton
              onClick={handleClose}
              disabled={loading}
              sx={{ color: theme.palette.text.secondary }}
              aria-label="Tutup"
            >
              <Close />
            </IconButton>
          )}
        </Box>

        {/* Error Alert */}
        {displayError && (
          <Alert severity="error" sx={{ m: 3, mb: 0, borderRadius: 0 }}>
            <AlertTitle>Error</AlertTitle>
            {displayError}
          </Alert>
        )}

        {/* Form Content */}
        <Box
          sx={{
            p: 3,
            overflow: scroll === 'paper' ? 'auto' : 'visible',
            maxHeight: scroll === 'paper' ? 'calc(100vh - 200px)' : undefined,
          }}
        >
          <form onSubmit={form.handleSubmit(handleSubmit)}>
            {sections.map((section, index) => renderSection(section, index))}
          </form>
        </Box>

        {/* Footer */}
        <Divider sx={{ m: 0 }} />
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 2,
            p: 3,
            borderTop: `1px solid ${theme.palette.divider}`,
            position: 'sticky',
            bottom: 0,
            backgroundColor: theme.palette.background.paper,
            borderRadius: `0 0 ${theme.custom.shape.borderRadiusLg} ${theme.custom.shape.borderRadiusLg}`,
          }}
        >
          {footerActions}
          {showResetButton && (
            <Button
              type="button"
              variant="outlined"
              onClick={handleReset}
              disabled={loading || !isDirty}
              startIcon={<Cancel />}
            >
              Reset
            </Button>
          )}
          <Button
            type="button"
            variant="outlined"
            onClick={handleClose}
            disabled={loading}
          >
            {cancelLabel}
          </Button>
          <Button
            type="submit"
            form={form.formState.isSubmitting ? undefined : 'auto'}
            variant="contained"
            sx={submitButtonStyles[submitButtonVariant]}
            disabled={loading || form.formState.isSubmitting}
            startIcon={loading || form.formState.isSubmitting ? undefined : <Save />}
          >
            {loading || form.formState.isSubmitting ? 'Menyimpan...' : submitLabel}
          </Button>
        </Box>
      </Box>
    </Modal>
  );
}

export default FormModal;
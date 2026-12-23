import * as React from 'react';
import {
  TextField,
  InputAdornment,
  IconButton,
  FormHelperText,
  FormControl,
  InputLabel,
  Input as MuiInputBase,
  OutlinedInput,
  FilledInput,
  Input as MuiInput,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Search,
  Clear,
  CalendarToday,
  Person,
  Email,
  Lock,
  Phone,
  AttachFile,
  Send,
  Mic,
} from '@mui/icons-material';
import { cn } from '../../utils/cn';
import { theme } from '../../theme/theme';
import { Controller, ControllerProps, FieldValues, Path } from 'react-hook-form';
import { SxProps } from '@mui/material';

export type InputVariant = 'outlined' | 'filled' | 'standard';
export type InputSize = 'small' | 'medium';
export type InputType =
  | 'text'
  | 'email'
  | 'password'
  | 'number'
  | 'tel'
  | 'url'
  | 'search'
  | 'date'
  | 'datetime-local'
  | 'time'
  | 'month'
  | 'week';

export interface InputProps<T extends FieldValues = FieldValues> {
  // Form integration
  control?: ControllerProps<T>['control'];
  name?: Path<T>;
  rules?: ControllerProps<T>['rules'];
  defaultValue?: ControllerProps<T>['defaultValue'];

  // Standard props
  label?: string;
  placeholder?: string;
  type?: InputType;
  variant?: InputVariant;
  size?: InputSize;
  disabled?: boolean;
  required?: boolean;
  readOnly?: boolean;
  error?: boolean;
  helperText?: string;
  value?: string | number;
  onChange?: (value: string) => void;
  onBlur?: () => void;
  onFocus?: () => void;

  // Visual
  fullWidth?: boolean;
  multiline?: boolean;
  rows?: number;
  maxRows?: number;
  startAdornment?: React.ReactNode;
  endAdornment?: React.ReactNode;
  sx?: SxProps;

  // Features
  showPasswordToggle?: boolean;
  clearable?: boolean;
  searchable?: boolean;
  prefix?: string;
  suffix?: string;
  counter?: number; // max length
  autoComplete?: string;
  autoFocus?: boolean;
  inputMode?: 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url';

  // Validation
  pattern?: string;
  min?: number | string;
  max?: number | string;
  step?: number | string;
  minLength?: number;
  maxLength?: number;

  // Custom
  className?: string;
  id?: string;
}

const adornmentIcons: Record<string, React.ReactNode> = {
  search: <Search sx={{ fontSize: 20, color: theme.palette.text.secondary }} />,
  person: <Person sx={{ fontSize: 20, color: theme.palette.text.secondary }} />,
  email: <Email sx={{ fontSize: 20, color: theme.palette.text.secondary }} />,
  password: <Lock sx={{ fontSize: 20, color: theme.palette.text.secondary }} />,
  phone: <Phone sx={{ fontSize: 20, color: theme.palette.text.secondary }} />,
  date: <CalendarToday sx={{ fontSize: 20, color: theme.palette.text.secondary }} />,
  file: <AttachFile sx={{ fontSize: 20, color: theme.palette.text.secondary }} />,
  send: <Send sx={{ fontSize: 20, color: theme.palette.text.secondary }} />,
  mic: <Mic sx={{ fontSize: 20, color: theme.palette.text.secondary }} />,
};

export function Input<T extends FieldValues = FieldValues>({
  // Form integration
  control,
  name: fieldName,
  rules,
  defaultValue,

  // Standard props
  label,
  placeholder,
  type = 'text',
  variant = 'outlined',
  size = 'medium',
  disabled = false,
  required = false,
  readOnly = false,
  error = false,
  helperText,
  value: controlledValue,
  onChange,
  onBlur,
  onFocus,

  // Visual
  fullWidth = true,
  multiline = false,
  rows = 1,
  maxRows,
  startAdornment,
  endAdornment,
  sx,

  // Features
  showPasswordToggle = false,
  clearable = false,
  searchable = false,
  prefix,
  suffix,
  counter,
  autoComplete = 'off',
  autoFocus = false,
  inputMode,

  // Validation
  pattern,
  min,
  max,
  step,
  minLength,
  maxLength,

  // Custom
  className,
  id,
}: InputProps<T>) {
  const [showPassword, setShowPassword] = React.useState(false);
  const [localValue, setLocalValue] = React.useState(controlledValue ?? defaultValue ?? '');
  const isControlled = controlledValue !== undefined;
  const hasError = error;

  const effectiveType = type === 'password' && showPasswordToggle ? (showPassword ? 'text' : 'password') : type;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    if (!isControlled) {
      setLocalValue(newValue);
    }
    onChange?.(newValue);
  };

  const handleClear = () => {
    if (!isControlled) {
      setLocalValue('');
    }
    onChange?.('');
  };

  const handlePasswordToggle = () => {
    setShowPassword((prev) => !prev);
  };

  const currentValue = isControlled ? controlledValue : localValue;
  const showCounter = counter && (typeof currentValue === 'string' ? currentValue.length : String(currentValue).length) > 0;

  const renderAdornment = (position: 'start' | 'end') => {
    const adornments: React.ReactNode[] = [];

    // Custom adornments
    if (position === 'start' && startAdornment) adornments.push(startAdornment);
    if (position === 'end' && endAdornment) adornments.push(endAdornment);

    // Prefix/suffix - use span with style instead of sx (span doesn't support sx in MUI)
    if (position === 'start' && prefix) adornments.push(<span style={{ color: theme.palette.text.secondary, marginRight: 8 }}>{prefix}</span>);
    if (position === 'end' && suffix) adornments.push(<span style={{ color: theme.palette.text.secondary, marginLeft: 8 }}>{suffix}</span>);

    // Searchable
    if (searchable && position === 'start') {
      adornments.unshift(
        <InputAdornment position="start">
          {adornmentIcons.search}
        </InputAdornment>
      );
    }

    // Password toggle
    if (showPasswordToggle && position === 'end') {
      adornments.push(
        <InputAdornment position="end">
          <IconButton
            onClick={handlePasswordToggle}
            edge="end"
            aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
            size="small"
            sx={{ color: theme.palette.text.secondary }}
          >
            {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
          </IconButton>
        </InputAdornment>
      );
    }

    // Clear button
    if (clearable && currentValue && position === 'end' && !disabled && !readOnly) {
      adornments.push(
        <InputAdornment position="end">
          <IconButton
            onClick={handleClear}
            edge="end"
            aria-label="Hapus"
            size="small"
            sx={{ color: theme.palette.text.secondary }}
          >
            <Clear fontSize="small" />
          </IconButton>
        </InputAdornment>
      );
    }

    // Counter
    if (showCounter && counter && position === 'end') {
      const length = typeof currentValue === 'string' ? currentValue.length : String(currentValue).length;
      adornments.push(
        <InputAdornment position="end">
          <span
            style={{
              color: length > counter ? theme.palette.error.main : theme.palette.text.disabled,
              fontSize: '12px',
              marginRight: 8,
            }}
          >
            {length}/{counter}
          </span>
        </InputAdornment>
      );
    }

    return adornments.length > 0 ? adornments : null;
  };

  const InputComponent = React.useMemo(() => {
    switch (variant) {
      case 'filled':
        return FilledInput;
      case 'standard':
        return MuiInput;
      default:
        return OutlinedInput;
    }
  }, [variant]);

  // If using react-hook-form controller
  if (control && fieldName) {
    return (
      <Controller
        control={control}
        name={fieldName}
        rules={rules}
        defaultValue={defaultValue}
        render={({ field: { onChange: fieldOnChange, onBlur: fieldOnBlur, value, ref, ...rest }, fieldState: { error: fieldError, isTouched, isDirty } }) => {
          const hasFieldError = !!fieldError;
          const displayHelperText = hasFieldError ? fieldError.message : helperText;

          return (
            <FormControl fullWidth={fullWidth} error={hasFieldError} required={required} sx={sx} className={cn(className)}>
              {label && <InputLabel shrink={true} sx={{ color: theme.palette.text.primary }}>{label}{required && <span style={{ color: theme.palette.error.main, marginLeft: 4 }}>*</span>}</InputLabel>}
              <InputComponent
                {...rest}
                ref={ref}
                value={value ?? ''}
                onChange={(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => fieldOnChange(e.target.value)}
                onBlur={fieldOnBlur}
                onFocus={onFocus}
                disabled={disabled}
                readOnly={readOnly}
                type={effectiveType}
                multiline={multiline}
                rows={rows}
                maxRows={maxRows}
                placeholder={placeholder}
                autoComplete={autoComplete}
                autoFocus={autoFocus}
                inputMode={inputMode}
                inputProps={{
                  min,
                  max,
                  step,
                  minLength,
                  maxLength,
                  pattern,
                }}
                startAdornment={renderAdornment('start')}
                endAdornment={renderAdornment('end')}
                sx={{
                  borderRadius: theme.shape.borderRadius,
                  transition: `border-color ${theme.custom.transitions.duration.stateChange} ${theme.custom.transitions.easing.stateChange}, box-shadow ${theme.custom.transitions.duration.stateChange} ${theme.custom.transitions.easing.stateChange}`,
                  backgroundColor: variant === 'filled' ? theme.palette.background.default : 'transparent',
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: theme.palette.primary.main,
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: theme.palette.primary.main,
                    borderWidth: 2,
                  },
                  '&.Mui-error .MuiOutlinedInput-notchedOutline': {
                    borderColor: theme.palette.error.main,
                  },
                  '&.Mui-disabled': {
                    backgroundColor: theme.palette.action.disabledBackground,
                  },
                  ...(size === 'small' && { padding: '8px 12px', fontSize: '13px' }),
                  ...(size === 'medium' && { padding: '10px 14px', fontSize: '14px' }),
                }}
              />
              {(displayHelperText || (counter && showCounter)) && (
                <FormHelperText sx={{ mt: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  {displayHelperText}
                  {counter && showCounter && (
                    <span
                      style={{
                        color: (typeof value === 'string' ? value.length : String(value).length) > counter ? theme.palette.error.main : theme.palette.text.disabled,
                        fontSize: '12px',
                      }}
                    >
                      {typeof value === 'string' ? value.length : String(value).length}/{counter}
                    </span>
                  )}
                </FormHelperText>
              )}
            </FormControl>
          );
        }}
      />
    );
  }

  // Standalone usage
  return (
    <FormControl fullWidth={fullWidth} error={hasError} required={required} sx={sx} className={cn(className)}>
      {label && <InputLabel shrink={true} sx={{ color: theme.palette.text.primary }}>{label}{required && <span style={{ color: theme.palette.error.main, marginLeft: 4 }}>*</span>}</InputLabel>}
      <InputComponent
        id={id}
        name={fieldName}
        value={currentValue}
        onChange={handleChange as any}
        onBlur={onBlur}
        onFocus={onFocus}
        disabled={disabled}
        readOnly={readOnly}
        type={effectiveType}
        multiline={multiline}
        rows={rows}
        maxRows={maxRows}
        placeholder={placeholder}
        autoComplete={autoComplete}
        autoFocus={autoFocus}
        inputMode={inputMode}
        inputProps={{
          min,
          max,
          step,
          minLength,
          maxLength,
          pattern,
        }}
        startAdornment={renderAdornment('start')}
        endAdornment={renderAdornment('end')}
        sx={{
          borderRadius: theme.shape.borderRadius,
          transition: `border-color ${theme.custom.transitions.duration.stateChange} ${theme.custom.transitions.easing.stateChange}, box-shadow ${theme.custom.transitions.duration.stateChange} ${theme.custom.transitions.easing.stateChange}`,
          backgroundColor: variant === 'filled' ? theme.palette.background.default : 'transparent',
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.primary.main,
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.primary.main,
            borderWidth: 2,
          },
          '&.Mui-error .MuiOutlinedInput-notchedOutline': {
            borderColor: theme.palette.error.main,
          },
          '&.Mui-disabled': {
            backgroundColor: theme.palette.action.disabledBackground,
          },
          ...(size === 'small' && { padding: '8px 12px', fontSize: '13px' }),
          ...(size === 'medium' && { padding: '10px 14px', fontSize: '14px' }),
        }}
      />
      {(helperText || (counter && showCounter)) && (
        <FormHelperText sx={{ mt: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          {helperText}
          {counter && showCounter && (
            <span
              style={{
                color: (typeof currentValue === 'string' ? currentValue.length : String(currentValue).length) > counter ? theme.palette.error.main : theme.palette.text.disabled,
                fontSize: '12px',
              }}
            >
              {typeof currentValue === 'string' ? currentValue.length : String(currentValue).length}/{counter}
            </span>
          )}
        </FormHelperText>
      )}
    </FormControl>
  );
}

// Pre-configured input variants
export const InputVariants = {
  // Search input with search icon and clearable
  search: (props: Omit<InputProps, 'searchable' | 'clearable' | 'startAdornment'>) => (
    <Input {...props} searchable clearable placeholder={props.placeholder || 'Cari...'} />
  ),

  // Password input with toggle
  password: (props: Omit<InputProps, 'type' | 'showPasswordToggle'>) => (
    <Input {...props} type="password" showPasswordToggle placeholder={props.placeholder || 'Password'} />
  ),

  // Email input with icon
  email: (props: Omit<InputProps, 'startAdornment'>) => (
    <Input {...props} startAdornment={adornmentIcons.email} type="email" placeholder={props.placeholder || 'Email'} autoComplete="email" />
  ),

  // Phone input with icon
  phone: (props: Omit<InputProps, 'startAdornment'>) => (
    <Input {...props} startAdornment={adornmentIcons.phone} type="tel" placeholder={props.placeholder || 'Nomor Telepon'} autoComplete="tel" />
  ),

  // Date input with icon
  date: (props: Omit<InputProps, 'startAdornment' | 'type'>) => (
    <Input {...props} startAdornment={adornmentIcons.date} type="date" placeholder={props.placeholder || 'Pilih Tanggal'} />
  ),

  // Number input with controls
  number: (props: Omit<InputProps, 'type'>) => (
    <Input {...props} type="number" placeholder={props.placeholder || 'Masukkan Angka'} inputMode="numeric" />
  ),

  // Textarea
  textarea: (props: Omit<InputProps, 'multiline'> & { rows?: number }) => (
    <Input {...props} multiline rows={props.rows || 4} placeholder={props.placeholder || 'Masukkan Teks'} />
  ),

  // URL input
  url: (props: Omit<InputProps, 'type'>) => (
    <Input {...props} type="url" placeholder={props.placeholder || 'https://example.com'} autoComplete="url" />
  ),
};

export default Input;
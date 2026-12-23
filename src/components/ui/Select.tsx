import * as React from 'react';
import {
  FormControl,
  InputLabel,
  Select as MuiSelect,
  MenuItem,
  FormHelperText,
  Box,
  Chip,
  TextField,
  Autocomplete,
  Divider,
  ListItemIcon,
  Typography,
} from '@mui/material';
import {
  ArrowDropDown,
  Check,
  Clear,
  Search,
  ChevronRight,
} from '@mui/icons-material';
import { cn } from '../../utils/cn';
import { theme } from '../../theme/theme';
import { Controller, ControllerProps, FieldValues, Path } from 'react-hook-form';
import { SxProps } from '@mui/material';
import { AutocompleteProps, AutocompleteRenderOptionState, AutocompleteRenderGroupParams, AutocompleteRenderValueGetItemProps, AutocompleteOwnerState } from '@mui/material/Autocomplete';

export interface SelectOption {
  value: string | number;
  label: string;
  disabled?: boolean;
  icon?: React.ReactNode;
  description?: string;
  group?: string;
}

export interface SelectGroup {
  label: string;
  options: SelectOption[];
}

export type SelectVariant = 'outlined' | 'filled' | 'standard';
export type SelectSize = 'small' | 'medium';

export interface SelectProps<T extends FieldValues = FieldValues> {
  // Form integration
  control?: ControllerProps<T>['control'];
  name?: Path<T>;
  rules?: ControllerProps<T>['rules'];
  defaultValue?: ControllerProps<T>['defaultValue'];

  // Standard props
  label?: string;
  placeholder?: string;
  variant?: SelectVariant;
  size?: SelectSize;
  disabled?: boolean;
  required?: boolean;
  error?: boolean;
  helperText?: string;
  value?: string | number | (string | number)[];
  onChange?: (value: string | number | (string | number)[]) => void;
  onBlur?: () => void;
  onFocus?: () => void;

  // Options
  options: SelectOption[] | SelectGroup[];
  multiple?: boolean;
  maxTags?: number;
  renderValue?: (values: (string | number)[]) => React.ReactNode;

  // Visual
  fullWidth?: boolean;
  sx?: SxProps;

  // Features
  searchable?: boolean;
  clearable?: boolean;
  creatable?: boolean;
  freeSolo?: boolean;
  groupBy?: string;
  limitTags?: number;
  openOnFocus?: boolean;
  autoComplete?: string;
  autoFocus?: boolean;

  // Menu
  maxHeight?: number;
  menuWidth?: number | string;
  renderOption?: (props: React.HTMLAttributes<HTMLLIElement> & { key: React.Key }, option: SelectOption, state: AutocompleteRenderOptionState) => React.ReactNode;
  renderGroup?: (params: AutocompleteRenderGroupParams) => React.ReactNode;

  // Validation
  validate?: (value: string | number | (string | number)[]) => boolean | string;

  // Custom
  className?: string;
  id?: string;
}

type SelectOptionUnion = SelectOption | SelectGroup;

function getOptionLabel(option: SelectOptionUnion): string {
  return 'label' in option ? option.label : String(option);
}

function getOptionValue(option: SelectOptionUnion): string | number {
  return 'value' in option ? option.value : '';
}

function isOption(option: SelectOptionUnion): option is SelectOption {
  return 'value' in option;
}

function isGroup(option: SelectOptionUnion): option is SelectGroup {
  return 'options' in option;
}

// Type for Autocomplete value
type AutocompleteValue = SelectOption | SelectOption[] | null;

// Properly typed callbacks for Autocomplete
type AutocompleteGetOptionLabel<T> = (option: T) => string;
type AutocompleteIsOptionEqualToValue<T> = (option: T, value: T) => boolean;

// MUI v9 Autocomplete types - Multiple extends true enables renderTags
type AutocompleteMultiple<T extends boolean> = T extends true ? true : false;
type AutocompleteDisableClearable<T extends boolean> = T extends true ? true : false;
type AutocompleteFreeSolo<T extends boolean> = T extends true ? true : false;

// Convert various value formats to Autocomplete internal format
function toAutocompleteValue(
  val: unknown,
  selectOptions: SelectOption[],
  multiple: boolean
): AutocompleteValue {
  if (val === undefined || val === '' || val === null) return multiple ? [] : null;
  if (Array.isArray(val)) {
    return val.map((v) => selectOptions.find((o) => o.value === v)).filter(Boolean) as SelectOption[];
  }
  const opt = selectOptions.find((o) => o.value === val);
  return opt ?? (multiple ? [] : null);
}

// Convert Autocomplete value back to external format
function fromAutocompleteValue(
  val: AutocompleteValue,
  multiple: boolean
): string | number | (string | number)[] | null {
  if (!val) return multiple ? [] : null;
  if (Array.isArray(val)) {
    return val.map((o) => o.value);
  }
  return val.value;
}

// Type guard for SelectOption
function isSelectOption(option: SelectOptionUnion): option is SelectOption {
  return 'value' in option && !('options' in option);
}

function renderAutocompleteOption(
  props: React.HTMLAttributes<HTMLLIElement>,
  option: SelectOption,
  state: AutocompleteRenderOptionState
): React.ReactElement {
  return (
    <Box component="li" {...props} sx={{ display: 'flex', alignItems: 'center', gap: 1, py: 0.5 }}>
      {option.icon && <Box sx={{ mr: 1 }}>{option.icon}</Box>}
      <Box sx={{ flex: 1 }}>
        <Typography variant="body2">{option.label}</Typography>
        {option.description && <Typography variant="caption" color="textSecondary">{option.description}</Typography>}
      </Box>
      {option.disabled && <Typography variant="caption" color="textDisabled">Tidak tersedia</Typography>}
    </Box>
  );
}

function renderAutocompleteGroup(params: AutocompleteRenderGroupParams): React.ReactElement {
  return (
    <Typography key={params.key} variant="subtitle2" color="textSecondary" sx={{ px: 2, py: 1, fontWeight: 600, backgroundColor: theme.palette.background.default }}>
      {params.group}
    </Typography>
  );
}

export function Select<T extends FieldValues = FieldValues>({
  // Form integration
  control,
  name: fieldName,
  rules,
  defaultValue,

  // Standard props
  label,
  placeholder = 'Pilih...',
  variant = 'outlined',
  size = 'medium',
  disabled = false,
  required = false,
  error = false,
  helperText,
  value: controlledValue,
  onChange,
  onBlur,
  onFocus,

  // Options
  options = [],
  multiple = false,
  maxTags = 3,
  renderValue,

  // Visual
  fullWidth = true,
  sx,

  // Features
  searchable = false,
  clearable = false,
  creatable = false,
  freeSolo = false,
  groupBy,
  limitTags,
  openOnFocus = false,
  autoComplete = 'off',
  autoFocus = false,

  // Menu
  maxHeight = 300,
  menuWidth,
  renderOption,
  renderGroup,

  // Validation
  validate,

  // Custom
  className,
  id,
}: SelectProps<T>) {
  const isGrouped = options.length > 0 && isGroup(options[0]);

  // Helper: get flattened options for value lookup
  const selectOptions = React.useMemo(
    () => (isGrouped ? (options as SelectGroup[]).flatMap((g) => g.options) : (options as SelectOption[])),
    [options, isGrouped]
  );

  // Initial state for uncontrolled mode
  const [localValue, setLocalValue] = React.useState<AutocompleteValue>(() =>
    toAutocompleteValue(controlledValue ?? defaultValue, selectOptions, multiple)
  );
  const isControlled = controlledValue !== undefined;
  const hasError = error;

  const handleChange = (event: React.SyntheticEvent, newValue: AutocompleteValue) => {
    const value = newValue ?? (multiple ? [] : null);
    if (!isControlled) {
      setLocalValue(value);
    }
    const externalValue = fromAutocompleteValue(value, multiple);
    onChange?.(externalValue as string | number | (string | number)[]);
  };

  const handleClear = () => {
    const value: AutocompleteValue = multiple ? [] : null;
    if (!isControlled) {
      setLocalValue(value);
    }
    const externalValue = fromAutocompleteValue(value, multiple);
    onChange?.(externalValue as string | number | (string | number)[]);
  };

  const currentValue = isControlled ? toAutocompleteValue(controlledValue, selectOptions, multiple) : localValue;
  const isArrayValue = Array.isArray(currentValue);
  const hasValue = isArrayValue ? currentValue.length > 0 : currentValue !== null && currentValue !== undefined;

  // Helper: find option label by value
  const findOptionLabel = React.useCallback(
    (value: string | number | (string | number)[] | SelectOption | SelectOption[] | null) => {
      if (!value) return '';
      if (Array.isArray(value)) {
        return value
          .map((v) => {
            if (typeof v === 'object' && v !== null && 'label' in v) return v.label;
            const opt = selectOptions.find((o) => o.value === v);
            return opt ? opt.label : '';
          })
          .filter(Boolean)
          .join(', ');
      }
      if (typeof value === 'object' && value !== null && 'label' in value) return value.label;
      const opt = selectOptions.find((o) => o.value === value);
      return opt ? opt.label : '';
    },
    [selectOptions]
  );

  // If using react-hook-form controller
  if (control && fieldName) {
    return (
      <Controller
        control={control}
        name={fieldName}
        rules={{
          ...rules,
          validate: validate ? (value) => validate(value) || 'Nilai tidak valid' : undefined,
        }}
        defaultValue={defaultValue}
        render={({ field: { onChange: fieldOnChange, onBlur: fieldOnBlur, value, ref, ...rest }, fieldState: { error: fieldError, isTouched, isDirty } }) => {
          const hasFieldError = !!fieldError;
          const displayHelperText = hasFieldError ? fieldError.message : helperText;

          const controllerValue = value ?? (multiple ? [] : '');
          const controllerHasValue = Array.isArray(controllerValue) ? controllerValue.length > 0 : controllerValue !== '' && controllerValue !== null && controllerValue !== undefined;

          if (searchable || creatable || multiple) {
            const filteredOptions = options.filter(isOption);
            const autocompleteValue = toAutocompleteValue(controllerValue, selectOptions, multiple);

            // Type-safe callbacks
            const getOptionLabel = (option: SelectOption): string => option.label;
            const isOptionEqualToValue = (option: SelectOption, value: SelectOption): boolean => option.value === value.value;

            // renderTags - only available when multiple={true}
            const renderTags = multiple ? (value: SelectOption[], getTagProps: (index: number) => React.HTMLAttributes<HTMLDivElement>) =>
              value.map((option, index) => (
                <Chip
                  key={index}
                  label={option.label}
                  variant="outlined"
                  size="small"
                  onDelete={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const newValue = value.filter((_, i) => i !== index);
                    fieldOnChange(fromAutocompleteValue(newValue, multiple));
                  }}
                  sx={{
                    borderColor: theme.palette.primary.main,
                    color: theme.palette.primary.main,
                    '&:hover': { backgroundColor: theme.palette.primary.main + '10' },
                  }}
                />
              )) : undefined;

            // Split render paths for multiple=true vs multiple=false to satisfy MUI v9 generics
            if (multiple) {
              return (
                <Autocomplete<SelectOption, true, false, false>
                  multiple={true}
                  options={filteredOptions}
                  getOptionLabel={getOptionLabel}
                  isOptionEqualToValue={isOptionEqualToValue}
                  value={autocompleteValue as SelectOption[]}
                  onChange={(event, newValue: SelectOption[] | null) => {
                    const value = newValue ?? [];
                    const externalValue = fromAutocompleteValue(value, true);
                    fieldOnChange(externalValue as string | number | (string | number)[]);
                  }}
                  onBlur={fieldOnBlur}
                  onFocus={onFocus}
                  disabled={disabled}
                  freeSolo={false}
                  openOnFocus={openOnFocus}
                  autoFocus={autoFocus}
                  limitTags={limitTags ?? maxTags}
                  renderValue={(value: SelectOption[], getItemProps: AutocompleteRenderValueGetItemProps<true>, ownerState: AutocompleteOwnerState<SelectOption, true, false, false>) =>
                    value.map((option, index) => (
                      <Chip
                        label={option.label}
                        variant="outlined"
                        size="small"
                        {...getItemProps({ index })}
                        sx={{
                          borderColor: theme.palette.primary.main,
                          color: theme.palette.primary.main,
                          '&:hover': { backgroundColor: theme.palette.primary.main + '10' },
                        }}
                      />
                    ))
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      fullWidth={fullWidth}
                      label={label}
                      placeholder={placeholder}
                      variant={variant}
                      size={size}
                      required={required}
                      error={hasFieldError}
                      disabled={disabled}
                      helperText={displayHelperText}
                      slotProps={{
                        ...params.slotProps,
                        input: {
                          ...params.slotProps?.input,
                          autoComplete: autoComplete,
                          endAdornment: [
                            clearable && controllerHasValue && (
                              <Chip
                                tabIndex={-1}
                                onDelete={handleClear}
                                icon={<Clear fontSize="small" />}
                                label=""
                                size="small"
                                variant="outlined"
                                sx={{ mr: 1, height: 24 }}
                              />
                            ),
                            params.slotProps?.input?.endAdornment,
                          ],
                        },
                      }}
                      sx={{
                        ...sx,
                        '& .MuiAutocomplete-tag': {
                          fontSize: '12px',
                        },
                      }}
                    />
                  )}
                  renderOption={(props, option, state) => (renderOption ?? renderAutocompleteOption)(props, option as SelectOption, state)}
                  groupBy={(option: SelectOption) => option.group ?? ''}
                  renderGroup={(params: AutocompleteRenderGroupParams) => (renderGroup ?? renderAutocompleteGroup)(params)}
                  slotProps={{
                    listbox: {
                      sx: { maxHeight, width: menuWidth },
                      'aria-label': label,
                    },
                  }}
                  filterOptions={(options, state) => options}
                  sx={sx}
                />
              );
            } else {
              return (
                <Autocomplete<SelectOption, false, false, false>
                  multiple={false}
                  options={filteredOptions}
                  getOptionLabel={getOptionLabel}
                  isOptionEqualToValue={isOptionEqualToValue}
                  value={autocompleteValue as SelectOption | null}
                  onChange={(event, newValue: SelectOption | null) => {
                    const value = newValue ?? null;
                    const externalValue = fromAutocompleteValue(value, false);
                    fieldOnChange(externalValue as string | number | (string | number)[]);
                  }}
                  onBlur={fieldOnBlur}
                  onFocus={onFocus}
                  disabled={disabled}
                  freeSolo={false}
                  openOnFocus={openOnFocus}
                  autoFocus={autoFocus}
                  limitTags={limitTags ?? maxTags}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      fullWidth={fullWidth}
                      label={label}
                      placeholder={placeholder}
                      variant={variant}
                      size={size}
                      required={required}
                      error={hasFieldError}
                      disabled={disabled}
                      helperText={displayHelperText}
                      slotProps={{
                        ...params.slotProps,
                        input: {
                          ...params.slotProps?.input,
                          autoComplete: autoComplete,
                          endAdornment: [
                            clearable && controllerHasValue && (
                              <Chip
                                tabIndex={-1}
                                onDelete={handleClear}
                                icon={<Clear fontSize="small" />}
                                label=""
                                size="small"
                                variant="outlined"
                                sx={{ mr: 1, height: 24 }}
                              />
                            ),
                            params.slotProps?.input?.endAdornment,
                          ],
                        },
                      }}
                      sx={{
                        ...sx,
                        '& .MuiAutocomplete-tag': {
                          fontSize: '12px',
                        },
                      }}
                    />
                  )}
                  renderOption={(props, option, state) => (renderOption ?? renderAutocompleteOption)(props, option as SelectOption, state)}
                  groupBy={(option: SelectOption) => option.group ?? ''}
                  renderGroup={(params: AutocompleteRenderGroupParams) => (renderGroup ?? renderAutocompleteGroup)(params)}
                  slotProps={{
                    listbox: {
                      sx: { maxHeight, width: menuWidth },
                      'aria-label': label,
                    },
                  }}
                  filterOptions={(options, state) => options}
                  sx={sx}
                />
              );
            }
          }

          // Standard Select
          return (
            <FormControl fullWidth={fullWidth} error={hasFieldError} required={required} sx={sx} className={cn(className)}>
              {label && <InputLabel id={`${id || fieldName}-label`} shrink={true} sx={{ color: theme.palette.text.primary }}>{label}{required && <span style={{ color: theme.palette.error.main, marginLeft: 4 }}>*</span>}</InputLabel>}
              <MuiSelect
                {...rest}
                ref={ref}
                value={Array.isArray(controllerValue) ? '' : controllerValue}
                label={label}
                onChange={(event: React.ChangeEvent<HTMLSelectElement> | { target: { value: string; name: string } }, child?: React.ReactNode) => fieldOnChange(event.target.value)}
                onBlur={fieldOnBlur}
                onFocus={onFocus}
                disabled={disabled}
                autoWidth
                variant={variant}
                renderValue={(selected) => findOptionLabel(selected)}
                MenuProps={{
                  sx: { maxHeight, width: menuWidth },
                }}
                native={false}
              >
                {isGrouped ? (
                  (options as SelectGroup[]).map((group) => (
                    <React.Fragment key={group.label}>
                      <Typography variant="subtitle2" color="textSecondary" sx={{ px: 2, py: 1, fontWeight: 600, backgroundColor: theme.palette.background.default, userSelect: 'none' }}>
                        {group.label}
                      </Typography>
                      {group.options.map((option) => (
                        <MenuItem key={option.value} value={option.value} disabled={option.disabled} sx={{ px: 3 }}>
                          {option.icon && <ListItemIcon sx={{ mr: 1, minWidth: 24 }}>{option.icon}</ListItemIcon>}
                          <Box sx={{ flex: 1 }}>
                            <Typography variant="body2">{option.label}</Typography>
                            {option.description && <Typography variant="caption" color="textSecondary">{option.description}</Typography>}
                          </Box>
                        </MenuItem>
                      ))}
                      <Divider variant="inset" component="li" />
                    </React.Fragment>
                  ))
                ) : (
                  selectOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value} disabled={option.disabled} sx={{ px: 2 }}>
                      {option.icon && <ListItemIcon sx={{ mr: 1, minWidth: 24 }}>{option.icon}</ListItemIcon>}
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="body2">{option.label}</Typography>
                        {option.description && <Typography variant="caption" color="textSecondary">{option.description}</Typography>}
                      </Box>
                    </MenuItem>
                  ))
                )}
              </MuiSelect>
              {displayHelperText && <FormHelperText sx={{ mt: 1 }}>{displayHelperText}</FormHelperText>}
            </FormControl>
          );
        }}
      />
    );
  }

  // Standalone usage
  if (searchable || creatable || multiple) {
    const filteredOptions = options.filter(isOption);
    const autocompleteValue = toAutocompleteValue(currentValue, selectOptions, multiple);

    // Type-safe callbacks
    const getOptionLabel = (option: SelectOption): string => option.label;
    const isOptionEqualToValue = (option: SelectOption, value: SelectOption): boolean => option.value === value.value;

    // renderTags - only available when multiple={true}
    const renderTags = multiple ? (value: SelectOption[], getTagProps: (index: number) => React.HTMLAttributes<HTMLDivElement>) =>
      value.map((option, index) => (
        <Chip
          key={index}
          label={option.label}
          variant="outlined"
          size="small"
          onDelete={(e) => {
            e.preventDefault();
            e.stopPropagation();
            const newValue = value.filter((_, i) => i !== index);
            const syntheticEvent = { currentTarget: e.currentTarget } as React.SyntheticEvent;
            handleChange(syntheticEvent, newValue);
          }}
          sx={{
            borderColor: theme.palette.primary.main,
            color: theme.palette.primary.main,
            '&:hover': { backgroundColor: theme.palette.primary.main + '10' },
          }}
        />
      )) : undefined;

    // Split render paths for multiple=true vs multiple=false to satisfy MUI v9 generics
    if (multiple) {
      return (
        <Autocomplete<SelectOption, true, false, false>
          multiple={true}
          options={filteredOptions}
          getOptionLabel={getOptionLabel}
          isOptionEqualToValue={isOptionEqualToValue}
          value={autocompleteValue as SelectOption[]}
          onChange={(event, newValue: SelectOption[] | null) => handleChange(event as React.SyntheticEvent, newValue ?? [])}
          onBlur={onBlur}
          onFocus={onFocus}
          disabled={disabled}
          freeSolo={false}
          openOnFocus={openOnFocus}
          autoFocus={autoFocus}
          limitTags={limitTags ?? maxTags}
          renderValue={(value: SelectOption[], getItemProps: AutocompleteRenderValueGetItemProps<true>, ownerState: AutocompleteOwnerState<SelectOption, true, false, false>) =>
            value.map((option, index) => (
              <Chip
                label={option.label}
                variant="outlined"
                size="small"
                {...getItemProps({ index })}
                sx={{
                  borderColor: theme.palette.primary.main,
                  color: theme.palette.primary.main,
                  '&:hover': { backgroundColor: theme.palette.primary.main + '10' },
                }}
              />
            ))
          }
          renderInput={(params) => (
            <TextField
              {...params}
              fullWidth={fullWidth}
              label={label}
              placeholder={placeholder}
              variant={variant}
              size={size}
              required={required}
              error={hasError}
              disabled={disabled}
              helperText={helperText}
              slotProps={{
                ...params.slotProps,
                input: {
                  ...params.slotProps?.input,
                  autoComplete: autoComplete,
                  endAdornment: [
                    clearable && hasValue && (
                      <Chip
                        tabIndex={-1}
                        onDelete={handleClear}
                        icon={<Clear fontSize="small" />}
                        label=""
                        size="small"
                        variant="outlined"
                        sx={{ mr: 1, height: 24 }}
                      />
                    ),
                    params.slotProps?.input?.endAdornment,
                  ],
                },
              }}
              sx={{
                ...sx,
                '& .MuiAutocomplete-tag': {
                  fontSize: '12px',
                },
              }}
            />
          )}
          renderOption={(props, option, state) => (renderOption ?? renderAutocompleteOption)(props, option as SelectOption, state)}
          groupBy={(option: SelectOption) => option.group ?? ''}
          renderGroup={(params: AutocompleteRenderGroupParams) => (renderGroup ?? renderAutocompleteGroup)(params)}
          slotProps={{
            listbox: {
              sx: { maxHeight, width: menuWidth },
              'aria-label': label,
            },
          }}
          filterOptions={(options, state) => options}
          sx={sx}
        />
      );
    } else {
      return (
        <Autocomplete<SelectOption, false, false, false>
          multiple={false}
          options={filteredOptions}
          getOptionLabel={getOptionLabel}
          isOptionEqualToValue={isOptionEqualToValue}
          value={autocompleteValue as SelectOption | null}
          onChange={(event, newValue: SelectOption | null) => handleChange(event as React.SyntheticEvent, newValue ?? null)}
          onBlur={onBlur}
          onFocus={onFocus}
          disabled={disabled}
          freeSolo={false}
          openOnFocus={openOnFocus}
          autoFocus={autoFocus}
          limitTags={limitTags ?? maxTags}
          renderInput={(params) => (
            <TextField
              {...params}
              fullWidth={fullWidth}
              label={label}
              placeholder={placeholder}
              variant={variant}
              size={size}
              required={required}
              error={hasError}
              disabled={disabled}
              helperText={helperText}
              slotProps={{
                ...params.slotProps,
                input: {
                  ...params.slotProps?.input,
                  autoComplete: autoComplete,
                  endAdornment: [
                    clearable && hasValue && (
                      <Chip
                        tabIndex={-1}
                        onDelete={handleClear}
                        icon={<Clear fontSize="small" />}
                        label=""
                        size="small"
                        variant="outlined"
                        sx={{ mr: 1, height: 24 }}
                      />
                    ),
                    params.slotProps?.input?.endAdornment,
                  ],
                },
              }}
              sx={{
                ...sx,
                '& .MuiAutocomplete-tag': {
                  fontSize: '12px',
                },
              }}
            />
          )}
          renderOption={(props, option, state) => (renderOption ?? renderAutocompleteOption)(props, option as SelectOption, state)}
          groupBy={(option: SelectOption) => option.group ?? ''}
          renderGroup={(params: AutocompleteRenderGroupParams) => (renderGroup ?? renderAutocompleteGroup)(params)}
          slotProps={{
            listbox: {
              sx: { maxHeight, width: menuWidth },
              'aria-label': label,
            },
          }}
          filterOptions={(options, state) => options}
          sx={sx}
        />
      );
    }
  }

  // Standard Select
  const standaloneValue = isArrayValue || currentValue === null || typeof currentValue === 'object' ? '' : String(currentValue);

  const handleStandaloneChange = (event: React.ChangeEvent<HTMLSelectElement> | { target: { value: string; name: string } }, child?: React.ReactNode) => {
    const eventValue = 'target' in event ? event.target.value : '';
    const autocompleteValue = toAutocompleteValue(eventValue, selectOptions, multiple);
    handleChange(event as React.SyntheticEvent, autocompleteValue);
  };

  return (
    <FormControl fullWidth={fullWidth} error={hasError} required={required} sx={sx} className={cn(className)}>
      {label && <InputLabel id={`${id || fieldName}-label`} shrink={true} sx={{ color: theme.palette.text.primary }}>{label}{required && <span style={{ color: theme.palette.error.main, marginLeft: 4 }}>*</span>}</InputLabel>}
      <MuiSelect
        id={id}
        name={fieldName}
        value={standaloneValue}
        label={label}
        onChange={handleStandaloneChange}
        onBlur={onBlur}
        onFocus={onFocus}
        disabled={disabled}
        autoWidth
        variant={variant}
        renderValue={(selected) => findOptionLabel(selected)}
        MenuProps={{
          sx: { maxHeight, width: menuWidth },
        }}
        native={false}
      >
        {isGrouped ? (
          (options as SelectGroup[]).map((group) => (
            <React.Fragment key={group.label}>
              <Typography variant="subtitle2" color="textSecondary" sx={{ px: 2, py: 1, fontWeight: 600, backgroundColor: theme.palette.background.default, userSelect: 'none' }}>
                {group.label}
              </Typography>
              {group.options.map((option) => (
                <MenuItem key={option.value} value={option.value} disabled={option.disabled} sx={{ px: 3 }}>
                  {option.icon && <ListItemIcon sx={{ mr: 1, minWidth: 24 }}>{option.icon}</ListItemIcon>}
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2">{option.label}</Typography>
                    {option.description && <Typography variant="caption" color="textSecondary">{option.description}</Typography>}
                  </Box>
                </MenuItem>
              ))}
              <Divider variant="inset" component="li" />
            </React.Fragment>
          ))
        ) : (
          selectOptions.map((option) => (
            <MenuItem key={option.value} value={option.value} disabled={option.disabled} sx={{ px: 2 }}>
              {option.icon && <ListItemIcon sx={{ mr: 1, minWidth: 24 }}>{option.icon}</ListItemIcon>}
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2">{option.label}</Typography>
                {option.description && <Typography variant="caption" color="textSecondary">{option.description}</Typography>}
              </Box>
            </MenuItem>
          ))
        )}
      </MuiSelect>
      {helperText && <FormHelperText sx={{ mt: 1 }}>{helperText}</FormHelperText>}
    </FormControl>
  );
}

// Pre-configured select variants
export const SelectVariants = {
  // Simple select
  simple: (props: Omit<SelectProps, 'searchable' | 'multiple'> & { options: SelectOption[] }) => (
    <Select {...props} searchable={false} multiple={false} />
  ),

  // Searchable select
  searchable: (props: Omit<SelectProps, 'searchable' | 'multiple'> & { options: SelectOption[] }) => (
    <Select {...props} searchable={true} multiple={false} />
  ),

  // Multi select
  multi: (props: Omit<SelectProps, 'searchable' | 'multiple'> & { options: SelectOption[] }) => (
    <Select {...props} searchable={true} multiple={true} />
  ),

  // Grouped select
  grouped: (props: Omit<SelectProps, 'options'> & { options: SelectGroup[] }) => (
    <Select {...props} options={props.options} searchable={false} multiple={false} />
  ),

  // Searchable grouped
  searchableGrouped: (props: Omit<SelectProps, 'options'> & { options: SelectGroup[] }) => (
    <Select {...props} options={props.options} searchable={true} multiple={false} />
  ),

  // Semester select
  semester: (props: Omit<SelectProps, 'options'> & { semesters: Array<{ id: string; name: string; status: string }> }) => (
    <Select
      {...props}
      options={props.semesters.map((s) => ({
        value: s.id,
        label: s.name,
        description: `Status: ${s.status}`,
      }))}
    />
  ),

  // MataKuliah select
  mataKuliah: (props: Omit<SelectProps, 'options'> & { mataKuliah: Array<{ id: string; kode: string; nama: string; sks: number }> }) => (
    <Select
      {...props}
      options={props.mataKuliah.map((m) => ({
        value: m.id,
        label: `${m.kode} - ${m.nama}`,
        description: `${m.sks} SKS`,
      }))}
    />
  ),

  // Kelas select
  kelas: (props: Omit<SelectProps, 'options'> & { kelas: Array<{ id: string; namaKelas: string; mataKuliah: string; dosen: string }> }) => (
    <Select
      {...props}
      options={props.kelas.map((k) => ({
        value: k.id,
        label: k.namaKelas,
        description: `${k.mataKuliah} - ${k.dosen}`,
      }))}
    />
  ),

  // Status select
  status: (props: Omit<SelectProps, 'options'>) => (
    <Select
      {...props}
      options={[
        { value: 'AKTIF', label: 'Aktif', description: 'Sedang berlangsung' },
        { value: 'SELESAI', label: 'Selesai', description: 'Telah selesai' },
        { value: 'BATAL', label: 'Dibatalkan', description: 'Dibatalkan' },
        { value: 'PERENCANAAN', label: 'Perencanaan', description: 'Dalam tahap perencanaan' },
      ]}
    />
  ),

  // Role select
  role: (props: Omit<SelectProps, 'options'>) => (
    <Select
      {...props}
      options={[
        { value: 'ADMIN', label: 'Administrator', description: 'Akses penuh sistem' },
        { value: 'DOSEN', label: 'Dosen', description: 'Pengajar mata kuliah' },
        { value: 'ASISTEN_DOSEN', label: 'Asisten Dosen', description: 'Bantuan pengajar' },
        { value: 'MAHASISWA', label: 'Mahasiswa', description: 'Peserta didik' },
      ]}
    />
  ),

  // Hari select
  hari: (props: Omit<SelectProps, 'options'>) => (
    <Select
      {...props}
      options={[
        { value: 'SENIN', label: 'Senin' },
        { value: 'SELASA', label: 'Selasa' },
        { value: 'RABU', label: 'Rabu' },
        { value: 'KAMIS', label: 'Kamis' },
        { value: 'JUMAT', label: 'Jumat' },
        { value: 'SABTU', label: 'Sabtu' },
        { value: 'MINGGU', label: 'Minggu' },
      ]}
    />
  ),
};

export default Select;
import * as React from 'react';
import {
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TableSortLabel,
  TablePagination,
  Checkbox,
  Paper,
  Toolbar,
  Typography,
  IconButton,
  InputBase,
  FormControl,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Sort,
  Search,
  ChevronLeft,
  ChevronRight,
  FirstPage,
  LastPage,
  CheckBoxOutlineBlank,
  CheckBox,
  IndeterminateCheckBox,
} from '@mui/icons-material';
import { cn } from '../../utils/cn';
import { theme } from '../../theme/theme';
import { STATUS_COLORS } from '../../types/enums';

export interface Column<T = Record<string, unknown>> {
  key: string;
  header: string;
  sortable?: boolean;
  render?: (row: T, rowIndex: number) => React.ReactNode;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

export interface DataTableProps<T = Record<string, unknown>> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  onRowClick?: (row: T) => void;
  selectedRows?: string[];
  onSelectionChange?: (keys: string[]) => void;
  sortable?: boolean;
  sortColumn?: string;
  sortDirection?: 'asc' | 'desc';
  onSort?: (column: string, direction: 'asc' | 'desc') => void;
  loading?: boolean;
  emptyMessage?: string;
  page?: number;
  rowsPerPage?: number;
  onPageChange?: (page: number) => void;
  onRowsPerPageChange?: (rowsPerPage: number) => void;
  totalRows?: number;
  searchable?: boolean;
  searchPlaceholder?: string;
  onSearchChange?: (value: string) => void;
  searchValue?: string;
  showRowNumbers?: boolean;
  rowNumberLabel?: string;
  stickyHeader?: boolean;
  maxHeight?: string | number;
}

function EnhancedTableSortLabel({
  active,
  direction,
  children,
  onClick,
}: {
  active: boolean;
  direction: 'asc' | 'desc';
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <TableSortLabel
      active={active}
      direction={direction}
      onClick={onClick}
      IconComponent={Sort}
    >
      {children}
      {active ? (
        <Sort
          style={{
            fontSize: 18,
            color: direction === 'asc' ? theme.palette.primary.main : theme.palette.text.secondary,
          }}
        />
      ) : (
        <Sort style={{ fontSize: 18, opacity: 0.5, color: theme.palette.text.secondary }} />
      )}
    </TableSortLabel>
  );
}

function TableSelectCheckbox({
  checked,
  indeterminate,
  onChange,
}: {
  checked: boolean;
  indeterminate: boolean;
  onChange: () => void;
}) {
  return (
    <Checkbox
      checked={checked}
      indeterminate={indeterminate}
      onChange={onChange}
      color="primary"
      sx={{
        '& .MuiSvgIcon-root': { fontSize: 20 },
      }}
    />
  );
}

function EnhancedTablePagination({
  count,
  page,
  rowsPerPage,
  onPageChange,
  onRowsPerPageChange,
  rowsPerPageOptions = [10, 25, 50, 100],
}: {
  count: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (event: unknown, page: number) => void;
  onRowsPerPageChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  rowsPerPageOptions?: number[];
}) {
  const handleFirstPageButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onPageChange(event, 0);
  };

  const handleBackButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onPageChange(event, page - 1);
  };

  const handleNextButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onPageChange(event, page + 1);
  };

  const handleLastPageButtonClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onPageChange(event, Math.max(0, Math.ceil(count / rowsPerPage) - 1));
  };

  return (
    <TablePagination
      rowsPerPageOptions={rowsPerPageOptions}
      count={count}
      rowsPerPage={rowsPerPage}
      page={page}
      onPageChange={onPageChange}
      onRowsPerPageChange={onRowsPerPageChange}
      slotProps={{
        select: {
          inputProps: { 'aria-label': 'rows per page' },
          native: true,
        },
      }}
      ActionsComponent={({ className }) => (
        <div className={className} style={{ display: 'flex', gap: 2 }}>
          <IconButton
            onClick={handleFirstPageButtonClick}
            disabled={page === 0}
            aria-label="first page"
            size="small"
          >
            <FirstPage />
          </IconButton>
          <IconButton
            onClick={handleBackButtonClick}
            disabled={page === 0}
            aria-label="previous page"
            size="small"
          >
            <ChevronLeft />
          </IconButton>
          <IconButton
            onClick={handleNextButtonClick}
            disabled={page >= Math.ceil(count / rowsPerPage) - 1}
            aria-label="next page"
            size="small"
          >
            <ChevronRight />
          </IconButton>
          <IconButton
            onClick={handleLastPageButtonClick}
            disabled={page >= Math.ceil(count / rowsPerPage) - 1}
            aria-label="last page"
            size="small"
          >
            <LastPage />
          </IconButton>
        </div>
      )}
      sx={{
        '& .MuiTablePagination-toolbar': {
          flexWrap: 'wrap',
        },
      }}
    />
  );
}

function SearchInput({
  value,
  onChange,
  placeholder = 'Cari...',
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}) {
  return (
    <FormControl sx={{ minWidth: 200, maxWidth: 300 }}>
      <InputBase
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        sx={{
          '& .MuiInputBase-input': {
            padding: '8px 8px 8px 36px',
            fontSize: '14px',
          },
        }}
        startAdornment={
          <Search sx={{ color: theme.palette.text.secondary, fontSize: 20, mr: 1 }} />
        }
      />
    </FormControl>
  );
}

export const DataTable = React.memo(function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  keyExtractor,
  onRowClick,
  selectedRows = [],
  onSelectionChange,
  sortable = true,
  sortColumn,
  sortDirection = 'asc',
  onSort,
  loading = false,
  emptyMessage = 'Tidak ada data',
  page = 0,
  rowsPerPage = 10,
  onPageChange,
  onRowsPerPageChange,
  totalRows,
  searchable = false,
  searchPlaceholder = 'Cari...',
  onSearchChange,
  searchValue = '',
  showRowNumbers = false,
  rowNumberLabel = 'No',
  stickyHeader = true,
  maxHeight,
}: DataTableProps<T>) {
  const [isAllSelected, setIsAllSelected] = React.useState(false);
  const [selectionIndeterminate, setSelectionIndeterminate] = React.useState(false);

  const rowKeys = data.map(keyExtractor);
  const selectedSet = new Set(selectedRows);

  React.useEffect(() => {
    const allSelected = rowKeys.length > 0 && rowKeys.every((key) => selectedSet.has(key));
    const someSelected = rowKeys.some((key) => selectedSet.has(key));
    setIsAllSelected(allSelected);
    setSelectionIndeterminate(someSelected && !allSelected);
  }, [selectedRows, rowKeys]);

  const handleSelectAll = React.useCallback(() => {
    if (isAllSelected) {
      onSelectionChange?.([]);
    } else {
      onSelectionChange?.(rowKeys);
    }
  }, [isAllSelected, rowKeys, onSelectionChange]);

  const handleRowSelect = React.useCallback(
    (key: string) => {
      const newSelection = selectedSet.has(key)
        ? selectedRows.filter((k) => k !== key)
        : [...selectedRows, key];
      onSelectionChange?.(newSelection);
    },
    [selectedRows, selectedSet, onSelectionChange]
  );

  const handleSort = React.useCallback(
    (columnKey: string) => {
      if (!sortable) return;
      if (onSort) {
        const newDirection = sortColumn === columnKey && sortDirection === 'asc' ? 'desc' : 'asc';
        onSort(columnKey, newDirection);
      }
    },
    [sortable, sortColumn, sortDirection, onSort]
  );

  const handlePageChange = React.useCallback(
    (event: unknown, newPage: number) => {
      onPageChange?.(newPage);
    },
    [onPageChange]
  );

  const handleRowsPerPageChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      onRowsPerPageChange?.(parseInt(event.target.value, 10));
    },
    [onRowsPerPageChange]
  );

  if (loading) {
    return (
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Typography color="textSecondary">Memuat data...</Typography>
      </Paper>
    );
  }

  if (data.length === 0) {
    return (
      <Paper sx={{ p: 3, textAlign: 'center' }}>
        <Typography color="textSecondary">{emptyMessage}</Typography>
      </Paper>
    );
  }

  return (
    <Paper sx={{ overflow: 'hidden', borderRadius: theme.shape.borderRadius }}>
      {searchable && (
        <Toolbar sx={{ px: 3, py: 1, borderBottom: `1px solid ${theme.palette.divider}` }}>
          <SearchInput value={searchValue} onChange={onSearchChange ?? (() => {})} placeholder={searchPlaceholder} />
        </Toolbar>
      )}
      <Table
        stickyHeader={stickyHeader}
        sx={{
          '& .MuiTableCell-head': {
            fontWeight: 600,
            fontSize: '13px',
            textTransform: 'uppercase',
            letterSpacing: '0.5px',
            color: theme.palette.text.secondary,
            backgroundColor: theme.palette.background.default,
            borderBottom: `2px solid ${theme.palette.divider}`,
            whiteSpace: 'nowrap',
          },
          '& .MuiTableCell-body': {
            fontSize: '14px',
            borderBottom: `1px solid ${theme.palette.divider}`,
          },
          '& .MuiTableRow-root:hover': {
            backgroundColor: theme.palette.action.hover,
          },
          '& .MuiTableRow-root.Mui-selected': {
            backgroundColor: theme.palette.primary.light + '20',
            '&:hover': {
              backgroundColor: theme.palette.primary.light + '30',
            },
          },
        }}
      >
        <TableHead>
          <TableRow>
            {(showRowNumbers || onSelectionChange) && (
              <TableCell
                padding="checkbox"
                sx={{ width: showRowNumbers && onSelectionChange ? 80 : 56, minWidth: showRowNumbers && onSelectionChange ? 80 : 56 }}
              >
                {onSelectionChange && (
                  <TableSelectCheckbox
                    checked={isAllSelected}
                    indeterminate={selectionIndeterminate}
                    onChange={handleSelectAll}
                  />
                )}
              </TableCell>
            )}
            {showRowNumbers && (
              <TableCell align="center" sx={{ width: 60, minWidth: 60, fontWeight: 600 }}>
                {rowNumberLabel}
              </TableCell>
            )}
            {columns.map((column) => (
              <TableCell
                key={column.key}
                align={column.align}
                style={{ width: column.width, minWidth: column.width }}
                sortDirection={sortable && sortColumn === column.key ? sortDirection : false}
              >
                {column.sortable && sortable ? (
                  <EnhancedTableSortLabel
                    active={sortColumn === column.key}
                    direction={sortDirection}
                    onClick={() => handleSort(column.key)}
                  >
                    {column.header}
                  </EnhancedTableSortLabel>
                ) : (
                  column.header
                )}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {data.map((row, rowIndex) => {
            const rowKey = keyExtractor(row);
            const isSelected = selectedSet.has(rowKey);
            return (
              <TableRow
                key={rowKey}
                hover
                selected={isSelected}
                onClick={(e) => {
                  if (onSelectionChange && e.target instanceof HTMLInputElement) return;
                  if (e.target instanceof HTMLButtonElement) return;
                  if ((e.target as HTMLElement).closest('button')) return;
                  onRowClick?.(row);
                }}
              >
                {(showRowNumbers || onSelectionChange) && (
                  <TableCell padding="checkbox" align="center">
                    {onSelectionChange && (
                      <Checkbox
                        checked={isSelected}
                        onChange={() => handleRowSelect(rowKey)}
                        onClick={(e) => e.stopPropagation()}
                        color="primary"
                        size="small"
                      />
                    )}
                  </TableCell>
                )}
                {showRowNumbers && (
                  <TableCell align="center" sx={{ fontWeight: 500, color: theme.palette.text.secondary }}>
                    {rowIndex + 1 + page * rowsPerPage}
                  </TableCell>
                )}
                {columns.map((column) => (
                  <TableCell
                    key={column.key}
                    align={column.align}
                    sx={{
                      '&:last-child': { borderRight: 'none' },
                    }}
                  >
                    {column.render ? column.render(row, rowIndex) : String(row[column.key] ?? '')}
                  </TableCell>
                ))}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
      {(onPageChange || totalRows !== undefined) && (
        <TablePagination
          count={totalRows ?? data.length}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handlePageChange}
          onRowsPerPageChange={handleRowsPerPageChange}
          rowsPerPageOptions={[10, 25, 50, 100]}
          slotProps={{
            select: {
              inputProps: { 'aria-label': 'baris per halaman' },
              native: true,
            },
          }}
          ActionsComponent={({ className }) => (
            <div className={className} style={{ display: 'flex', gap: 2 }}>
              <IconButton
                onClick={(e) => handlePageChange(e, 0)}
                disabled={page === 0}
                aria-label="halaman pertama"
                size="small"
              >
                <FirstPage />
              </IconButton>
              <IconButton
                onClick={(e) => handlePageChange(e, page - 1)}
                disabled={page === 0}
                aria-label="halaman sebelumnya"
                size="small"
              >
                <ChevronLeft />
              </IconButton>
              <IconButton
                onClick={(e) => handlePageChange(e, page + 1)}
                disabled={page >= Math.ceil((totalRows ?? data.length) / rowsPerPage) - 1}
                aria-label="halaman selanjutnya"
                size="small"
              >
                <ChevronRight />
              </IconButton>
              <IconButton
                onClick={(e) => handlePageChange(e, Math.max(0, Math.ceil((totalRows ?? data.length) / rowsPerPage) - 1))}
                disabled={page >= Math.ceil((totalRows ?? data.length) / rowsPerPage) - 1}
                aria-label="halaman terakhir"
                size="small"
              >
                <LastPage />
              </IconButton>
            </div>
          )}
          labelRowsPerPage="Baris per halaman:"
          labelDisplayedRows={({ from, to, count }) => `${from}–${to} dari ${count !== -1 ? count : to}`}
        />
      )}
    </Paper>
  );
});

DataTable.displayName = 'DataTable';

// Helper components for common cell renderers
export const DataTableRenderers = {
  statusBadge: (status: string) => (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '2px 8px',
        borderRadius: 9999,
        fontSize: '12px',
        fontWeight: 600,
        backgroundColor: STATUS_COLORS[status] ? 'var(--mui-palette-' + STATUS_COLORS[status] + '-light)' : 'var(--mui-palette-grey-200)',
        color: STATUS_COLORS[status] ? 'var(--mui-palette-' + STATUS_COLORS[status] + '-main)' : 'var(--mui-palette-text-secondary)',
        textTransform: 'capitalize',
      }}
    >
      {status}
    </span>
  ),

  gradeBadge: (grade: string) => {
    const colors: Record<string, { bg: string; color: string }> = {
      A: { bg: 'var(--mui-palette-success-light)', color: 'var(--mui-palette-success-main)' },
      AB: { bg: 'var(--mui-palette-success-light)', color: 'var(--mui-palette-success-main)' },
      B: { bg: 'var(--mui-palette-success-light)', color: 'var(--mui-palette-success-main)' },
      BC: { bg: 'var(--mui-palette-success-light)', color: 'var(--mui-palette-success-main)' },
      C: { bg: 'var(--mui-palette-success-light)', color: 'var(--mui-palette-success-main)' },
      D: { bg: 'var(--mui-palette-warning-light)', color: 'var(--mui-palette-warning-main)' },
      E: { bg: 'var(--mui-palette-error-light)', color: 'var(--mui-palette-error-main)' },
    };
    const style = colors[grade] || { bg: 'var(--mui-palette-grey-200)', color: 'var(--mui-palette-text-secondary)' };
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 32,
          height: 24,
          borderRadius: 4,
          fontSize: '12px',
          fontWeight: 700,
          backgroundColor: style.bg,
          color: style.color,
        }}
      >
        {grade}
      </span>
    );
  },

  date: (dateString: string | Date | null | undefined, options?: Intl.DateTimeFormatOptions) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '-';
    return date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      ...options,
    });
  },

  dateTime: (dateString: string | Date | null | undefined) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '-';
    return date.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  },

  currency: (value: number | null | undefined) => {
    if (value === null || value === undefined) return '-';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  },

  number: (value: number | null | undefined, decimals = 0) => {
    if (value === null || value === undefined) return '-';
    return value.toLocaleString('id-ID', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  },

  percentage: (value: number | null | undefined, decimals = 1) => {
    if (value === null || value === undefined) return '-';
    return `${value.toFixed(decimals)}%`;
  },

  actions: (actions: Array<{ label: string; onClick: (row: Record<string, unknown>) => void; variant?: 'primary' | 'secondary' | 'danger'; icon?: React.ReactNode }>) => (
    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
      {actions.map((action, index) => (
        <button
          key={index}
          onClick={(e) => {
            e.stopPropagation();
            // action.onClick will be called with row in parent
          }}
          style={{
            padding: '4px 8px',
            borderRadius: 4,
            border: 'none',
            cursor: 'pointer',
            fontSize: '12px',
            fontWeight: 500,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 4,
            backgroundColor:
              action.variant === 'danger'
                ? 'var(--mui-palette-error-main)'
                : action.variant === 'primary'
                ? 'var(--mui-palette-primary-main)'
                : 'var(--mui-palette-grey-200)',
            color:
              action.variant === 'danger' || action.variant === 'primary'
                ? 'white'
                : 'var(--mui-palette-text-primary)',
          }}
        >
          {action.icon}
          {action.label}
        </button>
      ))}
    </div>
  ),

  avatar: (initials: string, color?: string) => (
    <div
      style={{
        width: 32,
        height: 32,
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '12px',
        fontWeight: 600,
        color: 'white',
        backgroundColor: color || 'var(--mui-palette-primary-main)',
      }}
    >
      {initials}
    </div>
  ),

  chip: (label: string, color: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'info' | 'error' = 'default') => (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        padding: '2px 8px',
        borderRadius: 9999,
        fontSize: '11px',
        fontWeight: 600,
        backgroundColor: `var(--mui-palette-${color}-light)`,
        color: `var(--mui-palette-${color}-main)`,
      }}
    >
      {label}
    </span>
  ),
};

export default DataTable;
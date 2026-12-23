// Shared TypeScript interfaces for ClassMate
// Barrel export for all type definitions

// Re-export enums
export * from './enums';

// Re-export domain types
export * from './domain';

// Re-export API types
export * from './api';

// Legacy UI types (for backward compatibility with existing components)
export type EnrollmentStatus = 'TERDAFTAR' | 'DROP' | 'SELESAI';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'Asisten Dosen' | 'Dosen' | 'Admin';
  avatar?: string;
  initials: string;
}

export interface NavigationItem {
  label: string;
  href: string;
  icon: string; // Material Symbols name
  badge?: string | number;
  children?: NavigationItem[];
}

export interface StatData {
  label: string;
  value: string | number;
  icon: string;
  trend?: {
    value: number;
    label: string;
    isPositive: boolean;
  };
  color: 'primary' | 'secondary' | 'success' | 'warning' | 'info';
}

export interface RecentClass {
  id: string;
  name: string;
  code: string;
  students: number;
  schedule: string;
  status: 'active' | 'pending' | 'completed';
  statusLabel: string;
  actionLabel: string;
  actionHref: string;
}

// Enrollment types for shared reference (legacy)
export interface Enrollment {
  id: string;
  kelasId: string;
  mahasiswaId: string;
  skemaPenilaianVersiId: string; // FK to SkemaPenilaianVersi — locks enrollment to schema version at enrollment time (NOT nullable)
  enrolledAt: Date;
  status: EnrollmentStatus;  // TERDAFTAR | DROP | SELESAI
  finalGrade?: string;       // A, AB, B, BC, C, D, E (nullable)
  finalScore?: number;       // Numeric 0-100 (nullable)
  createdAt: Date;
  updatedAt: Date;
}

export interface ActivityItem {
  id: string;
  type: 'grade' | 'class' | 'student' | 'announcement';
  title: string;
  description: string;
  timestamp: string;
  icon: string;
  color: 'primary' | 'success' | 'warning' | 'info';
}

export interface Semester {
  id: string;
  name: string;
  year: string;
  isActive: boolean;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface PageConfig {
  title: string;
  description?: string;
  breadcrumbs: BreadcrumbItem[];
  actions?: React.ReactNode;
}

export type StatusVariant = 'default' | 'success' | 'warning' | 'info' | 'error';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface TableColumn<T = Record<string, unknown>> {
  key: string;
  header: string;
  sortable?: boolean;
  render?: (row: T, rowIndex: number) => React.ReactNode;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

export interface TableProps<T = Record<string, unknown>> {
  columns: TableColumn<T>[];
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
}

export interface DashboardLayoutProps {
  children: React.ReactNode;
}

export interface PageContainerProps {
  children: React.ReactNode;
  config?: PageConfig;
  className?: string;
}

export interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
  color: StatData['color'];
  trend?: StatData['trend'];
  onClick?: () => void;
}

export interface StatusBadgeProps {
  variant: 'numeric' | 'dot' | 'text';
  value: string | number;
  status: StatusVariant;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
}

export interface PrimaryButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outlined' | 'ghost' | 'destructive';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  fullWidth?: boolean;
}
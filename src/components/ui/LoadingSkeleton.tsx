import * as React from 'react';
import { Skeleton, Box, Grid, Paper, Card, CardContent, Avatar, List, ListItem, ListItemAvatar, ListItemText, Table, TableHead, TableBody, TableRow, TableCell, Chip, LinearProgress, CircularProgress, Divider, Typography } from '@mui/material';
import { theme } from '../../theme/theme';
import { cn } from '../../utils/cn';

// ============================================
// Base Skeleton Components
// ============================================

export interface SkeletonProps {
  variant?: 'text' | 'circular' | 'rectangular' | 'rounded';
  width?: string | number;
  height?: string | number;
  animation?: 'pulse' | 'wave' | false;
  className?: string;
  sx?: React.CSSProperties;
  style?: React.CSSProperties;
}

export function BaseSkeleton({
  variant = 'text',
  width = '100%',
  height,
  animation = 'wave',
  className,
  sx,
  style,
}: SkeletonProps) {
  return (
    <Skeleton
      variant={variant}
      width={width}
      height={height}
      animation={animation}
      className={cn(className)}
      sx={{
        ...sx,
      }}
      style={style}
    />
  );
}

// ============================================
// Layout Skeletons
// ============================================

export interface PageSkeletonProps {
  hasSidebar?: boolean;
  headerHeight?: number;
  contentSections?: number;
  sectionVariant?: 'card' | 'list' | 'table' | 'dashboard' | 'form';
}

export function PageSkeleton({
  hasSidebar = false,
  headerHeight = 64,
  contentSections = 3,
  sectionVariant = 'card',
}: PageSkeletonProps) {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', backgroundColor: theme.palette.background.default }}>
      {hasSidebar && (
        <Box sx={{ width: 260, flexShrink: 0 }}>
          <BaseSkeleton variant="rectangular" width="100%" height={headerHeight} />
          <Box sx={{ p: 2 }}>
            <BaseSkeleton variant="rectangular" width="80%" height={40} />
            <BaseSkeleton variant="rectangular" width="60%" height={32} />
            <Divider sx={{ my: 2 }} />
            {[...Array(5)].map((_, i) => (
              <BaseSkeleton key={i} variant="rectangular" width="100%" height={40} style={{ marginBottom: 8 }} />
            ))}
          </Box>
        </Box>
      )}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {/* Header */}
        <BaseSkeleton variant="rectangular" width="100%" height={headerHeight} />

        {/* Content */}
        <Box sx={{ flex: 1, p: 3, overflow: 'auto' }}>
          <Grid container spacing={3}>
            {[...Array(contentSections)].map((_, i) => {
              const lgSize = sectionVariant === 'dashboard' ? (i === 0 ? 12 : 4) : 6;
              return (
                <Grid key={i} size={{ xs: 12, sm: i === 0 ? 12 : 6, lg: lgSize }}>
                  {renderSectionSkeleton(sectionVariant)}
                </Grid>
              );
            })}
          </Grid>
        </Box>
      </Box>
    </Box>
  );
}

function renderSectionSkeleton(variant: string) {
  switch (variant) {
    case 'card':
      return <CardSkeleton />;
    case 'list':
      return <ListSkeleton />;
    case 'table':
      return <TableSkeleton />;
    case 'dashboard':
      return <DashboardCardSkeleton />;
    case 'form':
      return <FormSkeleton />;
    default:
      return <CardSkeleton />;
  }
}

// ============================================
// Card Skeletons
// ============================================

export interface CardSkeletonProps {
  variant?: 'default' | 'media' | 'action' | 'stats';
  lines?: number;
  showAvatar?: boolean;
  showAction?: boolean;
}

export function CardSkeleton({
  variant = 'default',
  lines = 3,
  showAvatar = false,
  showAction = false,
}: CardSkeletonProps) {
  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {variant === 'media' && (
        <BaseSkeleton variant="rectangular" width="100%" height={180} sx={{ borderRadius: '12px 12px 0 0' }} />
      )}
      <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', p: 3 }}>
        <Box style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 16 }}>
          {showAvatar && <AvatarSkeleton size={48} />}
          <Box style={{ flex: 1 }}>
            <BaseSkeleton variant="text" width="60%" height={24} />
            <BaseSkeleton variant="text" width="40%" height={16} style={{ marginTop: 8 }} />
          </Box>
        </Box>
        <Box style={{ flex: 1 }}>
          {[...Array(lines)].map((_, i) => (
            <BaseSkeleton key={i} variant="text" width={i === lines - 1 ? '70%' : '100%'} height={16} style={{ marginBottom: 8 }} />
          ))}
        </Box>
        {showAction && (
          <Box sx={{ mt: 2, display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
            <BaseSkeleton variant="rectangular" width={100} height={36} />
            <BaseSkeleton variant="rectangular" width={100} height={36} />
          </Box>
        )}
      </CardContent>
    </Card>
  );
}

export interface DashboardCardSkeletonProps {
  hasTrend?: boolean;
}

export function DashboardCardSkeleton({ hasTrend = true }: DashboardCardSkeletonProps) {
  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ p: 3, display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <BaseSkeleton variant="circular" width={40} height={40} />
          <BaseSkeleton variant="text" width="40%" height={20} />
        </Box>
        <BaseSkeleton variant="text" width="80%" height={36} sx={{ fontSize: '2.5rem', fontWeight: 700, marginBottom: 8 }} />
        <BaseSkeleton variant="text" width="60%" height={16} />
        {hasTrend && (
          <Box sx={{ mt: 'auto', display: 'flex', alignItems: 'center', gap: 1 }}>
            <BaseSkeleton variant="circular" width={16} height={16} />
            <BaseSkeleton variant="text" width="80" height={14} />
            <BaseSkeleton variant="text" width="60" height={14} />
          </Box>
        )}
      </CardContent>
    </Card>
  );
}

export interface StatCardSkeletonProps {
  count?: number;
}

export function StatCardSkeleton({ count = 4 }: StatCardSkeletonProps) {
  return (
    <Grid container spacing={3}>
      {[...Array(count)].map((_, i) => (
        <Grid key={i} size={{ xs: 12, sm: 6, md: 3 }}>
          <DashboardCardSkeleton hasTrend={false} />
        </Grid>
      ))}
    </Grid>
  );
}

// ============================================
// List Skeletons
// ============================================

export interface ListSkeletonProps {
  items?: number;
  showAvatar?: boolean;
  lines?: number;
  dense?: boolean;
}

export function ListSkeleton({ items = 5, showAvatar = true, lines = 2, dense = false }: ListSkeletonProps) {
  return (
    <List sx={{ bgcolor: theme.palette.background.paper, borderRadius: theme.shape.borderRadius }}>
      {[...Array(items)].map((_, i) => (
        <ListItem key={i} dense={dense} disableGutters sx={{ px: 2, py: dense ? 1 : 1.5 }}>
          {showAvatar && <ListItemAvatar><AvatarSkeleton size={dense ? 40 : 48} /></ListItemAvatar>}
          <ListItemText>
            <BaseSkeleton variant="text" width="60%" height={dense ? 16 : 20} />
            {[...Array(lines - 1)].map((_, j) => (
              <BaseSkeleton key={j} variant="text" width="40%" height={dense ? 12 : 16} style={{ marginTop: 4 }} />
            ))}
          </ListItemText>
          <BaseSkeleton variant="rectangular" width={80} height={32} />
        </ListItem>
      ))}
    </List>
  );
}

export interface TableSkeletonProps {
  rows?: number;
  columns?: number;
  showHeader?: boolean;
  stickyHeader?: boolean;
}

export function TableSkeleton({ rows = 5, columns = 5, showHeader = true, stickyHeader = false }: TableSkeletonProps) {
  return (
    <Box sx={{ overflow: 'auto' }}>
      <Table stickyHeader={stickyHeader}>
        {showHeader && (
          <TableHead>
            <TableRow>
              {[...Array(columns)].map((_, i) => (
                <TableCell key={i} sx={{ py: 2 }}>
                  <BaseSkeleton variant="text" width="80%" height={16} />
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
        )}
        <TableBody>
          {[...Array(rows)].map((_, i) => (
            <TableRow key={i} hover>
              {[...Array(columns)].map((_, j) => (
                <TableCell key={j} sx={{ py: 2 }}>
                  <BaseSkeleton variant="text" width={j === 0 ? '100%' : '60%'} height={16} />
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
}

// ============================================
// Form Skeletons
// ============================================

export interface FormSkeletonProps {
  fields?: number;
  columns?: 1 | 2 | 3;
  showActions?: boolean;
}

export function FormSkeleton({ fields = 6, columns = 2, showActions = true }: FormSkeletonProps) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Grid container spacing={2}>
        {[...Array(fields)].map((_, i) => (
          <Grid key={i} size={{ xs: 12, sm: columns === 1 ? 12 : columns === 2 ? 6 : 4 }}>
            <FieldSkeleton />
          </Grid>
        ))}
      </Grid>
      {showActions && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 2, pt: 2, borderTop: `1px solid ${theme.palette.divider}` }}>
          <BaseSkeleton variant="rectangular" width={100} height={40} />
          <BaseSkeleton variant="rectangular" width={120} height={40} />
        </Box>
      )}
    </Box>
  );
}

export function FieldSkeleton({ label = true, input = true, helperText = false }: { label?: boolean; input?: boolean; helperText?: boolean } = {}) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
      {label && <BaseSkeleton variant="text" width="40%" height={16} />}
      {input && <BaseSkeleton variant="rectangular" width="100%" height={40} sx={{ borderRadius: theme.shape.borderRadius }} />}
      {helperText && <BaseSkeleton variant="text" width="60%" height={12} />}
    </Box>
  );
}

// ============================================
// Component-Specific Skeletons
// ============================================

export interface AvatarSkeletonProps {
  size?: number | 'small' | 'medium' | 'large';
  variant?: 'circular' | 'rounded' | 'rectangular';
}

export function AvatarSkeleton({ size = 'medium', variant = 'circular' }: AvatarSkeletonProps) {
  const sizeMap = { small: 32, medium: 40, large: 64 };
  const dimension = typeof size === 'number' ? size : sizeMap[size];

  return (
    <Skeleton
      variant={variant}
      width={dimension}
      height={dimension}
      animation="wave"
      sx={{ borderRadius: variant === 'circular' ? '50%' : variant === 'rounded' ? theme.shape.borderRadius : 0 }}
    />
  );
}

export interface ChipSkeletonProps {
  size?: 'small' | 'medium';
  variant?: 'filled' | 'outlined';
}

export function ChipSkeleton({ size = 'medium', variant = 'filled' }: ChipSkeletonProps) {
  const height = size === 'small' ? 24 : 32;
  return (
    <Skeleton
      variant="rounded"
      width={100}
      height={height}
      animation="wave"
      sx={{ borderRadius: height / 2 }}
    />
  );
}

export interface ButtonSkeletonProps {
  size?: 'small' | 'medium' | 'large';
  variant?: 'contained' | 'outlined' | 'text';
  fullWidth?: boolean;
}

export function ButtonSkeleton({ size = 'medium', variant = 'contained', fullWidth = false }: ButtonSkeletonProps) {
  const heightMap = { small: 30, medium: 40, large: 48 };
  return (
    <Skeleton
      variant="rounded"
      width={fullWidth ? '100%' : 120}
      height={heightMap[size]}
      animation="wave"
      sx={{ borderRadius: theme.shape.borderRadius }}
    />
  );
}

export interface InputSkeletonProps {
  size?: 'small' | 'medium';
  multiline?: boolean;
  rows?: number;
}

export function InputSkeleton({ size = 'medium', multiline = false, rows = 3 }: InputSkeletonProps) {
  const height = size === 'small' ? 36 : 40;
  return (
    <Skeleton
      variant="rectangular"
      width="100%"
      height={multiline ? height * rows : height}
      animation="wave"
      sx={{ borderRadius: theme.shape.borderRadius }}
    />
  );
}

export interface SelectSkeletonProps {
  size?: 'small' | 'medium';
}

export function SelectSkeleton({ size = 'medium' }: SelectSkeletonProps) {
  const height = size === 'small' ? 36 : 40;
  return (
    <Skeleton
      variant="rectangular"
      width="100%"
      height={height}
      animation="wave"
      sx={{ borderRadius: theme.shape.borderRadius }}
    />
  );
}

export interface ProgressSkeletonProps {
  variant?: 'linear' | 'circular' | 'determinate' | 'indeterminate';
  size?: number;
  width?: string | number;
}

export function ProgressSkeleton({ variant = 'linear', size = 40, width = '100%' }: ProgressSkeletonProps) {
  if (variant === 'circular') {
    return <Skeleton variant="circular" width={size} height={size} animation="wave" />;
  }
  return <Skeleton variant="rectangular" width={width} height={6} animation="wave" sx={{ borderRadius: 3 }} />;
}

// ============================================
// Complex Layout Skeletons
// ============================================

export interface DataTableSkeletonProps {
  rows?: number;
  columns?: number;
  showPagination?: boolean;
  showSearch?: boolean;
  showToolbar?: boolean;
}

export function DataTableSkeleton({ rows = 5, columns = 6, showPagination = true, showSearch = false, showToolbar = false }: DataTableSkeletonProps) {
  return (
    <Paper sx={{ borderRadius: theme.shape.borderRadius, overflow: 'hidden' }}>
      {showSearch && (
        <Box sx={{ p: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
          <BaseSkeleton variant="rectangular" width={300} height={40} />
        </Box>
      )}
      {showToolbar && (
        <Box sx={{ p: 2, borderBottom: `1px solid ${theme.palette.divider}`, display: 'flex', justifyContent: 'space-between' }}>
          <BaseSkeleton variant="text" width="30%" height={24} />
          <Box sx={{ display: 'flex', gap: 2 }}>
            <BaseSkeleton variant="rectangular" width={120} height={40} />
            <BaseSkeleton variant="rectangular" width={100} height={40} />
          </Box>
        </Box>
      )}
      <TableSkeleton rows={rows} columns={columns} showHeader={true} />
      {showPagination && (
        <Box sx={{ p: 2, borderTop: `1px solid ${theme.palette.divider}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
          <BaseSkeleton variant="text" width="200" height={16} />
          <Box sx={{ display: 'flex', gap: 1 }}>
            <BaseSkeleton variant="rectangular" width={36} height={36} />
            <BaseSkeleton variant="rectangular" width={36} height={36} />
            <BaseSkeleton variant="rectangular" width={36} height={36} />
            <BaseSkeleton variant="rectangular" width={36} height={36} />
            <BaseSkeleton variant="rectangular" width={36} height={36} />
          </Box>
        </Box>
      )}
    </Paper>
  );
}

export interface FormModalSkeletonProps {
  sections?: number;
  fieldsPerSection?: number;
}

export function FormModalSkeleton({ sections = 2, fieldsPerSection = 4 }: FormModalSkeletonProps) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 400 }}>
      {/* Header */}
      <Box sx={{ p: 3, borderBottom: `1px solid ${theme.palette.divider}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <BaseSkeleton variant="text" width="40%" height={28} />
          <BaseSkeleton variant="text" width="60%" height={16} style={{ marginTop: 4 }} />
        </Box>
        <BaseSkeleton variant="circular" width={40} height={40} />
      </Box>

      {/* Content */}
      <Box sx={{ p: 3, flex: 1, overflow: 'auto' }}>
        {[...Array(sections)].map((_, sectionIndex) => (
          <Box key={sectionIndex} sx={{ marginBottom: 32 }}>
            <BaseSkeleton variant="text" width="30%" height={20} style={{ marginBottom: 16 }} />
            <Grid container spacing={2}>
              {[...Array(fieldsPerSection)].map((_, fieldIndex) => (
                <Grid key={fieldIndex} size={{ xs: 12, sm: 6 }}>
                  <FieldSkeleton />
                </Grid>
              ))}
            </Grid>
          </Box>
        ))}
      </Box>

      {/* Footer */}
      <Box sx={{ p: 3, borderTop: `1px solid ${theme.palette.divider}`, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
        <BaseSkeleton variant="rectangular" width={100} height={40} />
        <BaseSkeleton variant="rectangular" width={120} height={40} />
      </Box>
    </Box>
  );
}

export interface DetailViewSkeletonProps {
  hasHeader?: boolean;
  hasTabs?: boolean;
  tabCount?: number;
  contentSections?: number;
}

export function DetailViewSkeleton({ hasHeader = true, hasTabs = true, tabCount = 3, contentSections = 3 }: DetailViewSkeletonProps) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {hasHeader && (
        <Paper sx={{ p: 3, borderRadius: theme.shape.borderRadius }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 3 }}>
              <AvatarSkeleton size={64} />
              <Box>
                <BaseSkeleton variant="text" width="50%" height={32} />
                <BaseSkeleton variant="text" width="30%" height={20} style={{ marginTop: 4 }} />
                <BaseSkeleton variant="text" width="40%" height={16} style={{ marginTop: 8 }} />
              </Box>
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <BaseSkeleton variant="rectangular" width={100} height={40} />
              <BaseSkeleton variant="rectangular" width={120} height={40} />
            </Box>
          </Box>
        </Paper>
      )}

      {hasTabs && (
        <Paper sx={{ p: 0, borderRadius: theme.shape.borderRadius, overflow: 'hidden' }}>
          <Box sx={{ borderBottom: `1px solid ${theme.palette.divider}`, display: 'flex' }}>
            {[...Array(tabCount)].map((_, i) => (
              <Box key={i} sx={{ px: 3, py: 2, cursor: 'pointer' }}>
                <BaseSkeleton variant="text" width="80%" height={20} />
              </Box>
            ))}
          </Box>
          <Box sx={{ p: 3 }}>
            {[...Array(contentSections)].map((_, i) => (
              <CardSkeleton key={i} lines={4} />
            ))}
          </Box>
        </Paper>
      )}
    </Box>
  );
}

export interface DashboardSkeletonProps {
  statCards?: number;
  charts?: number;
  tables?: number;
  lists?: number;
}

export function DashboardSkeleton({ statCards = 4, charts = 2, tables = 1, lists = 1 }: DashboardSkeletonProps) {
  return (
    <Box sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Stat Cards */}
      <StatCardSkeleton count={statCards} />

      {/* Charts */}
      <Grid container spacing={3}>
        {[...Array(charts)].map((_, i) => (
          <Grid key={i} size={{ xs: 12, sm: 6 }}>
            <Card sx={{ height: 300 }}>
              <CardContent sx={{ p: 3, display: 'flex', flexDirection: 'column' }}>
                <BaseSkeleton variant="text" width="30%" height={20} style={{ marginBottom: 24 }} />
                <BaseSkeleton variant="rectangular" width="100%" height="100%" />
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Tables */}
      <Grid container spacing={3}>
        {[...Array(tables)].map((_, i) => (
          <Grid key={i} size={{ xs: 12 }}>
            <DataTableSkeleton rows={5} columns={6} showPagination={true} />
          </Grid>
        ))}
      </Grid>

      {/* Lists */}
      <Grid container spacing={3}>
        {[...Array(lists)].map((_, i) => (
          <Grid key={i} size={{ xs: 12, sm: 6 }}>
            <ListSkeleton items={5} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

// ============================================
// Loading Overlay / Spinner
// ============================================

export interface LoadingOverlayProps {
  open: boolean;
  message?: string;
  variant?: 'linear' | 'circular';
  size?: 'small' | 'medium' | 'large';
  fullScreen?: boolean;
  backdrop?: boolean;
}

export function LoadingOverlay({ open, message = 'Memuat...', variant = 'circular', size = 'medium', fullScreen = true, backdrop = true }: LoadingOverlayProps) {
  if (!open) return null;

  const sizeMap = { small: 24, medium: 40, large: 56 };
  const diameter = sizeMap[size];

  return (
    <Box
      sx={{
        position: fullScreen ? 'fixed' : 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: backdrop ? 'rgba(0, 0, 0, 0.3)' : 'transparent',
        backdropFilter: backdrop ? 'blur(2px)' : 'none',
        zIndex: fullScreen ? 1300 : 10,
        flexDirection: 'column',
        gap: 2,
      }}
    >
      {variant === 'circular' ? (
        <CircularProgress size={diameter} thickness={4} color="primary" />
      ) : (
        <LinearProgress variant="indeterminate" sx={{ width: 200 }} />
      )}
      {message && (
        <Typography variant="body2" color="textSecondary" sx={{ textAlign: 'center' }}>
          {message}
        </Typography>
      )}
    </Box>
  );
}

export interface InlineLoadingProps {
  loading: boolean;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  minHeight?: number;
}

export function InlineLoading({ loading, children, fallback, minHeight = 100 }: InlineLoadingProps) {
  if (!loading) return <>{children}</>;

  return (
    <Box sx={{ minHeight, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {fallback || <CircularProgress size={32} color="primary" />}
    </Box>
  );
}

// ============================================
// Skeleton Group / Composition Helpers
// ============================================

export interface SkeletonGroupProps {
  children: React.ReactNode;
  count?: number;
  spacing?: number;
  direction?: 'row' | 'column';
}

export function SkeletonGroup({ children, count = 1, spacing = 2, direction = 'column' }: SkeletonGroupProps) {
  return (
    <Box sx={{ display: 'flex', flexDirection: direction, gap: spacing }}>
      {[...Array(count)].map((_, i) => (
        <Box key={i}>{children}</Box>
      ))}
    </Box>
  );
}

// Export all as default namespace
const LoadingSkeleton = {
  Base: BaseSkeleton,
  Page: PageSkeleton,
  Card: CardSkeleton,
  DashboardCard: DashboardCardSkeleton,
  StatCard: StatCardSkeleton,
  List: ListSkeleton,
  Table: TableSkeleton,
  Form: FormSkeleton,
  Field: FieldSkeleton,
  Avatar: AvatarSkeleton,
  Chip: ChipSkeleton,
  Button: ButtonSkeleton,
  Input: InputSkeleton,
  Select: SelectSkeleton,
  Progress: ProgressSkeleton,
  DataTable: DataTableSkeleton,
  FormModal: FormModalSkeleton,
  DetailView: DetailViewSkeleton,
  Dashboard: DashboardSkeleton,
  Overlay: LoadingOverlay,
  Inline: InlineLoading,
  Group: SkeletonGroup,
};

export default LoadingSkeleton;
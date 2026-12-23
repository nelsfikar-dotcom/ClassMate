// General utility functions

import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';

/**
 * Merge class names with Tailwind CSS conflict resolution
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Format date to Indonesian locale
 */
export function formatDate(date: Date | string, pattern: string = 'dd MMMM yyyy'): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, pattern, { locale: id });
}

/**
 * Format date time to Indonesian locale
 */
export function formatDateTime(date: Date | string, pattern: string = 'dd MMMM yyyy HH:mm'): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, pattern, { locale: id });
}

/**
 * Format time only (HH:mm)
 */
export function formatTime(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'HH:mm', { locale: id });
}

/**
 * Format relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return formatDistanceToNow(d, { addSuffix: true, locale: id });
}

/**
 * Generate initials from name
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

/**
 * Format number with thousand separators (Indonesian locale)
 */
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('id-ID').format(num);
}

/**
 * Format currency (IDR)
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Calculate percentage
 */
export function calculatePercentage(value: number, total: number): number {
  if (total === 0) return 0;
  return Math.round((value / total) * 100);
}

/**
 * Generate random ID (for client-side temporary IDs)
 */
export function generateId(prefix: string = ''): string {
  return `${prefix}${Math.random().toString(36).substring(2, 10)}`;
}

/**
 * Deep clone object
 */
export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

/**
 * Check if object is empty
 */
export function isEmpty(obj: Record<string, unknown>): boolean {
  return Object.keys(obj).length === 0;
}

/**
 * Sleep utility for async operations
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * Get status color for badge variants
 */
export function getStatusColor(status: string): 'default' | 'success' | 'warning' | 'info' | 'error' {
  const statusMap: Record<string, 'default' | 'success' | 'warning' | 'info' | 'error'> = {
    // Semester status
    PERENCANAAN: 'info',
    AKTIF: 'success',
    SELESAI: 'default',
    ARSIP: 'default',
    // Kelas status
    PERSIAPAN: 'info',
    AKADEMIK: 'success',
    // Enrollment status
    TERDAFTAR: 'info',
    DROP: 'warning',
    // Skema status
    DRAFT: 'warning',
    PUBLISHED: 'success',
    // Grade status
    LULUS: 'success',
    TIDAK_LULUS: 'error',
    // Ownership
    PEMILIK: 'success',
    ASISTEN: 'info',
  };
  return statusMap[status] || 'default';
}

/**
 * Get status label for display
 */
export function getStatusLabel(status: string): string {
  const labelMap: Record<string, string> = {
    PERENCANAAN: 'Perencanaan',
    AKTIF: 'Aktif',
    SELESAI: 'Selesai',
    ARSIP: 'Arsip',
    PERSIAPAN: 'Persiapan',
    AKADEMIK: 'Akademik',
    TERDAFTAR: 'Terdaftar',
    DROP: 'Drop',
    DRAFT: 'Draft',
    PUBLISHED: 'Dipublikasikan',
    LULUS: 'Lulus',
    TIDAK_LULUS: 'Tidak Lulus',
    PEMILIK: 'Pemilik',
    ASISTEN: 'Asisten',
    ADMIN: 'Admin',
    DOSEN: 'Dosen',
    ASISTEN_DOSEN: 'Asisten Dosen',
  };
  return labelMap[status] || status;
}

/**
 * Parse query string to object
 */
export function parseQueryString(queryString: string): Record<string, string> {
  const params = new URLSearchParams(queryString);
  const result: Record<string, string> = {};
  params.forEach((value, key) => {
    result[key] = value;
  });
  return result;
}

/**
 * Build query string from object
 */
export function buildQueryString(params: Record<string, unknown>): string {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, String(value));
    }
  });
  return searchParams.toString();
}

/**
 * Validate email format
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate Indonesian phone number
 */
export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^(\+62|62|0)8[1-9][0-9]{7,9}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
}

/**
 * Format NIM (Nomor Induk Mahasiswa) - basic formatting
 */
export function formatNIM(nim: string): string {
  // Basic format: typically 8-15 digits
  return nim.replace(/\D/g, '');
}

/**
 * Get academic year from date
 */
export function getAcademicYear(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = date.getMonth() + 1; // 1-12
  // Academic year typically starts in August (month 8)
  if (month >= 8) {
    return `${year}/${year + 1}`;
  }
  return `${year - 1}/${year}`;
}

/**
 * Check if date is in the past
 */
export function isPast(date: Date | string): boolean {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return d < new Date();
}

/**
 * Check if date is in the future
 */
export function isFuture(date: Date | string): boolean {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return d > new Date();
}

/**
 * Get days between two dates
 */
export function daysBetween(start: Date | string, end: Date | string): number {
  const startDate = typeof start === 'string' ? parseISO(start) : start;
  const endDate = typeof end === 'string' ? parseISO(end) : end;
  const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}
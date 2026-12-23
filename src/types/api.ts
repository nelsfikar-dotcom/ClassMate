// API request/response types
// Based on architecture v2.6 §7.2 Standard Response Format

import { PaginationMetaSchema as ValidationsPaginationMetaSchema } from '../lib/validations';
import { z } from 'zod';

// ============================================
// Standard Response Types
// ============================================

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;

// ============================================
// Common Error Codes (from architecture §7.2)
// ============================================

export enum ApiErrorCode {
  UNAUTHENTICATED = 'UNAUTHENTICATED',
  FORBIDDEN = 'FORBIDDEN',
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  NOT_FOUND = 'NOT_FOUND',
  CONFLICT = 'CONFLICT',
  CAPACITY_EXCEEDED = 'CAPACITY_EXCEEDED',
  WEIGHT_INVALID = 'WEIGHT_INVALID',
  INVALID_STATUS_TRANSITION = 'INVALID_STATUS_TRANSITION',
  GRADE_POLICY_NOT_FOUND = 'GRADE_POLICY_NOT_FOUND',
  CROSS_CLASS_VIOLATION = 'CROSS_CLASS_VIOLATION',
  SCHEMA_NOT_DRAFT = 'SCHEMA_NOT_DRAFT',
  SCHEMA_ALREADY_PUBLISHED = 'SCHEMA_ALREADY_PUBLISHED',
  SCHEMA_VERSION_CONFLICT = 'SCHEMA_VERSION_CONFLICT',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
}

// ============================================
// Pagination & Filter Types
// ============================================

export interface ListQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface SemesterListQueryParams extends ListQueryParams {
  status?: string;
}

export interface MataKuliahListQueryParams extends ListQueryParams {}

export interface KelasListQueryParams extends ListQueryParams {
  semesterId?: string;
  mataKuliahId?: string;
  status?: string;
}

export interface MahasiswaListQueryParams extends ListQueryParams {
  angkatan?: string;
  programStudi?: string;
}

export interface EnrollmentListQueryParams extends ListQueryParams {
  kelasId?: string;
  mahasiswaId?: string;
  status?: string;
}

export interface GradePolicyListQueryParams extends ListQueryParams {}

// ============================================
// Request Body Types (mirror validations.ts)
// ============================================

export interface SemesterCreateRequest {
  name: string;
  year: string; // YYYY/YYYY
  startDate: string; // ISO datetime
  endDate: string; // ISO datetime
  isActive?: boolean;
}

export interface SemesterUpdateRequest {
  name?: string;
  year?: string;
  startDate?: string;
  endDate?: string;
  isActive?: boolean;
}

export interface MataKuliahCreateRequest {
  code: string;
  name: string;
  sks: number;
  description?: string;
}

export interface MataKuliahUpdateRequest {
  code?: string;
  name?: string;
  sks?: number;
  description?: string;
}

export interface SkemaPenilaianCreateRequest {
  mataKuliahId: string;
  version: number;
  name: string;
  description?: string;
}

export interface SkemaPenilaianUpdateRequest {
  name?: string;
  description?: string;
}

export interface KomponenNilaiCreateRequest {
  skemaPenilaianVersiId: string;
  code: string;
  name: string;
  bobot: number;
  maxScore: number;
  description?: string;
  order?: number;
}

export interface KomponenNilaiUpdateRequest {
  code?: string;
  name?: string;
  bobot?: number;
  maxScore?: number;
  description?: string;
  order?: number;
}

export interface KelasCreateRequest {
  semesterId: string;
  mataKuliahId: string;
  skemaPenilaianVersiId: string;
  name: string;
  code: string;
  capacity?: number;
  status?: string;
}

export interface KelasUpdateRequest {
  semesterId?: string;
  mataKuliahId?: string;
  skemaPenilaianVersiId?: string;
  name?: string;
  code?: string;
  capacity?: number;
  status?: string;
}

export interface JadwalKelasCreateRequest {
  kelasId: string;
  day: string;
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  room: string;
}

export interface JadwalKelasUpdateRequest {
  day?: string;
  startTime?: string;
  endTime?: string;
  room?: string;
}

export interface MahasiswaCreateRequest {
  nim: string;
  name: string;
  email: string;
  phone?: string;
  angkatan: string;
  programStudi: string;
}

export interface MahasiswaUpdateRequest {
  nim?: string;
  name?: string;
  email?: string;
  phone?: string;
  angkatan?: string;
  programStudi?: string;
}

export interface EnrollmentCreateRequest {
  kelasId: string;
  mahasiswaId: string;
  skemaPenilaianVersiId: string;
}

export interface EnrollmentBulkCreateRequest {
  kelasId: string;
  mahasiswaIds: string[];
  skemaPenilaianVersiId: string;
}

export interface EnrollmentUpdateRequest {
  status: string;
}

export interface UserProfileUpdateRequest {
  name?: string;
  avatar?: string | null;
}

export interface UserPreferencesRequest {
  theme?: 'light' | 'dark' | 'system';
  language?: 'id' | 'en';
  notifications?: boolean;
}

export interface OwnershipCreateRequest {
  kelasId: string;
  userId: string;
  role: string;
}

export interface GradeScaleItemRequest {
  letter: string;
  minScore: number;
  maxScore: number;
  pass: boolean;
}

export interface GradePolicyCreateRequest {
  name: string;
  isDefault?: boolean;
  institutionId?: string;
  scale: GradeScaleItemRequest[];
}

export interface GradePolicyUpdateRequest {
  name?: string;
  isDefault?: boolean;
  institutionId?: string | null;
  scale?: GradeScaleItemRequest[];
}

// ============================================
// Response Data Types (what API returns)
// ============================================

export interface SemesterResponse {
  id: string;
  name: string;
  year: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  status: string;
  gradePolicyId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface MataKuliahResponse {
  id: string;
  code: string;
  name: string;
  sks: number;
  description: string | null;
  gradePolicyId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SkemaPenilaianResponse {
  id: string;
  mataKuliahId: string;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  versions: SkemaPenilaianVersiResponse[];
}

export interface SkemaPenilaianVersiResponse {
  id: string;
  skemaPenilaianId: string;
  version: number;
  name: string;
  description: string | null;
  status: string;
  totalBobot: number;
  migrationWindow: boolean;
  createdAt: string;
  updatedAt: string;
  components: KomponenNilaiResponse[];
}

export interface KomponenNilaiResponse {
  id: string;
  skemaPenilaianVersiId: string;
  code: string;
  name: string;
  bobot: number;
  maxScore: number;
  description: string | null;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface KelasResponse {
  id: string;
  semesterId: string;
  mataKuliahId: string;
  skemaPenilaianVersiId: string;
  name: string;
  code: string;
  capacity: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  semester?: SemesterResponse;
  mataKuliah?: MataKuliahResponse;
  skemaPenilaianVersi?: SkemaPenilaianVersiResponse;
  enrollments?: EnrollmentResponse[];
  jadwal?: JadwalKelasResponse[];
  ownerships?: OwnershipResponse[];
}

export interface JadwalKelasResponse {
  id: string;
  kelasId: string;
  day: string;
  startTime: string;
  endTime: string;
  room: string;
  createdAt: string;
  updatedAt: string;
}

export interface MahasiswaResponse {
  id: string;
  nim: string;
  name: string;
  email: string;
  phone: string | null;
  angkatan: string;
  programStudi: string;
  createdAt: string;
  updatedAt: string;
}

export interface EnrollmentResponse {
  id: string;
  kelasId: string;
  mahasiswaId: string;
  skemaPenilaianVersiId: string;
  status: string;
  finalGrade: string | null;
  finalScore: number | null;
  createdAt: string;
  updatedAt: string;
  kelas?: KelasResponse;
  mahasiswa?: MahasiswaResponse;
}

export interface UserResponse {
  id: string;
  email: string;
  name: string;
  role: string;
  initials: string;
  avatar: string | null;
  preferences: UserPreferencesResponse;
  createdAt: string;
  updatedAt: string;
}

export interface UserPreferencesResponse {
  theme: 'light' | 'dark' | 'system';
  language: 'id' | 'en';
  notifications: boolean;
  [key: string]: unknown;
}

export interface OwnershipResponse {
  id: string;
  kelasId: string;
  userId: string;
  role: string;
  createdAt: string;
  updatedAt: string;
  user?: UserResponse;
}

export interface GradePolicyResponse {
  id: string;
  name: string;
  isDefault: boolean;
  institutionId: string | null;
  createdAt: string;
  updatedAt: string;
  scale: GradeScaleItemResponse[];
}

export interface GradeScaleItemResponse {
  id: string;
  gradePolicyId: string;
  letter: string;
  minScore: number;
  maxScore: number;
  pass: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStatsResponse {
  totalSemesters: number;
  activeSemester: SemesterResponse | null;
  totalMataKuliah: number;
  totalKelas: number;
  totalMahasiswa: number;
  totalEnrollments: number;
  kelasByStatus: Record<string, number>;
  enrollmentsByStatus: Record<string, number>;
}

// ============================================
// Type Guards
// ============================================

export function isApiSuccess<T>(response: ApiResponse<T>): response is ApiSuccessResponse<T> {
  return response.success === true;
}

export function isApiError(response: ApiResponse<unknown>): response is ApiErrorResponse {
  return response.success === false;
}

// ============================================
// Zod Schemas for Runtime Validation
// ============================================

export const PaginationMetaSchema = ValidationsPaginationMetaSchema; // Re-export from validations

export const ApiErrorSchema = z.object({
  code: z.string(),
  message: z.string(),
  details: z.unknown().optional(),
});

export const ApiSuccessResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.literal(true),
    data: dataSchema,
    meta: PaginationMetaSchema.optional(),
  });

export const ApiResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.union([ApiSuccessResponseSchema(dataSchema), z.object({ success: z.literal(false), error: ApiErrorSchema })]);
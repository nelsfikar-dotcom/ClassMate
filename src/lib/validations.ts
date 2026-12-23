import { z } from 'zod';

// ============================================
// Enums (mirror Prisma enums)
// ============================================

export const UserRoleSchema = z.enum(['ADMIN', 'DOSEN', 'ASISTEN_DOSEN']);

export const SemesterStatusSchema = z.enum(['PERENCANAAN', 'AKTIF', 'SELESAI', 'ARSIP']);

export const SemesterQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  status: SemesterStatusSchema.optional(),
});

export const KelasStatusSchema = z.enum(['PERSIAPAN', 'AKADEMIK', 'SELESAI', 'ARSIP']);

export const EnrollmentStatusSchema = z.enum(['TERDAFTAR', 'DROP', 'SELESAI']);

export const SkemaPenilaianStatusSchema = z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']);

export const OwnershipRoleSchema = z.enum(['PEMILIK', 'ASISTEN']);

export const HariSchema = z.enum(['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU']);

export const GradeLetterSchema = z.enum(['A', 'AB', 'B', 'BC', 'C', 'D', 'E']);

// ============================================
// Common Schemas
// ============================================

export const UUIDSchema = z.string().uuid();

export const PaginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  search: z.string().optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

export const TimeStringSchema = z.string().regex(/^([01][0-9]|2[0-3]):[0-5][0-9]$/, {
  message: 'Time must be in HH:mm format (24-hour)',
});

// ============================================
// Semester Akademik Schemas
// ============================================

export const SemesterCreateSchema = z.object({
  name: z.string().min(1).max(100),
  year: z.string().regex(/^\d{4}\/\d{4}$/, { message: 'Year must be in format YYYY/YYYY' }),
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  isActive: z.boolean().default(false),
});

export const SemesterUpdateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  year: z.string().regex(/^\d{4}\/\d{4}$/).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  isActive: z.boolean().optional(),
});

export const SemesterActivateSchema = z.object({
  id: UUIDSchema,
});

// ============================================
// Mata Kuliah Schemas
// ============================================

export const MataKuliahCreateSchema = z.object({
  code: z.string().min(1).max(20),
  name: z.string().min(1).max(200),
  sks: z.number().int().positive().max(6),
  description: z.string().optional(),
});

export const MataKuliahUpdateSchema = z.object({
  code: z.string().min(1).max(20).optional(),
  name: z.string().min(1).max(200).optional(),
  sks: z.number().int().positive().max(6).optional(),
  description: z.string().optional(),
});

export const MataKuliahQuerySchema = PaginationSchema.extend({
  search: z.string().optional(),
});

// ============================================
// Skema Penilaian Schemas
// ============================================

export const SkemaPenilaianCreateSchema = z.object({
  mataKuliahId: UUIDSchema,
  version: z.number().int().positive(),
  name: z.string().min(1).max(200),
  description: z.string().optional(),
});

export const SkemaPenilaianUpdateSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  description: z.string().optional(),
});

export const SkemaPenilaianPublishSchema = z.object({
  id: UUIDSchema,
});

export const SkemaPenilaianArchiveSchema = z.object({
  id: UUIDSchema,
});

export const SkemaPenilaianNewVersionSchema = z.object({
  id: UUIDSchema,
  version: z.number().int().positive(),
  name: z.string().min(1).max(200),
  description: z.string().optional(),
});

// ============================================
// Komponen Nilai Schemas
// ============================================

export const KomponenNilaiCreateSchema = z.object({
  skemaPenilaianVersiId: UUIDSchema,
  code: z.string().min(1).max(20),
  name: z.string().min(1).max(200),
  bobot: z.number().int().positive().max(100),
  maxScore: z.number().int().positive().max(100),
  description: z.string().optional(),
  order: z.number().int().nonnegative().default(0),
});

export const KomponenNilaiUpdateSchema = z.object({
  code: z.string().min(1).max(20).optional(),
  name: z.string().min(1).max(200).optional(),
  bobot: z.number().int().positive().max(100).optional(),
  maxScore: z.number().int().positive().max(100).optional(),
  description: z.string().optional(),
  order: z.number().int().nonnegative().optional(),
});

// ============================================
// Kelas Schemas
// ============================================

export const KelasCreateSchema = z.object({
  semesterId: UUIDSchema,
  mataKuliahId: UUIDSchema,
  skemaPenilaianVersiId: UUIDSchema,
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(20),
  capacity: z.number().int().positive().max(200).default(40),
  status: KelasStatusSchema.default('PERSIAPAN'),
});

export const KelasUpdateSchema = z.object({
  semesterId: UUIDSchema.optional(),
  mataKuliahId: UUIDSchema.optional(),
  skemaPenilaianVersiId: UUIDSchema.optional(),
  name: z.string().min(1).max(100).optional(),
  code: z.string().min(1).max(20).optional(),
  capacity: z.number().int().positive().max(200).optional(),
  status: KelasStatusSchema.optional(),
});

export const KelasQuerySchema = PaginationSchema.extend({
  semesterId: UUIDSchema.optional(),
  mataKuliahId: UUIDSchema.optional(),
  status: KelasStatusSchema.optional(),
  search: z.string().optional(),
});

export const KelasArchiveSchema = z.object({
  id: UUIDSchema,
});

// ============================================
// Jadwal Kelas Schemas
// ============================================

export const JadwalKelasCreateSchema = z.object({
  kelasId: UUIDSchema,
  day: HariSchema,
  startTime: TimeStringSchema,
  endTime: TimeStringSchema,
  room: z.string().min(1).max(50),
}).refine((data) => data.startTime < data.endTime, {
  message: 'startTime must be before endTime',
  path: ['endTime'],
});

export const JadwalKelasUpdateSchema = z.object({
  day: HariSchema.optional(),
  startTime: TimeStringSchema.optional(),
  endTime: TimeStringSchema.optional(),
  room: z.string().min(1).max(50).optional(),
}).refine((data) => {
  if (data.startTime && data.endTime) {
    return data.startTime < data.endTime;
  }
  return true;
}, {
  message: 'startTime must be before endTime',
  path: ['endTime'],
});

// ============================================
// Mahasiswa Schemas
// ============================================

export const MahasiswaCreateSchema = z.object({
  nim: z.string().min(1).max(20),
  name: z.string().min(1).max(200),
  email: z.string().email(),
  phone: z.string().max(20).optional(),
  angkatan: z.string().regex(/^\d{4}$/, { message: 'Angkatan must be 4 digits' }),
  programStudi: z.string().min(1).max(100),
});

export const MahasiswaUpdateSchema = z.object({
  nim: z.string().min(1).max(20).optional(),
  name: z.string().min(1).max(200).optional(),
  email: z.string().email().optional(),
  phone: z.string().max(20).optional(),
  angkatan: z.string().regex(/^\d{4}$/).optional(),
  programStudi: z.string().min(1).max(100).optional(),
});

export const MahasiswaQuerySchema = PaginationSchema.extend({
  search: z.string().optional(),
  angkatan: z.string().optional(),
  programStudi: z.string().optional(),
});

// ============================================
// Enrollment Schemas
// ============================================

export const EnrollmentCreateSchema = z.object({
  kelasId: UUIDSchema,
  mahasiswaId: UUIDSchema,
  skemaPenilaianVersiId: UUIDSchema,
});

export const EnrollmentBulkCreateSchema = z.object({
  kelasId: UUIDSchema,
  mahasiswaIds: z.array(UUIDSchema).min(1),
  skemaPenilaianVersiId: UUIDSchema,
});

export const EnrollmentUpdateSchema = z.object({
  status: EnrollmentStatusSchema,
});

export const EnrollmentQuerySchema = PaginationSchema.extend({
  kelasId: UUIDSchema.optional(),
  mahasiswaId: UUIDSchema.optional(),
  status: EnrollmentStatusSchema.optional(),
});

// ============================================
// User Schemas
// ============================================

export const UserProfileUpdateSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  avatar: z.string().url().optional().nullable(),
});

export const UserPreferencesSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']).optional(),
  language: z.enum(['id', 'en']).optional(),
  notifications: z.boolean().optional(),
});

// ============================================
// Kelas Ownership Schemas
// ============================================

export const OwnershipCreateSchema = z.object({
  kelasId: UUIDSchema,
  userId: UUIDSchema,
  role: OwnershipRoleSchema,
});

export const OwnershipDeleteSchema = z.object({
  kelasId: UUIDSchema,
  userId: UUIDSchema,
});

// ============================================
// Grade Policy Schemas
// ============================================

export const GradeScaleItemSchema = z.object({
  letter: GradeLetterSchema,
  minScore: z.number().int().min(0).max(100),
  maxScore: z.number().int().min(0).max(100),
  pass: z.boolean(),
});

export const GradePolicyCreateSchema = z.object({
  name: z.string().min(1).max(100),
  isDefault: z.boolean().default(false),
  institutionId: UUIDSchema.optional(),
  scale: z.array(GradeScaleItemSchema).min(1),
}).refine((data) => {
  // Validate scale is continuous and covers 0-100
  const sorted = [...data.scale].sort((a, b) => a.minScore - b.minScore);
  if (sorted[0].minScore !== 0) return false;
  if (sorted[sorted.length - 1].maxScore !== 100) return false;
  for (let i = 0; i < sorted.length - 1; i++) {
    if (sorted[i].maxScore + 1 !== sorted[i + 1].minScore) return false;
  }
  return true;
}, {
  message: 'Grade scale must be continuous and cover 0-100 without gaps',
});

export const GradePolicyUpdateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  isDefault: z.boolean().optional(),
  institutionId: UUIDSchema.optional().nullable(),
  scale: z.array(GradeScaleItemSchema).min(1).optional(),
}).refine((data) => {
  if (!data.scale) return true;
  const sorted = [...data.scale].sort((a, b) => a.minScore - b.minScore);
  if (sorted[0].minScore !== 0) return false;
  if (sorted[sorted.length - 1].maxScore !== 100) return false;
  for (let i = 0; i < sorted.length - 1; i++) {
    if (sorted[i].maxScore + 1 !== sorted[i + 1].minScore) return false;
  }
  return true;
}, {
  message: 'Grade scale must be continuous and cover 0-100 without gaps',
});

export const GradePolicyQuerySchema = PaginationSchema.extend({
  search: z.string().optional(),
});

// ============================================
// API Response Schemas
// ============================================

export const PaginationMetaSchema = z.object({
  page: z.number().int().positive(),
  limit: z.number().int().positive(),
  total: z.number().int().nonnegative(),
  totalPages: z.number().int().nonnegative(),
});

export const ApiSuccessSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.object({
    success: z.literal(true),
    data: dataSchema,
    meta: PaginationMetaSchema.optional(),
  });

export const ApiErrorSchema = z.object({
  success: z.literal(false),
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
  }),
});

export const ApiResponseSchema = <T extends z.ZodTypeAny>(dataSchema: T) =>
  z.union([ApiSuccessSchema(dataSchema), ApiErrorSchema]);

// ============================================
// Type Exports
// ============================================

export type SemesterCreateInput = z.infer<typeof SemesterCreateSchema>;
export type SemesterUpdateInput = z.infer<typeof SemesterUpdateSchema>;
export type MataKuliahCreateInput = z.infer<typeof MataKuliahCreateSchema>;
export type MataKuliahUpdateInput = z.infer<typeof MataKuliahUpdateSchema>;
export type SkemaPenilaianCreateInput = z.infer<typeof SkemaPenilaianCreateSchema>;
export type SkemaPenilaianUpdateInput = z.infer<typeof SkemaPenilaianUpdateSchema>;
export type KomponenNilaiCreateInput = z.infer<typeof KomponenNilaiCreateSchema>;
export type KomponenNilaiUpdateInput = z.infer<typeof KomponenNilaiUpdateSchema>;
export type KelasCreateInput = z.infer<typeof KelasCreateSchema>;
export type KelasUpdateInput = z.infer<typeof KelasUpdateSchema>;
export type JadwalKelasCreateInput = z.infer<typeof JadwalKelasCreateSchema>;
export type JadwalKelasUpdateInput = z.infer<typeof JadwalKelasUpdateSchema>;
export type MahasiswaCreateInput = z.infer<typeof MahasiswaCreateSchema>;
export type MahasiswaUpdateInput = z.infer<typeof MahasiswaUpdateSchema>;
export type EnrollmentCreateInput = z.infer<typeof EnrollmentCreateSchema>;
export type EnrollmentBulkCreateInput = z.infer<typeof EnrollmentBulkCreateSchema>;
export type EnrollmentUpdateInput = z.infer<typeof EnrollmentUpdateSchema>;
export type UserProfileUpdateInput = z.infer<typeof UserProfileUpdateSchema>;
export type UserPreferencesInput = z.infer<typeof UserPreferencesSchema>;
export type OwnershipCreateInput = z.infer<typeof OwnershipCreateSchema>;
export type GradePolicyCreateInput = z.infer<typeof GradePolicyCreateSchema>;
export type GradePolicyUpdateInput = z.infer<typeof GradePolicyUpdateSchema>;
export type PaginationInput = z.infer<typeof PaginationSchema>;
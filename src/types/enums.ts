// TypeScript enums mirroring Prisma enums
// Source: prisma/schema.prisma

export enum UserRole {
  ADMIN = 'ADMIN',
  DOSEN = 'DOSEN',
  ASISTEN_DOSEN = 'ASISTEN_DOSEN',
}

export enum SemesterStatus {
  PERENCANAAN = 'PERENCANAAN',
  AKTIF = 'AKTIF',
  SELESAI = 'SELESAI',
  ARSIP = 'ARSIP',
}

export enum KelasStatus {
  PERSIAPAN = 'PERSIAPAN',
  AKADEMIK = 'AKADEMIK',
  SELESAI = 'SELESAI',
  ARSIP = 'ARSIP',
}

export enum EnrollmentStatus {
  TERDAFTAR = 'TERDAFTAR',
  DROP = 'DROP',
  SELESAI = 'SELESAI',
}

export enum SkemaPenilaianStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED',
}

export enum OwnershipRole {
  PEMILIK = 'PEMILIK',
  ASISTEN = 'ASISTEN',
}

export enum Hari {
  SENIN = 'SENIN',
  SELASA = 'SELASA',
  RABU = 'RABU',
  KAMIS = 'KAMIS',
  JUMAT = 'JUMAT',
  SABTU = 'SABTU',
}

export enum GradeLetter {
  A = 'A',
  AB = 'AB',
  B = 'B',
  BC = 'BC',
  C = 'C',
  D = 'D',
  E = 'E',
}

// Helper type for enum values
export type EnumValues<T> = T[keyof T];

// Enum arrays for iteration
export const USER_ROLES = Object.values(UserRole);
export const SEMESTER_STATUSES = Object.values(SemesterStatus);
export const KELAS_STATUSES = Object.values(KelasStatus);
export const ENROLLMENT_STATUSES = Object.values(EnrollmentStatus);
export const SKEMA_PENILAIAN_STATUSES = Object.values(SkemaPenilaianStatus);
export const OWNERSHIP_ROLES = Object.values(OwnershipRole);
export const HARI_VALUES = Object.values(Hari);
export const GRADE_LETTERS = Object.values(GradeLetter);

// Label maps for display
export const USER_ROLE_LABELS: Record<UserRole, string> = {
  [UserRole.ADMIN]: 'Admin',
  [UserRole.DOSEN]: 'Dosen',
  [UserRole.ASISTEN_DOSEN]: 'Asisten Dosen',
};

export const SEMESTER_STATUS_LABELS: Record<SemesterStatus, string> = {
  [SemesterStatus.PERENCANAAN]: 'Perencanaan',
  [SemesterStatus.AKTIF]: 'Aktif',
  [SemesterStatus.SELESAI]: 'Selesai',
  [SemesterStatus.ARSIP]: 'Arsip',
};

export const KELAS_STATUS_LABELS: Record<KelasStatus, string> = {
  [KelasStatus.PERSIAPAN]: 'Persiapan',
  [KelasStatus.AKADEMIK]: 'Akademik',
  [KelasStatus.SELESAI]: 'Selesai',
  [KelasStatus.ARSIP]: 'Arsip',
};

export const ENROLLMENT_STATUS_LABELS: Record<EnrollmentStatus, string> = {
  [EnrollmentStatus.TERDAFTAR]: 'Terdaftar',
  [EnrollmentStatus.DROP]: 'Drop',
  [EnrollmentStatus.SELESAI]: 'Selesai',
};

export const SKEMA_PENILAIAN_STATUS_LABELS: Record<SkemaPenilaianStatus, string> = {
  [SkemaPenilaianStatus.DRAFT]: 'Draft',
  [SkemaPenilaianStatus.PUBLISHED]: 'Dipublikasikan',
  [SkemaPenilaianStatus.ARCHIVED]: 'Diarsipkan',
};

export const OWNERSHIP_ROLE_LABELS: Record<OwnershipRole, string> = {
  [OwnershipRole.PEMILIK]: 'Pemilik',
  [OwnershipRole.ASISTEN]: 'Asisten',
};

export const HARI_LABELS: Record<Hari, string> = {
  [Hari.SENIN]: 'Senin',
  [Hari.SELASA]: 'Selasa',
  [Hari.RABU]: 'Rabu',
  [Hari.KAMIS]: 'Kamis',
  [Hari.JUMAT]: 'Jumat',
  [Hari.SABTU]: 'Sabtu',
};

export const GRADE_LETTER_LABELS: Record<GradeLetter, string> = {
  [GradeLetter.A]: 'A',
  [GradeLetter.AB]: 'AB',
  [GradeLetter.B]: 'B',
  [GradeLetter.BC]: 'BC',
  [GradeLetter.C]: 'C',
  [GradeLetter.D]: 'D',
  [GradeLetter.E]: 'E',
};

// Status color mapping for UI badges - using unique prefixed keys to avoid collisions
// since multiple enums share the same string values (e.g., 'SELESAI')
export const STATUS_COLORS: Record<string, 'default' | 'success' | 'warning' | 'info' | 'error'> = {
  // Semester
  'semester:PERENCANAAN': 'info',
  'semester:AKTIF': 'success',
  'semester:SELESAI': 'default',
  'semester:ARSIP': 'default',
  // Kelas
  'kelas:PERSIAPAN': 'info',
  'kelas:AKADEMIK': 'success',
  'kelas:SELESAI': 'default',
  'kelas:ARSIP': 'default',
  // Enrollment
  'enrollment:TERDAFTAR': 'info',
  'enrollment:DROP': 'warning',
  'enrollment:SELESAI': 'success',
  // Skema
  'skema:DRAFT': 'warning',
  'skema:PUBLISHED': 'success',
  'skema:ARCHIVED': 'default',
  // Ownership
  'ownership:PEMILIK': 'success',
  'ownership:ASISTEN': 'info',
  // Grade
  'grade:A': 'success',
  'grade:AB': 'success',
  'grade:B': 'success',
  'grade:BC': 'success',
  'grade:C': 'success',
  'grade:D': 'warning',
  'grade:E': 'error',
};

// Helper to get status color with proper prefix
export function getStatusColor(
  category: 'semester' | 'kelas' | 'enrollment' | 'skema' | 'ownership' | 'grade',
  value: string
): 'default' | 'success' | 'warning' | 'info' | 'error' {
  return STATUS_COLORS[`${category}:${value}`] ?? 'default';
}
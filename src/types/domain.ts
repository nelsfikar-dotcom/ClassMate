// Core domain interfaces mirroring Prisma models
// Source: prisma/schema.prisma

import {
  UserRole,
  SemesterStatus,
  KelasStatus,
  EnrollmentStatus,
  SkemaPenilaianStatus,
  OwnershipRole,
  Hari,
  GradeLetter,
} from './enums';

// ============================================
// Base Types
// ============================================

export interface BaseEntity {
  id: string;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// User & Auth
// ============================================

export interface User extends BaseEntity {
  email: string;
  name: string;
  role: UserRole;
  initials: string;
  avatar: string | null;
  // Preferences stored as JSON
  preferences: UserPreferences;
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  language: 'id' | 'en';
  notifications: boolean;
  [key: string]: unknown;
}

// ============================================
// Semester Akademik
// ============================================

export interface SemesterAkademik extends BaseEntity {
  name: string;
  year: string; // Format: "2024/2025"
  startDate: Date;
  endDate: Date;
  isActive: boolean;
  status: SemesterStatus;
  gradePolicyId: string | null;
}

// ============================================
// Mata Kuliah
// ============================================

export interface MataKuliah extends BaseEntity {
  code: string;
  name: string;
  sks: number;
  description: string | null;
  gradePolicyId: string | null;
}

// ============================================
// Skema Penilaian (Assessment Schema)
// ============================================

export interface SkemaPenilaian extends BaseEntity {
  mataKuliahId: string;
  name: string;
  description: string | null;
  versions: SkemaPenilaianVersi[];
}

export interface SkemaPenilaianVersi extends BaseEntity {
  skemaPenilaianId: string;
  version: number;
  name: string;
  description: string | null;
  status: SkemaPenilaianStatus;
  totalBobot: number;
  migrationWindow: boolean;
  components: KomponenNilai[];
  kelas: Kelas[];
}

// ============================================
// Komponen Nilai (Assessment Components)
// ============================================

export interface KomponenNilai extends BaseEntity {
  skemaPenilaianVersiId: string;
  code: string;
  name: string;
  bobot: number;
  maxScore: number;
  description: string | null;
  order: number;
  nilai: Nilai[];
}

// ============================================
// Kelas (Class)
// ============================================

export interface Kelas extends BaseEntity {
  semesterId: string;
  mataKuliahId: string;
  skemaPenilaianVersiId: string;
  name: string;
  code: string;
  capacity: number;
  status: KelasStatus;
  semester: SemesterAkademik;
  mataKuliah: MataKuliah;
  skemaPenilaianVersi: SkemaPenilaianVersi;
  enrollments: Enrollment[];
  jadwal: JadwalKelas[];
  ownerships: KelasOwnership[];
}

// ============================================
// Jadwal Kelas (Class Schedule)
// ============================================

export interface JadwalKelas extends BaseEntity {
  kelasId: string;
  day: Hari;
  startTime: string; // HH:mm format
  endTime: string;   // HH:mm format
  room: string;
}

// ============================================
// Mahasiswa (Student)
// ============================================

export interface Mahasiswa extends BaseEntity {
  nim: string;
  name: string;
  email: string;
  phone: string | null;
  angkatan: string; // e.g., "2024"
  programStudi: string;
  enrollments: Enrollment[];
}

// ============================================
// Enrollment (Student Enrollment in Class)
// ============================================

export interface Enrollment extends BaseEntity {
  kelasId: string;
  mahasiswaId: string;
  skemaPenilaianVersiId: string; // Locks enrollment to schema version at enrollment time
  status: EnrollmentStatus;
  finalGrade: GradeLetter | null;
  finalScore: number | null;
  kelas: Kelas;
  mahasiswa: Mahasiswa;
  skemaPenilaianVersi: SkemaPenilaianVersi;
  nilai: Nilai[];
  nilaiAkhir: NilaiAkhir | null;
}

// ============================================
// Nilai (Individual Score)
// ============================================

export interface Nilai extends BaseEntity {
  enrollmentId: string;
  komponenNilaiId: string;
  nilai: number | null; // null = not yet graded
  gradedAt: Date | null;
  gradedBy: string | null;
  enrollment: Enrollment;
  komponenNilai: KomponenNilai;
}

// ============================================
// Nilai Akhir (Final Grade)
// ============================================

export interface NilaiAkhir extends BaseEntity {
  enrollmentId: string;
  nilaiAngka: number; // 0-100
  nilaiHuruf: GradeLetter;
  statusKelulusan: 'LULUS' | 'TIDAK_LULUS';
  totalBobot: number; // Sum of weights for graded components
  computedAt: Date;
  computedBy: string;
  enrollment: Enrollment;
}

// ============================================
// Kelas Ownership (Class Ownership/Assistants)
// ============================================

export interface KelasOwnership extends BaseEntity {
  kelasId: string;
  userId: string;
  role: OwnershipRole;
  kelas: Kelas;
  user: User;
}

// ============================================
// Grade Policy
// ============================================

export interface GradePolicy extends BaseEntity {
  name: string;
  isDefault: boolean;
  institutionId: string | null;
  scale: GradeScaleItem[];
  semesters: SemesterAkademik[];
  mataKuliah: MataKuliah[];
}

export interface GradeScaleItem extends BaseEntity {
  gradePolicyId: string;
  letter: GradeLetter;
  minScore: number;
  maxScore: number;
  pass: boolean;
}

// ============================================
// Relation Helpers (for nested includes)
// ============================================

export interface SemesterWithRelations extends SemesterAkademik {
  gradePolicy: GradePolicy | null;
  kelas: Kelas[];
}

export interface MataKuliahWithRelations extends MataKuliah {
  gradePolicy: GradePolicy | null;
  skemaPenilaian: SkemaPenilaian[];
}

export interface SkemaPenilaianVersiWithRelations extends SkemaPenilaianVersi {
  skemaPenilaian: SkemaPenilaian;
  components: KomponenNilai[];
  kelas: Kelas[];
}

export interface KelasWithRelations extends Kelas {
  semester: SemesterAkademik;
  mataKuliah: MataKuliah;
  skemaPenilaianVersi: SkemaPenilaianVersi;
  enrollments: (Enrollment & { mahasiswa: Mahasiswa })[];
  jadwal: JadwalKelas[];
  ownerships: (KelasOwnership & { user: User })[];
}

export interface EnrollmentWithRelations extends Enrollment {
  kelas: KelasWithRelations;
  mahasiswa: Mahasiswa;
  skemaPenilaianVersi: SkemaPenilaianVersiWithRelations;
  nilai: (Nilai & { komponenNilai: KomponenNilai })[];
  nilaiAkhir: NilaiAkhir | null;
}

export interface MahasiswaWithRelations extends Mahasiswa {
  enrollments: (Enrollment & { kelas: KelasWithRelations })[];
}
// Centralized query keys for TanStack Query
// Following the pattern: [resource, action, ...params]

export const queryKeys = {
  // Auth
  auth: {
    user: ['auth', 'user'] as const,
    session: ['auth', 'session'] as const,
  },

  // Semesters
  semesters: {
    all: ['semesters'] as const,
    list: (params?: Record<string, unknown>) => ['semesters', 'list', params] as const,
    active: () => ['semesters', 'active'] as const,
    detail: (id: string) => ['semesters', 'detail', id] as const,
  },

  // Mata Kuliah
  mataKuliah: {
    all: ['mata-kuliah'] as const,
    list: (params?: Record<string, unknown>) => ['mata-kuliah', 'list', params] as const,
    detail: (id: string) => ['mata-kuliah', 'detail', id] as const,
    skemaPenilaian: {
      list: (mataKuliahId: string) => ['mata-kuliah', mataKuliahId, 'skema-penilaian'] as const,
      detail: (mataKuliahId: string, skemaId: string) => ['mata-kuliah', mataKuliahId, 'skema-penilaian', skemaId] as const,
      components: (mataKuliahId: string, skemaId: string) => ['mata-kuliah', mataKuliahId, 'skema-penilaian', skemaId, 'components'] as const,
    },
  },

  // Kelas
  kelas: {
    all: ['kelas'] as const,
    list: (params?: Record<string, unknown>) => ['kelas', 'list', params] as const,
    detail: (id: string) => ['kelas', 'detail', id] as const,
    enrollments: (kelasId: string, params?: Record<string, unknown>) => ['kelas', kelasId, 'enrollments', params] as const,
    jadwal: (kelasId: string) => ['kelas', kelasId, 'jadwal'] as const,
    ownership: (kelasId: string) => ['kelas', kelasId, 'ownerships'] as const,
  },

  // Mahasiswa
  mahasiswa: {
    all: ['mahasiswa'] as const,
    list: (params?: Record<string, unknown>) => ['mahasiswa', 'list', params] as const,
    detail: (id: string) => ['mahasiswa', 'detail', id] as const,
    enrollments: (mahasiswaId: string) => ['mahasiswa', mahasiswaId, 'enrollments'] as const,
    nilai: (mahasiswaId: string) => ['mahasiswa', mahasiswaId, 'nilai'] as const,
  },

  // Enrollments
  enrollments: {
    all: ['enrollments'] as const,
    detail: (id: string) => ['enrollments', 'detail', id] as const,
    nilai: (enrollmentId: string) => ['enrollments', enrollmentId, 'nilai'] as const,
  },

  // Dashboard
  dashboard: {
    stats: ['dashboard', 'stats'] as const,
  },

  // User
  user: {
    profile: ['user', 'profile'] as const,
    preferences: ['user', 'preferences'] as const,
    kelas: ['user', 'kelas'] as const,
  },

  // Grade Policies
  gradePolicies: {
    all: ['grade-policies'] as const,
    list: (params?: Record<string, unknown>) => ['grade-policies', 'list', params] as const,
    detail: (id: string) => ['grade-policies', 'detail', id] as const,
  },
} as const;

// Type helpers for query key inference
export type QueryKeys = typeof queryKeys;
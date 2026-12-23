export type DemoClass = { id: string; code: string; name: string; academicYear: string; students: number; status: 'active' | 'archived' };
export type DemoSubject = { id: string; code: string; name: string; sks: number; semester: string; lecturer: string; classes: string };
export type DemoStudent = { id: string; nim: string; name: string; email: string; classCode: string; status: 'Aktif' | 'Cuti' | 'Lulus' };

const keys = { classes: 'classmate-demo-classes-v1', subjects: 'classmate-demo-subjects-v1', students: 'classmate-demo-students-v1' } as const;
export type DemoCollection = keyof typeof keys;

export const demoDefaults = {
  classes: [
    { id: 'class-1', code: 'TI-2026-A', name: 'Teknik Informatika 2026 — Reguler A', academicYear: '2026/2027', students: 36, status: 'active' },
    { id: 'class-2', code: 'TI-2026-B', name: 'Teknik Informatika 2026 — Reguler B', academicYear: '2026/2027', students: 34, status: 'active' },
    { id: 'class-3', code: 'SI-2026-A', name: 'Sistem Informasi 2026 — Reguler A', academicYear: '2026/2027', students: 32, status: 'active' },
    { id: 'class-4', code: 'TI-2025-A', name: 'Teknik Informatika 2025 — Reguler A', academicYear: '2025/2026', students: 35, status: 'archived' },
  ] satisfies DemoClass[],
  subjects: [
    { id: 'subject-1', code: 'IF301', name: 'Pemrograman Web', sks: 3, semester: 'Ganjil 2026/2027', lecturer: 'Dr. Maya Putri, M.Kom.', classes: 'TI-2026-A, TI-2026-B' },
    { id: 'subject-2', code: 'IF205', name: 'Basis Data', sks: 3, semester: 'Ganjil 2026/2027', lecturer: 'Budi Hartono, M.T.', classes: 'TI-2026-A' },
    { id: 'subject-3', code: 'SI220', name: 'Analisis Proses Bisnis', sks: 2, semester: 'Ganjil 2026/2027', lecturer: 'Rina Kusuma, M.Kom.', classes: 'SI-2026-A' },
  ] satisfies DemoSubject[],
  students: [
    { id: 'student-1', nim: '252201', name: 'Andi Pratama', email: 'andi.pratama@kampus.ac.id', classCode: 'TI-2026-A', status: 'Aktif' },
    { id: 'student-2', nim: '252202', name: 'Budi Santoso', email: 'budi.santoso@kampus.ac.id', classCode: 'TI-2026-A', status: 'Aktif' },
    { id: 'student-3', nim: '252203', name: 'Citra Lestari', email: 'citra.lestari@kampus.ac.id', classCode: 'TI-2026-A', status: 'Aktif' },
    { id: 'student-4', nim: '252204', name: 'Dewi Anggraini', email: 'dewi.anggraini@kampus.ac.id', classCode: 'TI-2026-B', status: 'Aktif' },
    { id: 'student-5', nim: '252205', name: 'Eko Saputra', email: 'eko.saputra@kampus.ac.id', classCode: 'SI-2026-A', status: 'Cuti' },
  ] satisfies DemoStudent[],
};

export function readDemoCollection<T extends DemoCollection>(collection: T): (typeof demoDefaults)[T] {
  try {
    const stored = localStorage.getItem(keys[collection]);
    return (stored ? JSON.parse(stored) : demoDefaults[collection]) as (typeof demoDefaults)[T];
  } catch {
    return demoDefaults[collection];
  }
}

export function writeDemoCollection<T extends DemoCollection>(collection: T, rows: (typeof demoDefaults)[T]) {
  localStorage.setItem(keys[collection], JSON.stringify(rows));
}

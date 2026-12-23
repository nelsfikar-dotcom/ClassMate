import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ApiRequestError, requireClassAccess, requireEditorRole, withApiAuth } from '@/lib/api-route';

function cleanStudent(value: Record<string, unknown>) {
  const nim = String(value.nim ?? '').trim();
  const name = String(value.name ?? '').trim();
  const email = String(value.email ?? '').trim() || null;
  const status = ['AKTIF', 'CUTI', 'LULUS', 'DROP_OUT'].includes(String(value.status)) ? String(value.status) as 'AKTIF' | 'CUTI' | 'LULUS' | 'DROP_OUT' : 'AKTIF';
  if (!nim || !name) throw new ApiRequestError('NIM dan nama mahasiswa wajib diisi.');
  return { nim, name, email, status, programStudi: String(value.programStudi ?? '').trim(), angkatan: Number(value.angkatan ?? 0) || 0 };
}

export async function GET(request: NextRequest) {
  return withApiAuth(async (user) => {
    const search = request.nextUrl.searchParams.get('search')?.trim();
    const rows = await prisma.mahasiswa.findMany({
      where: { ...(search ? { OR: [{ nim: { contains: search, mode: 'insensitive' } }, { name: { contains: search, mode: 'insensitive' } }, { email: { contains: search, mode: 'insensitive' } }] } : {}), ...(user.role === 'ADMIN' ? {} : { enrollments: { some: { kelas: { ownerships: { some: { userId: user.id } } } } } }) },
      include: { enrollments: { where: { status: 'TERDAFTAR', ...(user.role === 'ADMIN' ? {} : { kelas: { ownerships: { some: { userId: user.id } } } }) }, include: { kelas: { include: { mataKuliah: true, semester: true } } } } },
      orderBy: { nim: 'asc' },
    });
    return rows.map((row) => ({ ...row, classes: row.enrollments.map((enrollment) => enrollment.kelas) }));
  });
}

export async function POST(request: NextRequest) {
  return withApiAuth(async (user) => {
    requireEditorRole(user);
    const body = await request.json();
    const inputRows = Array.isArray(body.students) ? body.students as Record<string, unknown>[] : [body as Record<string, unknown>];
    const values = inputRows.map((student) => ({ student: cleanStudent(student), classId: student.classId ? String(student.classId) : body.classId ? String(body.classId) : null }));
    if (!values.length) throw new ApiRequestError('Tambahkan minimal satu mahasiswa.');
    if (user.role !== 'ADMIN' && values.some((item) => !item.classId)) throw new ApiRequestError('Pilih kelas yang ditugaskan sebelum menambahkan mahasiswa.');
    const nims = values.map(({ student }) => student.nim.toLowerCase());
    if (new Set(nims).size !== nims.length) throw new ApiRequestError('File berisi NIM duplikat.', 409);
    const emails = values.flatMap(({ student }) => student.email ? [student.email.toLowerCase()] : []);
    if (new Set(emails).size !== emails.length) throw new ApiRequestError('File berisi email duplikat.', 409);
    const classIds = [...new Set(values.flatMap(({ classId }) => classId ? [classId] : []))];
    await Promise.all(classIds.map((classId) => requireClassAccess(user, classId)));

    return prisma.$transaction(async (tx) => {
      const existingStudents = await tx.mahasiswa.findMany({
        where: { OR: [{ nim: { in: values.map(({ student }) => student.nim) } }, ...(values.some(({ student }) => student.email) ? [{ email: { in: values.flatMap(({ student }) => student.email ? [student.email] : []) } }] : [])] },
        select: { nim: true, email: true },
      });
      if (existingStudents.length) throw new ApiRequestError('NIM atau email sudah terdaftar. Hapus data duplikat dari file sebelum mengimpor.', 409);

      const kelasRows = classIds.length ? await tx.kelas.findMany({
        where: { id: { in: classIds } },
        select: { id: true, code: true, capacity: true, activeSkemaPenilaianVersiId: true },
      }) : [];
      if (kelasRows.length !== classIds.length) throw new ApiRequestError('Salah satu kelas pada file tidak ditemukan.', 404);

      const requestedByClass = new Map<string, number>();
      for (const { classId } of values) if (classId) requestedByClass.set(classId, (requestedByClass.get(classId) ?? 0) + 1);
      const enrollmentCounts = classIds.length ? await tx.enrollment.groupBy({
        by: ['kelasId'],
        where: { kelasId: { in: classIds }, status: 'TERDAFTAR' },
        _count: { _all: true },
      }) : [];
      const enrolledByClass = new Map(enrollmentCounts.map((row) => [row.kelasId, row._count._all]));
      for (const kelas of kelasRows) {
        if (!kelas.activeSkemaPenilaianVersiId) throw new ApiRequestError('Skema penilaian kelas belum tersedia.');
        if ((enrolledByClass.get(kelas.id) ?? 0) + (requestedByClass.get(kelas.id) ?? 0) > kelas.capacity) {
          throw new ApiRequestError(`Kapasitas kelas ${kelas.code} tidak cukup untuk semua mahasiswa pada file.`, 409);
        }
      }

      const createdStudents = await tx.mahasiswa.createManyAndReturn({
        data: values.map(({ student }) => student),
        select: { id: true, nim: true, name: true, email: true, status: true },
      });
      const classByNim = new Map(values.map(({ student, classId }) => [student.nim, classId]));
      const kelasById = new Map(kelasRows.map((kelas) => [kelas.id, kelas]));
      const enrollments = createdStudents.flatMap((student) => {
        const classId = classByNim.get(student.nim);
        if (!classId) return [];
        const kelas = kelasById.get(classId);
        if (!kelas?.activeSkemaPenilaianVersiId) return [];
        return [{ kelasId: classId, mahasiswaId: student.id, skemaPenilaianVersiId: kelas.activeSkemaPenilaianVersiId }];
      });
      if (enrollments.length) await tx.enrollment.createMany({ data: enrollments });
      return createdStudents;
    }, { maxWait: 10000, timeout: 20000 });
  }, 201);
}

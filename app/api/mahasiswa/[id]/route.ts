import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ApiRequestError, requireClassAccess, requireEditorRole, withApiAuth } from '@/lib/api-route';

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, { params }: Context) {
  return withApiAuth(async (user) => {
    const { id } = await params;
    const row = await prisma.mahasiswa.findUnique({
      where: { id },
      include: {
        enrollments: {
          where: { ...(user.role === 'ADMIN' ? {} : { kelas: { ownerships: { some: { userId: user.id } } } }) },
          include: {
            kelas: { include: { mataKuliah: true, semester: true } },
            nilai: { include: { pertemuan: true, komponenNilai: true, gradedByUser: { select: { name: true } }, auditLogs: { orderBy: { changedAt: 'desc' }, include: { user: { select: { name: true } } } } }, orderBy: { updatedAt: 'desc' } },
          },
        },
      },
    });
    if (!row || (user.role !== 'ADMIN' && !row.enrollments.length)) throw new ApiRequestError('Mahasiswa tidak ditemukan.', 404);
    return row;
  });
}

export async function PATCH(request: NextRequest, { params }: Context) {
  return withApiAuth(async (user) => {
    requireEditorRole(user);
    const { id } = await params;
    if (user.role !== 'ADMIN') {
      const visible = await prisma.mahasiswa.findFirst({ where: { id, enrollments: { some: { kelas: { ownerships: { some: { userId: user.id } } } } } }, select: { id: true } });
      if (!visible) throw new ApiRequestError('Mahasiswa tidak ditemukan.', 404);
    }
    const body = await request.json();
    const data: { nim?: string; name?: string; email?: string | null; status?: 'AKTIF' | 'CUTI' | 'LULUS' | 'DROP_OUT'; programStudi?: string; angkatan?: number } = {};
    if (body.nim !== undefined) data.nim = String(body.nim).trim();
    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.email !== undefined) data.email = String(body.email).trim() || null;
    if (body.status !== undefined) {
      if (!['AKTIF', 'CUTI', 'LULUS', 'DROP_OUT'].includes(body.status)) throw new ApiRequestError('Status mahasiswa tidak valid.');
      data.status = body.status;
    }
    if (body.programStudi !== undefined) data.programStudi = String(body.programStudi).trim();
    if (body.angkatan !== undefined) data.angkatan = Number(body.angkatan) || 0;
    const classId = body.classId ? String(body.classId) : null;
    return prisma.$transaction(async (tx) => {
      const student = await tx.mahasiswa.update({ where: { id }, data });
      if (classId) {
        await requireClassAccess(user, classId);
        const existing = await tx.enrollment.findUnique({ where: { kelasId_mahasiswaId: { kelasId: classId, mahasiswaId: id } }, select: { id: true } });
        if (!existing) {
          const kelas = await tx.kelas.findUniqueOrThrow({ where: { id: classId }, select: { id: true, capacity: true, activeSkemaPenilaianVersiId: true } });
          const count = await tx.enrollment.count({ where: { kelasId: classId, status: 'TERDAFTAR' } });
          if (count >= kelas.capacity) throw new ApiRequestError('Kapasitas kelas sudah penuh.', 409);
          if (!kelas.activeSkemaPenilaianVersiId) throw new ApiRequestError('Skema penilaian kelas belum tersedia.');
          await tx.enrollment.create({ data: { kelasId: classId, mahasiswaId: id, skemaPenilaianVersiId: kelas.activeSkemaPenilaianVersiId } });
        }
      }
      return student;
    });
  });
}

export async function DELETE(request: NextRequest, { params }: Context) {
  return withApiAuth(async (user) => {
    requireEditorRole(user);
    const { id } = await params;
    const body = await request.json().catch(() => ({})) as { deleteAcademicHistory?: boolean };
    const deleteAcademicHistory = body.deleteAcademicHistory === true;
    const student = await prisma.mahasiswa.findUnique({
      where: { id },
      select: { id: true, enrollments: { select: { kelasId: true } } },
    });
    if (!student) throw new ApiRequestError('Mahasiswa tidak ditemukan.', 404);
    if (user.role !== 'ADMIN') {
      const classIds = [...new Set(student.enrollments.map((enrollment) => enrollment.kelasId))];
      if (!classIds.length) throw new ApiRequestError('Mahasiswa tidak ditemukan.', 404);
      await Promise.all(classIds.map((classId) => requireClassAccess(user, classId)));
    }

    return prisma.$transaction(async (tx) => {
      const enrollments = await tx.enrollment.findMany({
        where: { mahasiswaId: id },
        select: {
          id: true,
          finalGrade: true,
          finalScore: true,
          _count: { select: { nilai: true, migrationHistory: true } },
        },
      });
      const hasAcademicHistory = enrollments.some((enrollment) =>
        enrollment._count.nilai > 0 || enrollment._count.migrationHistory > 0 || enrollment.finalGrade !== null || enrollment.finalScore !== null
      );
      if (hasAcademicHistory && !deleteAcademicHistory) {
        throw new ApiRequestError('Mahasiswa memiliki nilai atau riwayat akademik. Gunakan aksi Tandai cuti agar datanya tetap tersimpan.', 409);
      }

      const enrollmentIds = enrollments.map((enrollment) => enrollment.id);
      if (deleteAcademicHistory && enrollmentIds.length) {
        const grades = await tx.nilai.findMany({ where: { enrollmentId: { in: enrollmentIds } }, select: { id: true } });
        const gradeIds = grades.map((grade) => grade.id);
        if (gradeIds.length) {
          await tx.gradeAuditLog.deleteMany({ where: { nilaiId: { in: gradeIds } } });
          await tx.nilai.deleteMany({ where: { id: { in: gradeIds } } });
        }
        await tx.migrationHistory.deleteMany({ where: { enrollmentId: { in: enrollmentIds } } });
        for (const enrollmentId of enrollmentIds) {
          await tx.$executeRaw`UPDATE public."MigrationAudit" SET "enrollmentIds" = array_remove("enrollmentIds", ${enrollmentId}) WHERE ${enrollmentId} = ANY("enrollmentIds")`;
        }
      }
      if (enrollments.length) await tx.enrollment.deleteMany({ where: { mahasiswaId: id } });
      return tx.mahasiswa.delete({ where: { id } });
    });
  });
}

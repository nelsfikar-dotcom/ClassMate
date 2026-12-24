import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ApiRequestError, requireClassAccess, withApiAuth } from '@/lib/api-route';

export async function GET(request: NextRequest) {
  return withApiAuth(async (user) => {
    const params = request.nextUrl.searchParams;
    const classId = params.get('classId');
    const courseId = params.get('courseId');
    const meeting = params.get('meeting');
    const component = params.get('component');
    const status = params.get('status');
    const search = params.get('search')?.trim();
    if (meeting && (!Number.isInteger(Number(meeting)) || Number(meeting) < 1)) throw new ApiRequestError('Nomor pertemuan tidak valid.');
    if (classId) await requireClassAccess(user, classId);
    const enrollmentWhere = {
      ...(classId ? { kelasId: classId } : {}),
      ...(courseId || user.role !== 'ADMIN' ? { kelas: { ...(courseId ? { mataKuliahId: courseId } : {}), ...(user.role === 'ADMIN' ? {} : { ownerships: { some: { userId: user.id } } }) } } : {}),
      ...(search ? { mahasiswa: { OR: [{ nim: { contains: search, mode: 'insensitive' as const } }, { name: { contains: search, mode: 'insensitive' as const } }] } } : {}),
    };
    const rows = await prisma.nilai.findMany({
      where: {
        ...(Object.keys(enrollmentWhere).length ? { enrollment: enrollmentWhere } : {}),
        ...(meeting ? { pertemuan: { number: Number(meeting) } } : {}),
        ...(component ? { komponenNilai: { nama: component } } : {}),
        ...(status === 'dinilai' ? { nilai: { not: null } } : status === 'belum' ? { nilai: null } : {}),
      },
      include: {
        enrollment: { include: { kelas: { include: { mataKuliah: true, semester: true } }, mahasiswa: true } },
        pertemuan: true,
        komponenNilai: true,
        gradedByUser: { select: { name: true } },
        auditLogs: { orderBy: { changedAt: 'desc' }, include: { user: { select: { name: true } } } },
      },
      orderBy: [{ pertemuan: { number: 'asc' } }, { enrollment: { mahasiswa: { nim: 'asc' } } }],
      take: 5000,
    });
    return rows.map((row) => ({
      id: row.id,
      classId: row.enrollment.kelasId,
      classCode: row.enrollment.kelas.code,
      className: row.enrollment.kelas.name,
      courseId: row.enrollment.kelas.mataKuliahId,
      courseCode: row.enrollment.kelas.mataKuliah.code,
      courseName: row.enrollment.kelas.mataKuliah.name,
      academicYear: row.enrollment.kelas.semester.academicYear,
      meeting: row.pertemuan?.number ?? null,
      component: row.komponenNilai.nama,
      componentType: row.komponenNilai.kategori,
      componentWeight: row.komponenNilai.bobot,
      nim: row.enrollment.mahasiswa.nim,
      name: row.enrollment.mahasiswa.name,
      score: row.nilai,
      maxScore: row.komponenNilai.maxScore,
      feedback: row.feedback ?? '',
      gradedAt: row.gradedAt?.toISOString() ?? null,
      gradedBy: row.gradedByUser.name,
      audit: row.auditLogs.map((entry) => ({ id: entry.id, oldScore: entry.oldScore, newScore: entry.newScore, oldFeedback: entry.oldFeedback, newFeedback: entry.newFeedback, changedAt: entry.changedAt.toISOString(), changedBy: entry.user.name, reason: entry.reason })),
    }));
  });
}

import { prisma } from '@/lib/prisma';
import { classAccessWhere, withApiAuth } from '@/lib/api-route';

export async function GET() {
  return withApiAuth(async (user) => {
    const classFilter = classAccessWhere(user);
    const [classes, activeClassCount, subjectIds, studentIds, pendingCount, recentGrades] = await Promise.all([
      prisma.kelas.findMany({
        where: { ...classFilter, status: 'AKADEMIK' },
        include: { mataKuliah: true, semester: true, enrollments: { where: { status: 'TERDAFTAR' }, select: { id: true } } },
        orderBy: { updatedAt: 'desc' },
        take: 4,
      }),
      prisma.kelas.count({ where: { ...classFilter, status: 'AKADEMIK' } }),
      prisma.kelas.findMany({ where: { ...classFilter, status: 'AKADEMIK' }, distinct: ['mataKuliahId'], select: { mataKuliahId: true } }),
      prisma.enrollment.findMany({ where: { status: 'TERDAFTAR', ...(user.role === 'ADMIN' ? {} : { kelas: { ownerships: { some: { userId: user.id } } } }) }, distinct: ['mahasiswaId'], select: { mahasiswaId: true } }),
      prisma.enrollment.count({ where: { status: 'TERDAFTAR', kelas: { ...classFilter, status: 'AKADEMIK' }, nilai: { none: { nilai: { not: null } } } } }),
      prisma.nilai.findMany({ where: { enrollment: { status: 'TERDAFTAR', ...(user.role === 'ADMIN' ? {} : { kelas: { ownerships: { some: { userId: user.id } } } }) } }, include: { enrollment: { include: { mahasiswa: true, kelas: { include: { mataKuliah: true } } } }, pertemuan: true, komponenNilai: true }, orderBy: { updatedAt: 'desc' }, take: 5 }),
    ]);
    return {
      userName: user.name.split(' ')[0],
      counts: { classes: activeClassCount, subjects: subjectIds.length, students: studentIds.length, pending: pendingCount },
      classes: classes.map((item) => ({ id: item.id, code: item.code, name: item.name, year: item.semester.academicYear, subject: item.mataKuliah.name, students: item.enrollments.length })),
      recent: recentGrades.map((item) => ({ id: item.id, student: item.enrollment.mahasiswa.name, classCode: item.enrollment.kelas.code, subject: item.enrollment.kelas.mataKuliah.name, meeting: item.pertemuan?.number ?? null, component: item.komponenNilai.nama, score: item.nilai, updatedAt: item.updatedAt.toISOString() })),
    };
  });
}

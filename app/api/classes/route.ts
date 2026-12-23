import { NextRequest } from 'next/server';
import { SemesterType } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { ApiRequestError, classAccessWhere, requireEditorRole, withApiAuth } from '@/lib/api-route';

export async function GET(request: NextRequest) {
  return withApiAuth(async (user) => {
    const search = request.nextUrl.searchParams.get('search')?.trim();
    return prisma.kelas.findMany({
      where: { ...classAccessWhere(user), ...(search ? { OR: [{ code: { contains: search, mode: 'insensitive' } }, { name: { contains: search, mode: 'insensitive' } }] } : {}) },
      include: { mataKuliah: true, semester: true, enrollments: { where: { status: 'TERDAFTAR' }, select: { id: true } } },
      orderBy: { createdAt: 'desc' },
    }).then((rows) => rows.map(({ enrollments, ...row }) => ({ ...row, studentCount: enrollments.length })));
  });
}

export async function POST(request: NextRequest) {
  return withApiAuth(async (user) => {
    requireEditorRole(user);
    const body = await request.json();
    const code = String(body.code ?? '').trim().toUpperCase();
    const name = String(body.name ?? '').trim();
    const mataKuliahId = String(body.mataKuliahId ?? '');
    const rawAcademicYear = String(body.academicYear ?? '').trim();
    const academicYear = /^\d{4}$/.test(rawAcademicYear)
      ? `${rawAcademicYear}/${Number(rawAcademicYear) + 1}`
      : rawAcademicYear;
    const type = body.semesterType === 'GENAP' ? SemesterType.GENAP : SemesterType.GANJIL;
    const capacity = Number(body.capacity ?? 100);
    if (!code || !name || !mataKuliahId || !/^\d{4}\/\d{4}$/.test(academicYear) || !Number.isInteger(capacity) || capacity < 1) {
      throw new ApiRequestError('Kode, nama kelas, mata kuliah, tahun akademik, dan kapasitas harus diisi dengan benar.');
    }
    const mataKuliah = await prisma.mataKuliah.findUniqueOrThrow({ where: { id: mataKuliahId } });
    const startDate = new Date(`${academicYear.slice(0, 4)}-${type === 'GANJIL' ? '08' : '01'}-01T00:00:00.000Z`);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 5);
    return prisma.$transaction(async (tx) => {
      const activeSemester = await tx.semesterAkademik.findFirst({ where: { isActive: true }, select: { id: true } });
      const semester = await tx.semesterAkademik.upsert({
        where: { type_academicYear: { type, academicYear } },
        update: {},
        create: { type, academicYear, name: `${type} ${academicYear}`, startDate, endDate, isActive: !activeSemester },
      });
      const skema = await tx.skemaPenilaian.create({
        data: {
          kode: `SK-${code}-${Date.now()}`,
          nama: `${mataKuliah.name} - ${code}`,
          mataKuliahId,
          status: 'DRAFT',
          createdById: user.id,
          versi: { create: { version: 1, status: 'DRAFT', totalBobot: 0, createdById: user.id } },
        },
        include: { versi: true },
      });
      const classRow = await tx.kelas.create({
        data: { code, name, mataKuliahId, semesterId: semester.id, capacity, status: 'AKADEMIK', activeSkemaPenilaianVersiId: skema.versi[0].id },
        include: { mataKuliah: true, semester: true },
      });
      if (user.role !== 'ADMIN') await tx.kelasOwnership.create({
        data: { kelasId: classRow.id, userId: user.id, role: user.role === 'DOSEN' ? 'PEMILIK' : 'ASISTEN', assignedBy: user.id },
      });
      return { ...classRow, studentCount: 0 };
    });
  }, 201);
}

import { NextRequest } from 'next/server';
import { NilaiKategori, Prisma } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { ApiRequestError, requireClassAccess, requireEditorRole, withApiAuth } from '@/lib/api-route';

const categories: Record<string, NilaiKategori> = {
  tugas: 'TUGAS', praktik: 'TUGAS', kuis: 'QUIZ', quiz: 'QUIZ', uts: 'UTS', uas: 'UAS', proyek: 'PROYEK', kehadiran: 'KEHADIRAN',
};

export async function GET(request: NextRequest) {
  return withApiAuth(async (user) => {
    const classId = request.nextUrl.searchParams.get('classId');
    const number = request.nextUrl.searchParams.get('meeting') ? Number(request.nextUrl.searchParams.get('meeting')) : undefined;
    const component = request.nextUrl.searchParams.get('component') || undefined;
    if (!classId) throw new ApiRequestError('Pilih kelas terlebih dahulu.');
    await requireClassAccess(user, classId);
    const enrollments = await prisma.enrollment.findMany({
      where: { kelasId: classId, status: 'TERDAFTAR' },
      include: {
        mahasiswa: true,
        nilai: {
          where: {
            ...(number ? { pertemuan: { number } } : {}),
            ...(component ? { komponenNilai: { nama: component } } : {}),
          },
          include: {
            pertemuan: true,
            komponenNilai: true,
            auditLogs: { orderBy: { changedAt: 'desc' }, include: { user: { select: { name: true, email: true } } } },
          },
          orderBy: { updatedAt: 'desc' },
        },
      },
      orderBy: { mahasiswa: { nim: 'asc' } },
    });
    return enrollments.map((enrollment) => ({
      enrollmentId: enrollment.id,
      studentId: enrollment.mahasiswa.id,
      nim: enrollment.mahasiswa.nim,
      name: enrollment.mahasiswa.name,
      grades: enrollment.nilai.map((grade) => ({
        id: grade.id,
        score: grade.nilai,
        feedback: grade.feedback ?? '',
        meeting: grade.pertemuan?.number ?? null,
        meetingId: grade.pertemuanId,
        component: grade.komponenNilai.nama,
        componentType: grade.komponenNilai.kategori,
        maxScore: grade.komponenNilai.maxScore,
        gradedAt: grade.gradedAt?.toISOString() ?? null,
        audit: grade.auditLogs.map((entry) => ({ ...entry, changedAt: entry.changedAt.toISOString(), changedByName: entry.user.name })),
      })),
    }));
  });
}

export async function POST(request: NextRequest) {
  return withApiAuth(async (user) => {
    requireEditorRole(user);
    const body = await request.json();
    const classId = String(body.classId ?? '');
    const meetingNumber = Number(body.meeting);
    const componentName = String(body.component ?? '').trim();
    const rawType = String(body.componentType ?? componentName).trim().toLowerCase();
    const category = categories[rawType];
    const rows = Array.isArray(body.rows) ? body.rows as Array<{ studentId: string; score: number | null; feedback?: string; reason?: string }> : [];
    if (!classId || !Number.isInteger(meetingNumber) || meetingNumber < 1 || !componentName || !category || !rows.length) {
      throw new ApiRequestError('Konteks kelas, pertemuan, komponen, dan mahasiswa harus lengkap.');
    }
    await requireClassAccess(user, classId);
    const account = await prisma.user.findUniqueOrThrow({ where: { id: user.id }, select: { preferences: true } });
    const configuredRange = ((account.preferences as Record<string, unknown>).gradeRange ?? { min: 0, max: 100 }) as { min?: number; max?: number };
    const minScore = configuredRange.min ?? 0;
    const maxScore = configuredRange.max ?? 100;
    const invalid = rows.find((row) => row.score !== null && (!Number.isFinite(row.score) || row.score < minScore || row.score > maxScore));
    if (invalid) throw new ApiRequestError(`Nilai harus berada di antara ${minScore} dan ${maxScore}.`);
    if (new Set(rows.map((row) => row.studentId)).size !== rows.length) throw new ApiRequestError('Daftar mahasiswa berisi data duplikat.');

    return prisma.$transaction(async (tx) => {
      const kelas = await tx.kelas.findUniqueOrThrow({ where: { id: classId } });
      const pertemuan = await tx.pertemuan.upsert({
        where: { kelasId_number: { kelasId: classId, number: meetingNumber } },
        create: { kelasId: classId, number: meetingNumber },
        update: {},
      });
      const studentIds = rows.map((row) => row.studentId);
      const enrollments = await tx.enrollment.findMany({
        where: { kelasId: classId, status: 'TERDAFTAR', mahasiswaId: { in: studentIds } },
        select: { id: true, mahasiswaId: true, skemaPenilaianVersiId: true },
      });
      if (enrollments.length !== new Set(studentIds).size) throw new ApiRequestError('Sebagian mahasiswa tidak terdaftar pada kelas yang dipilih.');
      const versionIds = [...new Set(enrollments.map((enrollment) => enrollment.skemaPenilaianVersiId))];
      const existingComponents = await tx.komponenNilai.findMany({ where: { skemaPenilaianVersiId: { in: versionIds }, nama: componentName } });
      const componentByVersion = new Map(existingComponents.map((component) => [component.skemaPenilaianVersiId, component]));
      const missingVersionIds = versionIds.filter((versionId) => !componentByVersion.has(versionId));
      if (missingVersionIds.length) {
        const createdComponents = await tx.komponenNilai.createManyAndReturn({
          data: missingVersionIds.map((skemaPenilaianVersiId) => ({ skemaPenilaianVersiId, nama: componentName, kategori: category, bobot: 0, maxScore })),
        });
        for (const component of createdComponents) componentByVersion.set(component.skemaPenilaianVersiId, component);
      }

      const componentIds = [...componentByVersion.values()].map((component) => component.id);
      const enrollmentById = new Map(enrollments.map((enrollment) => [enrollment.mahasiswaId, enrollment]));
      const inputByStudent = new Map(rows.map((row) => [row.studentId, row]));
      const previousGrades = await tx.nilai.findMany({
        where: { enrollmentId: { in: enrollments.map((enrollment) => enrollment.id) }, pertemuanId: pertemuan.id, komponenNilaiId: { in: componentIds } },
      });
      const previousByKey = new Map(previousGrades.map((grade) => [`${grade.enrollmentId}:${grade.komponenNilaiId}`, grade]));
      const now = new Date();
      const updates: Array<{ id: string; score: number | null; feedback: string | null }> = [];
      const creates: Prisma.NilaiCreateManyInput[] = [];
      const audits: Prisma.GradeAuditLogCreateManyInput[] = [];
      const saved: Array<{ studentId: string; gradeId: string }> = [];

      for (const [studentId, enrollment] of enrollmentById) {
        const input = inputByStudent.get(studentId)!;
        const componentId = componentByVersion.get(enrollment.skemaPenilaianVersiId)!.id;
        const previous = previousByKey.get(`${enrollment.id}:${componentId}`);
        const nextFeedback = input.feedback?.trim() || null;
        if (previous) {
          updates.push({ id: previous.id, score: input.score, feedback: nextFeedback });
          saved.push({ studentId, gradeId: previous.id });
          if (previous.nilai !== input.score || previous.feedback !== nextFeedback) audits.push({
            nilaiId: previous.id, oldScore: previous.nilai, newScore: input.score,
            oldFeedback: previous.feedback, newFeedback: nextFeedback, changedBy: user.id, reason: input.reason?.trim() || null,
          });
        } else {
          const gradeId = `cm${crypto.randomUUID().replaceAll('-', '')}`;
          creates.push({
            id: gradeId, enrollmentId: enrollment.id, skemaPenilaianVersiId: enrollment.skemaPenilaianVersiId,
            komponenNilaiId: componentId, pertemuanId: pertemuan.id, nilai: input.score, feedback: nextFeedback,
            gradedAt: input.score === null ? null : now, gradedBy: user.id,
          });
          saved.push({ studentId, gradeId });
          if (input.score !== null || nextFeedback) audits.push({
            nilaiId: gradeId, oldScore: null, newScore: input.score, oldFeedback: null, newFeedback: nextFeedback,
            changedBy: user.id, reason: input.reason?.trim() || null,
          });
        }
      }

      if (updates.length) {
        const values = updates.map((row) => Prisma.sql`(${row.id}::text, ${row.score}::double precision, ${row.feedback}::text)`);
        await tx.$executeRaw(Prisma.sql`
          UPDATE public."Nilai" AS n
          SET "nilai" = v.score, "feedback" = v.feedback,
              "gradedAt" = CASE WHEN v.score IS NULL THEN NULL ELSE ${now}::timestamp(3) END,
              "gradedBy" = ${user.id}
          FROM (VALUES ${Prisma.join(values)}) AS v(id, score, feedback)
          WHERE n.id = v.id
        `);
      }
      if (creates.length) await tx.nilai.createMany({ data: creates });
      if (audits.length) await tx.gradeAuditLog.createMany({ data: audits });
      return { classId: kelas.id, meeting: meetingNumber, component: componentName, savedCount: saved.length, saved };
    }, { maxWait: 10000, timeout: 30000 });
  });
}

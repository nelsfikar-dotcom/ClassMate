import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { ApiRequestError, requireClassAccess, requireEditorRole, withApiAuth } from '@/lib/api-route';

export async function GET(request: NextRequest) {
  return withApiAuth(async (user) => {
    const classId = request.nextUrl.searchParams.get('classId');
    if (!classId) throw new ApiRequestError('Pilih kelas terlebih dahulu.');
    await requireClassAccess(user, classId);
    return prisma.pertemuan.findMany({ where: { kelasId: classId }, orderBy: { number: 'asc' } });
  });
}

export async function POST(request: NextRequest) {
  return withApiAuth(async (user) => {
    requireEditorRole(user);
    const body = await request.json();
    const kelasId = String(body.classId ?? '');
    const number = Number(body.number);
    if (!kelasId || !Number.isInteger(number) || number < 1 || number > 100) throw new ApiRequestError('Kelas dan nomor pertemuan yang valid wajib dipilih.');
    await requireClassAccess(user, kelasId);
    const date = body.date ? new Date(String(body.date)) : null;
    if (date && Number.isNaN(date.getTime())) throw new ApiRequestError('Tanggal pertemuan tidak valid.');
    if (body.status !== undefined && !['TERJADWAL', 'SELESAI', 'DIBATALKAN'].includes(body.status)) throw new ApiRequestError('Status pertemuan tidak valid.');
    return prisma.pertemuan.upsert({
      where: { kelasId_number: { kelasId, number } },
      create: { kelasId, number, date, topic: body.topic ? String(body.topic).trim() : null, ...(body.status ? { status: body.status } : {}) },
      update: { ...(body.date !== undefined ? { date } : {}), ...(body.topic !== undefined ? { topic: String(body.topic).trim() || null } : {}), ...(body.status ? { status: body.status } : {}) },
    });
  }, 201);
}
